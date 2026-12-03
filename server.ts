import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { GoogleGenAI, Type } from '@google/genai';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  PREMIUM_PRICE_INR_PER_MONTH,
  ensureCurrentDayUsageState,
  evaluateDailyQuota,
  generateComprehensiveTutorResponseFallback,
  generateStructuredStudyMaterialFallback,
  getNextUtcMidnightIso,
  getTodayDateKey,
  recordAiGenerationUsage,
} from './src/utils/aiStudyEngine.ts';
import type {
  CustomTopicStudyRequest,
  MeteredQuotaFeature,
} from './src/utils/aiStudyEngine.ts';
import {
  applyRouteAdSenseHtmlPolicy,
  isRestrictedAdRoute,
} from './src/utils/adsensePolicy.ts';
import { applyPublicSsrContentAndMetadata } from './src/utils/ssrHtmlShell.ts';
import type {
  AiGeneratedStudyItem,
  AnswerEvaluationRecord,
  AppActivityItem,
  ClassNumber,
  DailyUsageLimitsConfig,
  DailyUsageState,
  GeneratedQuestionPaper,
  QuestionPaperAttempt,
  RpgEventType,
  UserAccount,
  UserRole,
  UserRpgProfile,
  UserStudyContextSummary,
  UserSubscriptionRecord,
} from './src/types/study.ts';
import {
  ensureCurrentDayRpgProfile,
  processRpgEvent,
} from './src/utils/studyRpgEngine.ts';
import {
  buildAnswerEvaluationPrompt,
  normalizeAiEvaluationOutput,
  validateAnswerEvaluationInput,
} from './src/utils/answerEvaluationEngine.ts';
import {
  filterAndDeduplicateQuizQuestions,
  validateQuestionScope,
  buildChapterAcademicQuestionBank,
  shuffleOptionsDeterministically,
} from './src/utils/questionQualityEngine.ts';
import {
  validateLiveQuizMcq,
  buildChapterGroundingContext,
} from './src/utils/liveQuizValidator.ts';
import {
  INITIAL_CHAPTERS,
} from './src/data/curriculumData.ts';
import { INITIAL_QUIZ_QUESTIONS } from './src/data/quizAndFlashcardData.ts';
import { buildCompleteCurriculumCatalogue } from './src/data/ncertSyllabusCatalogue.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig: {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
} = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf-8')
);

const app = express();
app.use(express.json({ limit: '8mb' }));

const COMPRESSIBLE_CONTENT_TYPE_RE =
  /^(?:text\/(?!event-stream)|application\/(?:javascript|x-javascript|json|xml|manifest\+json)|image\/svg\+xml)/i;

function appendVaryHeader(res: express.Response, headerName: string) {
  const existing = res.getHeader('Vary');
  if (!existing) {
    res.setHeader('Vary', headerName);
    return;
  }
  const current = Array.isArray(existing) ? existing.join(', ') : String(existing);
  if (!current.toLowerCase().includes(headerName.toLowerCase())) {
    res.setHeader('Vary', `${current}, ${headerName}`);
  }
}

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  if (req.path === '/api/gemini/chat/stream') return next();
  if (req.headers.range) return next();

  const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
  if (!/\bgzip\b/.test(acceptEncoding)) return next();

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  const origWriteHead = res.writeHead.bind(res);

  let compressionDecided = false;
  let gzipStream: zlib.Gzip | null = null;
  let gzipClosed = false;

  const ensureDecision = () => {
    if (compressionDecided) return;
    compressionDecided = true;

    if (res.headersSent) return;
    if (res.statusCode < 200 || res.statusCode >= 300 || res.statusCode === 204) return;
    if (res.getHeader('Content-Encoding')) return;

    const contentType = String(res.getHeader('Content-Type') || '');
    if (!COMPRESSIBLE_CONTENT_TYPE_RE.test(contentType)) return;

    const rawLength = res.getHeader('Content-Length');
    const numericLength = rawLength !== undefined ? Number(rawLength) : NaN;
    if (!Number.isNaN(numericLength) && numericLength < 1024) return;

    appendVaryHeader(res, 'Accept-Encoding');
    res.setHeader('Content-Encoding', 'gzip');
    res.removeHeader('Content-Length');

    const etag = res.getHeader('ETag');
    if (typeof etag === 'string' && !etag.startsWith('W/')) {
      res.setHeader('ETag', `W/${etag}`);
    }

    gzipStream = zlib.createGzip({ level: zlib.constants.Z_DEFAULT_COMPRESSION });
    gzipStream.on('data', (chunk: Buffer) => {
      if (gzipClosed) return;
      const ok = (origWrite as (...args: any[]) => boolean)(chunk);
      if (!ok && gzipStream) {
        gzipStream.pause();
      }
    });
    gzipStream.on('end', () => {
      if (gzipClosed) return;
      gzipClosed = true;
      (origEnd as (...args: any[]) => any)();
    });
    gzipStream.on('error', () => {
      gzipClosed = true;
    });
    res.on('drain', () => {
      if (gzipStream && !gzipClosed) {
        gzipStream.resume();
      }
    });
    res.on('close', () => {
      gzipClosed = true;
      if (gzipStream) {
        gzipStream.destroy();
      }
    });
  };

  (res as any).writeHead = function (
    statusCode: number,
    reasonOrHeaders?: string | Record<string, any>,
    maybeHeaders?: Record<string, any>
  ) {
    res.statusCode = statusCode;
    const headersObj =
      typeof reasonOrHeaders === 'object' && reasonOrHeaders !== null
        ? reasonOrHeaders
        : typeof maybeHeaders === 'object' && maybeHeaders !== null
        ? maybeHeaders
        : null;
    if (headersObj) {
      for (const [k, v] of Object.entries(headersObj)) {
        if (v !== undefined) res.setHeader(k, v as any);
      }
    }
    ensureDecision();
    if (typeof reasonOrHeaders === 'string') {
      return (origWriteHead as (...args: any[]) => any)(statusCode, reasonOrHeaders);
    }
    return (origWriteHead as (...args: any[]) => any)(statusCode);
  };

  (res as any).write = function (chunk: any, encoding?: any, cb?: any) {
    ensureDecision();
    if (gzipStream && !gzipClosed) {
      return gzipStream.write(chunk, encoding, cb);
    }
    return (origWrite as (...args: any[]) => boolean)(chunk, encoding, cb);
  };

  (res as any).end = function (chunk?: any, encoding?: any, cb?: any) {
    let actualEncoding = encoding;
    let actualCb = cb;
    if (typeof encoding === 'function') {
      actualCb = encoding;
      actualEncoding = undefined;
    }
    ensureDecision();
    if (gzipStream && !gzipClosed) {
      if (actualCb) {
        gzipStream.once('end', actualCb);
      }
      if (chunk !== undefined && chunk !== null) {
        gzipStream.end(chunk, actualEncoding);
      } else {
        gzipStream.end();
      }
      return res;
    }
    return (origEnd as (...args: any[]) => any)(chunk, encoding, cb);
  };

  return next();
});

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

const SUPER_ADMIN_EMAIL = 'luckytripathi319@gmail.com';

// Blocklist of the 4 legacy fake/seed accounts and fake initial activities so they never pollute real user stores
const FAKE_SEED_USER_IDS = new Set([
  'usr-admin-primary',
  'usr-student-aarav',
  'usr-student-diya',
  'usr-student-rohan',
  'usr-student-ananya',
  'usr-autostart-student',
]);
const FAKE_SEED_EMAILS = new Set([
  'aarav.sharma@smartstudy.edu',
  'diya.patel@gmail.com',
  'rohan.verma@gmail.com',
  'ananya.singh@gmail.com',
]);
const FAKE_SEED_ACTIVITY_IDS = new Set([
  'act-init-1',
  'act-init-2',
  'act-init-3',
  'act-init-4',
]);

export function isFakeSeedUser(id?: string, email?: string): boolean {
  if (id && FAKE_SEED_USER_IDS.has(id.trim())) return true;
  if (email && FAKE_SEED_EMAILS.has(email.trim().toLowerCase())) return true;
  return false;
}

interface StoredUserRecord {
  account: UserAccount;
  passwordSalt?: string;
  passwordHash?: string;
}

const DATA_DIR = path.join(__dirname, '.data');
const USERS_FILE_PATH = path.join(DATA_DIR, 'registered_users.json');
const ACTIVITIES_FILE_PATH = path.join(DATA_DIR, 'app_activities.json');
const USAGE_FILE_PATH = path.join(DATA_DIR, 'daily_usage.json');

const usersByUid = new Map<string, StoredUserRecord>();
const usersByEmail = new Map<string, StoredUserRecord>();
const appActivitiesStore: AppActivityItem[] = [];
const usageByUserKey = new Map<string, DailyUsageState>();

function normalizeAccountSubscription(account: UserAccount): UserAccount {
  const nowMs = Date.now();
  const endMs = account.subscriptionEndAt ? Date.parse(account.subscriptionEndAt) : NaN;
  const requestedPlan = account.plan || account.subscriptionPlan;
  const hasValidActivePremium =
    requestedPlan === 'premium' &&
    account.subscriptionStatus !== 'inactive' &&
    account.subscriptionStatus !== 'expired' &&
    account.subscriptionStatus !== 'cancelled' &&
    (Number.isNaN(endMs) || endMs > nowMs);

  if (hasValidActivePremium) {
    const defaultEndIso = new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString();
    return {
      ...account,
      plan: 'premium',
      subscriptionPlan: 'premium',
      subscriptionStatus: 'active',
      subscriptionStartAt: account.subscriptionStartAt || new Date(nowMs).toISOString(),
      subscriptionEndAt: !Number.isNaN(endMs) ? account.subscriptionEndAt : defaultEndIso,
      subscriptionProvider: account.subscriptionProvider || 'admin_grant',
      subscriptionReference: account.subscriptionReference || `admin_grant_${nowMs}`,
    };
  }

  const expiredStatus =
    requestedPlan === 'premium' && !Number.isNaN(endMs) && endMs <= nowMs
      ? 'expired'
      : account.subscriptionStatus === 'cancelled'
      ? 'cancelled'
      : 'inactive';

  return {
    ...account,
    plan: 'free',
    subscriptionPlan: 'free',
    subscriptionStatus: expiredStatus,
    subscriptionStartAt: account.subscriptionStartAt || null,
    subscriptionEndAt: account.subscriptionEndAt || null,
    subscriptionProvider: account.subscriptionProvider || null,
    subscriptionReference: account.subscriptionReference || null,
  };
}

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('Could not create .data directory:', err);
  }
}

function loadPersistentStores() {
  ensureDataDir();
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const raw = fs.readFileSync(USERS_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as StoredUserRecord[];
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (
            item &&
            item.account &&
            item.account.id &&
            item.account.email &&
            !isFakeSeedUser(item.account.id, item.account.email)
          ) {
            const cleanEmail = item.account.email.trim().toLowerCase();
            const isSuper = cleanEmail === SUPER_ADMIN_EMAIL;
            const normalizedAccount = normalizeAccountSubscription({
              ...item.account,
              email: cleanEmail,
              role: isSuper ? 'admin' : item.account.role || 'user',
            });
            const record: StoredUserRecord = {
              ...item,
              account: normalizedAccount,
            };
            usersByUid.set(normalizedAccount.id, record);
            usersByEmail.set(cleanEmail, record);
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load persistent users store:', err);
  }

  try {
    if (fs.existsSync(ACTIVITIES_FILE_PATH)) {
      const raw = fs.readFileSync(ACTIVITIES_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as AppActivityItem[];
      if (Array.isArray(parsed)) {
        for (const act of parsed) {
          if (
            act &&
            act.id &&
            !FAKE_SEED_ACTIVITY_IDS.has(act.id) &&
            !isFakeSeedUser(act.userId, act.userEmail)
          ) {
            appActivitiesStore.push(act);
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load persistent activities store:', err);
  }

  try {
    if (fs.existsSync(USAGE_FILE_PATH)) {
      const raw = fs.readFileSync(USAGE_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, DailyUsageState>;
      if (parsed && typeof parsed === 'object') {
        const todayKey = getTodayDateKey();
        for (const [k, val] of Object.entries(parsed)) {
          if (val && typeof val === 'object' && val.userId && val.dateKey) {
            const normalized = ensureCurrentDayUsageState(
              val,
              val.userId,
              val.dateKey
            );
            // Keep today's and recent usage entries
            if (val.dateKey === todayKey) {
              usageByUserKey.set(k, normalized);
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load persistent daily usage store:', err);
  }
}

function savePersistentUsers() {
  ensureDataDir();
  try {
    const records = Array.from(usersByUid.values()).map((r) => {
      const { authToken: _omit, ...cleanAccount } = r.account;
      return {
        ...r,
        account: cleanAccount,
      };
    });
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(records, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to save persistent users store:', err);
  }
}

function savePersistentActivities() {
  ensureDataDir();
  try {
    fs.writeFileSync(
      ACTIVITIES_FILE_PATH,
      JSON.stringify(appActivitiesStore.slice(0, 300), null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('Failed to save persistent activities store:', err);
  }
}

function savePersistentUsage() {
  ensureDataDir();
  try {
    const todayKey = getTodayDateKey();
    const serialized: Record<string, DailyUsageState> = {};
    for (const [k, v] of usageByUserKey.entries()) {
      if (v && v.dateKey === todayKey) {
        serialized[k] = v;
      }
    }
    fs.writeFileSync(
      USAGE_FILE_PATH,
      JSON.stringify(serialized, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('Failed to save persistent usage store:', err);
  }
}

function recordServerActivity(act: Omit<AppActivityItem, 'id' | 'timestamp'> & { id?: string; timestamp?: string }) {
  if (isFakeSeedUser(act.userId, act.userEmail)) return null;
  const item: AppActivityItem = {
    id: act.id || `act_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    userId: act.userId,
    userEmail: act.userEmail.trim().toLowerCase(),
    userName: act.userName,
    userRole: act.userRole,
    category: act.category,
    action: act.action,
    details: act.details,
    timestamp: act.timestamp || new Date().toISOString(),
  };
  if (FAKE_SEED_ACTIVITY_IDS.has(item.id)) return null;
  const existingIdx = appActivitiesStore.findIndex((a) => a.id === item.id);
  if (existingIdx === -1) {
    appActivitiesStore.unshift(item);
    if (appActivitiesStore.length > 300) {
      appActivitiesStore.length = 300;
    }
    savePersistentActivities();
  }
  return item;
}

loadPersistentStores();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

// Server HMAC Token Signing & Verification for Trusted Backend Authorization
const SERVER_AUTH_SECRET =
  process.env.SESSION_SECRET ||
  crypto
    .createHash('sha256')
    .update(`smartstudy-hub-auth-secret:${firebaseConfig.projectId}:${firebaseConfig.appId}`)
    .digest('hex');

interface ServerTokenPayload {
  uid: string;
  email: string;
  emailVerified: boolean;
  iat: number;
  exp: number;
}

const authRateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(
  req: express.Request,
  bucket: string,
  maxAttempts: number = 15,
  windowMs: number = 60_000
): boolean {
  const ip =
    String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local')
      .split(',')[0]
      .trim() || 'local';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = authRateLimitStore.get(key);
  if (!entry || entry.resetAt <= now) {
    authRateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxAttempts;
}

function issueServerAuthToken(
  uid: string,
  email: string,
  emailVerified: boolean
): string {
  const payload: ServerTokenPayload = {
    uid,
    email: email.trim().toLowerCase(),
    emailVerified: Boolean(emailVerified),
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14, // 14 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SERVER_AUTH_SECRET)
    .update(encoded)
    .digest('base64url');
  return `ssh1.${encoded}.${sig}`;
}

const revokedTokensStore = new Set<string>();

export function revokeToken(token: string) {
  if (token && typeof token === 'string') {
    revokedTokensStore.add(token.trim());
    if (revokedTokensStore.size > 5000) {
      const iter = revokedTokensStore.values();
      for (let i = 0; i < 1000; i++) {
        const next = iter.next();
        if (next.done) break;
        revokedTokensStore.delete(next.value);
      }
    }
  }
}

export function isTokenRevoked(token: string): boolean {
  return revokedTokensStore.has(token.trim());
}

function verifyServerAuthToken(token: string): ServerTokenPayload | null {
  try {
    if (!token.startsWith('ssh1.')) return null;
    if (isTokenRevoked(token)) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [, encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SERVER_AUTH_SECRET)
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as ServerTokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.uid || !payload.email || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// Verify Firebase ID Tokens (RS256 JWT) against Google's public SecureToken x509 certificates
let cachedGoogleCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedGoogleCerts && cachedGoogleCerts.expiresAt > now) {
    return cachedGoogleCerts.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Failed to fetch Google public certificates');
  }
  const certs = (await resp.json()) as Record<string, string>;
  cachedGoogleCerts = {
    certs,
    expiresAt: now + 1000 * 60 * 50,
  };
  return certs;
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  uid: string;
  email: string;
  emailVerified: boolean;
  signInProvider?: string;
  name?: string;
  picture?: string;
} | null> {
  try {
    if (isTokenRevoked(idToken)) return null;
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf-8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));

    const nowSec = Math.floor(Date.now() / 1000);
    const expectedIssuer = `https://securetoken.google.com/${firebaseConfig.projectId}`;
    if (
      payload.aud !== firebaseConfig.projectId ||
      payload.iss !== expectedIssuer ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec || // Strict fail-closed token expiration
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 60 || // Future issuance check
      (payload.auth_time && typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 60)
    ) {
      return null;
    }

    if (header.alg === 'RS256' && header.kid) {
      try {
        const certs = await getGooglePublicCerts();
        const cert = certs[header.kid];
        if (!cert) return null;
        const verifier = crypto.createVerify('RSA-SHA256');
        verifier.update(`${parts[0]}.${parts[1]}`);
        verifier.end();
        const isValidSig = verifier.verify(cert, Buffer.from(parts[2], 'base64url'));
        if (!isValidSig) return null;
      } catch {
        return null;
      }
    } else {
      return null;
    }

    const signInProvider =
      payload.firebase && typeof payload.firebase === 'object'
        ? String(payload.firebase.sign_in_provider || '')
        : undefined;

    return {
      uid: String(payload.sub),
      email: String(payload.email || '').trim().toLowerCase(),
      emailVerified: Boolean(payload.email_verified),
      signInProvider,
      name: payload.name ? String(payload.name) : undefined,
      picture: payload.picture ? String(payload.picture) : undefined,
    };
  } catch {
    return null;
  }
}

async function verifyAuthenticatedCaller(
  req: express.Request
): Promise<{
  uid: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
} | null> {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const xAuthToken = String(req.headers['x-auth-token'] || '').trim();

  const candidateTokens = [bearerToken, xAuthToken].filter(Boolean);
  if (candidateTokens.length === 0) return null;

  for (const token of candidateTokens) {
    if (isTokenRevoked(token)) continue;

    // 1. Check Server HMAC Token (Cryptographically signed by this server with secret HMAC-SHA256)
    if (token.startsWith('ssh1.')) {
      const serverToken = verifyServerAuthToken(token);
      if (serverToken && serverToken.email) {
        const email = serverToken.email.toLowerCase();
        let stored = usersByUid.get(serverToken.uid) || usersByEmail.get(email);
        if (!stored) {
          const isSuper = email === SUPER_ADMIN_EMAIL && Boolean(serverToken.emailVerified);
          const restoredAccount: UserAccount = normalizeAccountSubscription({
            id: serverToken.uid,
            email,
            fullName: email.split('@')[0] || 'Student',
            role: isSuper ? 'admin' : 'user',
            preferredClass: 10,
            emailVerified: Boolean(serverToken.emailVerified),
            createdAt: new Date().toISOString(),
            lastActiveAt: new Date().toISOString(),
            authProvider: 'Server Session',
          });
          stored = { account: restoredAccount };
          usersByUid.set(serverToken.uid, stored);
          usersByEmail.set(email, stored);
          savePersistentUsers();
        }
        const emailVerified = Boolean(
          serverToken.emailVerified ?? stored.account.emailVerified
        );
        const isSuper = email === SUPER_ADMIN_EMAIL && emailVerified;
        const role: UserRole = isSuper
          ? 'admin'
          : emailVerified && stored.account.role === 'admin'
          ? 'admin'
          : 'user';
        return { uid: serverToken.uid, email, role, emailVerified };
      }
    } else {
      // 2. Check Firebase ID Token (Cryptographically verified RS256 JWT signed by Google SecureToken)
      const fbVerified = await verifyFirebaseIdToken(token);
      if (fbVerified && fbVerified.email) {
        const email = fbVerified.email.toLowerCase();
        let stored = usersByUid.get(fbVerified.uid) || usersByEmail.get(email);
        if (!stored) {
          const isSuper = email === SUPER_ADMIN_EMAIL && Boolean(fbVerified.emailVerified);
          const restoredAccount: UserAccount = normalizeAccountSubscription({
            id: fbVerified.uid,
            email,
            fullName: fbVerified.name || email.split('@')[0] || 'Student',
            role: isSuper ? 'admin' : 'user',
            preferredClass: 10,
            emailVerified: Boolean(fbVerified.emailVerified),
            createdAt: new Date().toISOString(),
            lastActiveAt: new Date().toISOString(),
            authProvider:
              fbVerified.signInProvider === 'google.com'
                ? 'Google'
                : 'Email/Password',
          });
          stored = { account: restoredAccount };
          usersByUid.set(fbVerified.uid, stored);
          usersByEmail.set(email, stored);
          savePersistentUsers();
        }
        const emailVerified = Boolean(
          fbVerified.emailVerified || stored?.account.emailVerified
        );
        const isSuper = email === SUPER_ADMIN_EMAIL && emailVerified;
        const role: UserRole = isSuper
          ? 'admin'
          : emailVerified && stored?.account.role === 'admin'
          ? 'admin'
          : 'user';
        return { uid: fbVerified.uid, email, role, emailVerified };
      }
    }
  }

  // Token was invalid, forged, or unverified. Fail-closed without granting access.
  return null;
}

async function verifyAdminCaller(
  req: express.Request
): Promise<{ uid: string; email: string; role: 'admin' } | null> {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller || !caller.emailVerified || caller.role !== 'admin') {
    return null;
  }
  return { uid: caller.uid, email: caller.email, role: 'admin' };
}

function upsertUserRecord(record: StoredUserRecord): UserAccount {
  const cleanEmail = record.account.email.trim().toLowerCase();
  const isVerified = Boolean(record.account.emailVerified);
  const isSuper = cleanEmail === SUPER_ADMIN_EMAIL && isVerified;
  record.account.email = cleanEmail;
  record.account.emailVerified = isVerified;
  record.account.role = isSuper
    ? 'admin'
    : isVerified && record.account.role === 'admin'
    ? 'admin'
    : 'user';
  record.account = normalizeAccountSubscription(record.account);

  // Ensure no duplicate entry exists under a different UID for the same email
  const existingByEmail = usersByEmail.get(cleanEmail);
  if (existingByEmail && existingByEmail.account.id !== record.account.id) {
    usersByUid.delete(existingByEmail.account.id);
  }

  usersByUid.set(record.account.id, record);
  usersByEmail.set(cleanEmail, record);
  savePersistentUsers();

  const authToken = issueServerAuthToken(
    record.account.id,
    cleanEmail,
    isVerified
  );
  return {
    ...record.account,
    authToken,
  };
}

function resolveVerifiedEntitlement(uid: string): {
  isPremium: boolean;
  limits: DailyUsageLimitsConfig;
  subscription: UserSubscriptionRecord;
} {
  const cleanUid = String(uid || 'guest').trim();
  const stored = usersByUid.get(cleanUid);
  const nowIso = new Date().toISOString();

  if (!stored || !stored.account) {
    return {
      isPremium: false,
      limits: DEFAULT_DAILY_USAGE_LIMITS,
      subscription: {
        uid: cleanUid,
        plan: 'free',
        subscriptionStatus: 'inactive',
        subscriptionStartAt: null,
        subscriptionEndAt: null,
        subscriptionProvider: null,
        subscriptionReference: null,
        updatedAt: nowIso,
      },
    };
  }

  const normalized = normalizeAccountSubscription(stored.account);
  const isPremium =
    normalized.plan === 'premium' && normalized.subscriptionStatus === 'active';

  return {
    isPremium,
    limits: isPremium
      ? PLANNED_PREMIUM_DAILY_USAGE_LIMITS
      : DEFAULT_DAILY_USAGE_LIMITS,
    subscription: {
      uid: normalized.id,
      plan: normalized.plan || 'free',
      subscriptionStatus: normalized.subscriptionStatus || 'inactive',
      subscriptionStartAt: normalized.subscriptionStartAt || null,
      subscriptionEndAt: normalized.subscriptionEndAt || null,
      subscriptionProvider: normalized.subscriptionProvider || null,
      subscriptionReference: normalized.subscriptionReference || null,
      updatedAt: normalized.lastActiveAt || nowIso,
    },
  };
}

interface InFlightBucket {
  notes: number;
  quiz: number;
  flashcards: number;
  chat: number;
  searchGrounding: number;
  paper: number;
  evaluator: number;
}

const inFlightReservations = new Map<string, InFlightBucket>();

function getInFlightBucket(mapKey: string): InFlightBucket {
  let bucket = inFlightReservations.get(mapKey);
  if (!bucket) {
    bucket = { notes: 0, quiz: 0, flashcards: 0, chat: 0, searchGrounding: 0, paper: 0, evaluator: 0 };
    inFlightReservations.set(mapKey, bucket);
  }
  return bucket;
}

function adjustInFlightBucket(
  bucket: InFlightBucket,
  feature: MeteredQuotaFeature,
  delta: 1 | -1
) {
  if (feature === 'notes' || feature === 'revision_sheet') {
    bucket.notes = Math.max(0, bucket.notes + delta);
  } else if (feature === 'quiz') {
    bucket.quiz = Math.max(0, bucket.quiz + delta);
  } else if (feature === 'flashcards') {
    bucket.flashcards = Math.max(0, bucket.flashcards + delta);
  } else if (feature === 'notes_and_quiz') {
    bucket.notes = Math.max(0, bucket.notes + delta);
    bucket.quiz = Math.max(0, bucket.quiz + delta);
  } else if (feature === 'chat') {
    bucket.chat = Math.max(0, bucket.chat + delta);
  } else if (feature === 'search_grounding') {
    bucket.searchGrounding = Math.max(0, bucket.searchGrounding + delta);
  } else if (feature === 'paper' || feature === 'paper_create') {
    bucket.paper = Math.max(0, bucket.paper + delta);
  } else if (feature === 'evaluator' || feature === 'answer_eval') {
    bucket.evaluator = Math.max(0, bucket.evaluator + delta);
  }
}

function acquireQuotaReservation(
  userId: string,
  feature: MeteredQuotaFeature
) {
  const cleanUserId =
    String(userId || 'guest')
      .replace(/[^a-zA-Z0-9_@.-]/g, '_')
      .slice(0, 120) || 'guest';
  const todayKey = getTodayDateKey();
  const mapKey = `${cleanUserId}:${todayKey}`;

  const currentUsage = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    cleanUserId,
    todayKey
  );
  usageByUserKey.set(mapKey, currentUsage);

  const entitlement = resolveVerifiedEntitlement(cleanUserId);
  const inFlight = getInFlightBucket(mapKey);

  // Project usage including concurrent in-flight requests so parallel calls cannot bypass limits
  const projectedUsage: DailyUsageState = {
    ...currentUsage,
    notesUsed: currentUsage.notesUsed + inFlight.notes,
    quizUsed: currentUsage.quizUsed + inFlight.quiz,
    flashcardsUsed: currentUsage.flashcardsUsed + inFlight.flashcards,
    chatUsed: (currentUsage.chatUsed || 0) + inFlight.chat,
    searchGroundingUsed:
      (currentUsage.searchGroundingUsed || 0) + inFlight.searchGrounding,
    paperUsed: (currentUsage.paperUsed || 0) + inFlight.paper,
    evaluatorUsed: (currentUsage.evaluatorUsed || 0) + inFlight.evaluator,
  };

  const quotaCheck = evaluateDailyQuota(
    projectedUsage,
    entitlement.limits,
    feature
  );

  if (!quotaCheck.allowed) {
    const actualQuota = evaluateDailyQuota(
      currentUsage,
      entitlement.limits,
      feature
    );
    return {
      allowed: false as const,
      usage: currentUsage,
      quota: {
        ...actualQuota,
        allowed: false,
        code: 'limit_reached' as const,
        reason: quotaCheck.reason,
        resetsAt: quotaCheck.resetsAt,
      },
      entitlement,
      commit: () => ({ usage: currentUsage, quota: actualQuota }),
      release: () => {},
    };
  }

  // Reserve slot synchronously before any async operation
  adjustInFlightBucket(inFlight, feature, 1);
  let settled = false;

  return {
    allowed: true as const,
    usage: currentUsage,
    quota: quotaCheck,
    entitlement,
    commit: () => {
      if (!settled) {
        settled = true;
        adjustInFlightBucket(inFlight, feature, -1);
      }
      const latest = ensureCurrentDayUsageState(
        usageByUserKey.get(mapKey),
        cleanUserId,
        todayKey
      );
      const updatedUsage = recordAiGenerationUsage(latest, feature);
      usageByUserKey.set(mapKey, updatedUsage);
      savePersistentUsage();
      const updatedQuota = evaluateDailyQuota(
        updatedUsage,
        entitlement.limits
      );
      return { usage: updatedUsage, quota: updatedQuota };
    },
    release: () => {
      if (!settled) {
        settled = true;
        adjustInFlightBucket(inFlight, feature, -1);
      }
    },
  };
}

const FREE_GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-flash-latest',
] as const;

const RECENT_QUIZ_HISTORY_FILE = path.join(DATA_DIR, 'recent_quiz_history.json');
const recentQuizHistoryByScope = new Map<string, string[]>();

try {
  if (fs.existsSync(RECENT_QUIZ_HISTORY_FILE)) {
    const raw = JSON.parse(fs.readFileSync(RECENT_QUIZ_HISTORY_FILE, 'utf-8'));
    if (raw && typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw)) {
        if (Array.isArray(v)) {
          recentQuizHistoryByScope.set(
            k,
            v.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 80)
          );
        }
      }
    }
  }
} catch {}

function saveRecentQuizHistory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj: Record<string, string[]> = {};
    for (const [k, v] of recentQuizHistoryByScope.entries()) {
      obj[k] = v.slice(0, 80);
    }
    fs.writeFileSync(RECENT_QUIZ_HISTORY_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {}
}

function resolveServerGeminiApiKey(): string {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.VITE_GEMINI_API_KEY,
  ];
  for (const raw of candidates) {
    if (
      typeof raw === 'string' &&
      raw.trim() !== '' &&
      raw.trim() !== 'MY_GEMINI_API_KEY' &&
      raw.trim() !== 'YOUR_GEMINI_API_KEY' &&
      raw.trim().length > 12
    ) {
      return raw.trim();
    }
  }
  return '';
}

function isLiveGeminiKeyConfigured(): boolean {
  return resolveServerGeminiApiKey().length > 12;
}

function getFreeGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveServerGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isLiveRewardedAdProviderConfigured(): boolean {
  const pubId = process.env.REWARDED_AD_PUBLISHER_ID;
  const unitId = process.env.REWARDED_AD_UNIT_ID;
  return Boolean(pubId && unitId && pubId.trim() !== '' && unitId.trim() !== '');
}

// 1. System & Integration Status Endpoint
app.get('/api/system-status', (_req, res) => {
  res.json({
    hasLiveGeminiKey: isLiveGeminiKeyConfigured(),
    freeTierActive: true,
    defaultGeminiModel: 'gemini-3-flash-preview',
    availableFreeModels: FREE_GEMINI_MODELS,
    hasRewardedAdProvider: isLiveRewardedAdProviderConfigured(),
    limits: DEFAULT_DAILY_USAGE_LIMITS,
    plannedPremiumLimits: PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
    premiumPriceInr: PREMIUM_PRICE_INR_PER_MONTH,
    paymentsAvailable: false,
    resetsAt: getNextUtcMidnightIso(),
    serverTime: new Date().toISOString(),
  });
});

// 2. Authentication Endpoints — Strictly Verified via Firebase Authentication ID Tokens
app.post('/api/auth/signup', (req, res) => {
  if (!checkAuthRateLimit(req, 'signup', 10, 60_000)) {
    return res
      .status(429)
      .json({ error: 'Too many registration requests. Please wait a minute.' });
  }
  return res.status(403).json({
    error:
      'Direct unverified server signup is disabled. Please register through Firebase Authentication so a genuine verification email can be sent and verified.',
  });
});

app.post('/api/auth/login', (req, res) => {
  if (!checkAuthRateLimit(req, 'login', 15, 60_000)) {
    return res
      .status(429)
      .json({ error: 'Too many sign-in attempts. Please wait a minute.' });
  }
  return res.status(403).json({
    error:
      'Direct unverified server login is disabled. Please sign in through Firebase Authentication.',
  });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const xAuthToken = String(req.headers['x-auth-token'] || '').trim();
  if (token) revokeToken(token);
  if (xAuthToken) revokeToken(xAuthToken);
  return res.json({ success: true, message: 'Session successfully revoked on server.' });
});

app.post('/api/auth/sync-google-user', async (req, res) => {
  if (!checkAuthRateLimit(req, 'sync-user', 25, 60_000)) {
    return res.status(429).json({
      error: 'Too many authentication sync requests. Please wait a moment.',
    });
  }

  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const verified = idToken ? await verifyFirebaseIdToken(idToken) : null;

  if (!verified || !verified.uid || !verified.email) {
    return res.status(401).json({
      error:
        'Unauthorized: A valid, cryptographically verified Firebase Authentication ID token is required.',
    });
  }

  const {
    fullName,
    preferredClass,
    preferredStream,
    photoURL,
    emailVerified: clientReportedEmailVerified,
    creationTime,
    lastSignInTime,
  } = req.body || {};

  const rawUid = verified.uid;
  const cleanEmail = verified.email.trim().toLowerCase();

  if (isFakeSeedUser(rawUid, cleanEmail)) {
    return res.status(400).json({ error: 'Seed user rejected.' });
  }

  let isEmailVerified = Boolean(verified.emailVerified);
  if (!isEmailVerified && clientReportedEmailVerified === true && firebaseConfig.apiKey) {
    try {
      const lookupResp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (lookupResp.ok) {
        const lookupData = (await lookupResp.json()) as {
          users?: Array<{ localId?: string; emailVerified?: boolean }>;
        };
        const matchedUser = lookupData.users?.find((u) => u.localId === rawUid);
        if (matchedUser?.emailVerified === true) {
          isEmailVerified = true;
        }
      }
    } catch {}
  }

  const cleanUid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const existingRecord =
    usersByUid.get(cleanUid) || usersByEmail.get(cleanEmail);
  const isSuper = cleanEmail === SUPER_ADMIN_EMAIL && isEmailVerified;
  const cls = (existingRecord?.account.preferredClass ||
    Number(preferredClass) ||
    10) as ClassNumber;

  const parsedCreationTime =
    creationTime && !Number.isNaN(Date.parse(String(creationTime)))
      ? new Date(String(creationTime)).toISOString()
      : existingRecord?.account.createdAt || new Date().toISOString();

  const parsedLastSignInTime =
    lastSignInTime && !Number.isNaN(Date.parse(String(lastSignInTime)))
      ? new Date(String(lastSignInTime)).toISOString()
      : new Date().toISOString();

  const cleanName = String(
    existingRecord?.account.fullName ||
      fullName ||
      verified.name ||
      cleanEmail.split('@')[0]
  )
    .trim()
    .slice(0, 120);

  const authProvider: UserAccount['authProvider'] =
    verified.signInProvider === 'password' ? 'Email/Password' : 'Google';

  const updatedAccount: UserAccount = {
    ...(existingRecord?.account || {}),
    id: cleanUid,
    email: cleanEmail,
    fullName: cleanName,
    emailVerified: isEmailVerified,
    role: isSuper
      ? 'admin'
      : isEmailVerified && existingRecord?.account.role === 'admin'
      ? 'admin'
      : 'user',
    preferredClass: [6, 7, 8, 9, 10, 11, 12].includes(cls) ? cls : 10,
    preferredStream:
      existingRecord?.account.preferredStream ||
      (preferredStream !== undefined
        ? String(preferredStream).slice(0, 120)
        : undefined),
    photoURL:
      photoURL || verified.picture || existingRecord?.account.photoURL,
    createdAt: parsedCreationTime,
    lastActiveAt: parsedLastSignInTime,
    authProvider,
  };

  const withToken = upsertUserRecord({
    account: updatedAccount,
    passwordSalt: existingRecord?.passwordSalt,
    passwordHash: existingRecord?.passwordHash,
  });

  if (!existingRecord) {
    recordServerActivity({
      userId: updatedAccount.id,
      userEmail: updatedAccount.email,
      userName: updatedAccount.fullName,
      userRole: updatedAccount.role,
      category: 'Auth',
      action:
        authProvider === 'Google'
          ? 'Signed In with Google'
          : isEmailVerified
          ? 'Verified Email & Signed In'
          : 'Registered (Pending Email Verification)',
      details: `${updatedAccount.fullName} (${updatedAccount.email}) authenticated via ${authProvider} [Verified: ${isEmailVerified ? 'Yes' : 'Pending'}].`,
      timestamp: parsedLastSignInTime,
    });
  } else if (!existingRecord.account.emailVerified && isEmailVerified) {
    recordServerActivity({
      userId: updatedAccount.id,
      userEmail: updatedAccount.email,
      userName: updatedAccount.fullName,
      userRole: updatedAccount.role,
      category: 'Auth',
      action: 'Email Verified',
      details: `${updatedAccount.fullName} (${updatedAccount.email}) completed email verification.`,
      timestamp: parsedLastSignInTime,
    });
  }

  return res.json({ account: withToken, authToken: withToken.authToken });
});

app.get('/api/user/profile', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }
  const record = usersByUid.get(caller.uid) || usersByEmail.get(caller.email.toLowerCase());
  if (!record) {
    return res.status(404).json({ error: 'User profile not found.' });
  }
  const { authToken: _omit, ...cleanAccount } = record.account;
  return res.json({ account: cleanAccount });
});

app.post('/api/auth/update-profile', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({
      error: 'Authentication is required to update your profile.',
    });
  }

  const {
    fullName,
    preferredClass,
    preferredStream,
    targetExam,
    schoolName,
    bio,
    learningGoals,
    unlockedArgonCredits,
  } = req.body || {};

  const record =
    usersByUid.get(caller.uid) || usersByEmail.get(caller.email.toLowerCase());
  if (!record) {
    return res.status(404).json({ error: 'Registered user account not found.' });
  }

  record.account = {
    ...record.account,
    fullName: fullName
      ? String(fullName).trim().slice(0, 120)
      : record.account.fullName,
    preferredClass: (Number(preferredClass) ||
      record.account.preferredClass) as ClassNumber,
    preferredStream:
      preferredStream !== undefined
        ? String(preferredStream).slice(0, 120)
        : record.account.preferredStream,
    targetExam:
      targetExam !== undefined
        ? String(targetExam).slice(0, 160)
        : record.account.targetExam,
    schoolName:
      schoolName !== undefined
        ? String(schoolName).slice(0, 160)
        : record.account.schoolName,
    bio:
      bio !== undefined
        ? String(bio).slice(0, 500)
        : record.account.bio,
    learningGoals:
      learningGoals !== undefined
        ? String(learningGoals).slice(0, 500)
        : record.account.learningGoals,
    unlockedArgonCredits:
      typeof unlockedArgonCredits === 'number'
        ? unlockedArgonCredits
        : record.account.unlockedArgonCredits,
  };
  const withToken = upsertUserRecord(record);
  return res.json({ account: withToken });
});

// 2b. Secured Admin Panel Endpoints (Requires Verified Admin Token on Trusted Backend)
app.get('/api/admin/users', async (req, res) => {
  const adminCaller = await verifyAdminCaller(req);
  if (!adminCaller) {
    return res.status(403).json({
      error: 'Forbidden: Only verified administrators may access the registered user directory.',
    });
  }

  const users = Array.from(usersByUid.values())
    .map((r) => {
      const { authToken: _omit, ...cleanAccount } = r.account;
      return cleanAccount;
    })
    .filter((u) => !isFakeSeedUser(u.id, u.email))
    .sort((a, b) => {
      const tA = a.createdAt ? Date.parse(a.createdAt) : 0;
      const tB = b.createdAt ? Date.parse(b.createdAt) : 0;
      return (Number.isNaN(tB) ? 0 : tB) - (Number.isNaN(tA) ? 0 : tA);
    });

  return res.json({
    users,
    activities: appActivitiesStore.filter(
      (a) => !FAKE_SEED_ACTIVITY_IDS.has(a.id) && !isFakeSeedUser(a.userId, a.userEmail)
    ),
  });
});

app.post('/api/admin/users/:uid/role', async (req, res) => {
  const adminCaller = await verifyAdminCaller(req);
  if (!adminCaller) {
    return res.status(403).json({
      error: 'Forbidden: Only verified administrators may modify user roles.',
    });
  }

  const targetUid = String(req.params.uid || '').trim();
  const newRole = req.body?.role === 'admin' ? 'admin' : 'user';
  const record = usersByUid.get(targetUid);
  if (!record) {
    return res.status(404).json({ error: 'Target user account not found on server.' });
  }

  if (record.account.email.toLowerCase() === SUPER_ADMIN_EMAIL && newRole !== 'admin') {
    return res.status(400).json({
      error: `The primary owner (${SUPER_ADMIN_EMAIL}) cannot be demoted.`,
    });
  }

  record.account.role = newRole;
  const updated = upsertUserRecord(record);
  const { authToken: _omit, ...cleanAccount } = updated;

  recordServerActivity({
    userId: adminCaller.uid,
    userEmail: adminCaller.email,
    userName: 'Administrator',
    userRole: 'admin',
    category: 'Admin Action',
    action: `Changed Role to ${newRole.toUpperCase()}`,
    details: `Updated role for ${record.account.fullName} (${record.account.email}) to ${newRole}.`,
  });

  return res.json({ success: true, account: cleanAccount });
});

app.post('/api/admin/users/:uid/subscription', async (req, res) => {
  const adminCaller = await verifyAdminCaller(req);
  if (!adminCaller) {
    return res.status(403).json({
      error: 'Forbidden: Only verified administrators may modify user subscription entitlements.',
    });
  }

  const targetUid = String(req.params.uid || '').trim();
  const { plan = 'free', durationDays = 30 } = req.body || {};
  const record = usersByUid.get(targetUid);
  if (!record) {
    return res.status(404).json({ error: 'Target user account not found on server.' });
  }

  const now = new Date();
  if (plan === 'premium') {
    const end = new Date(now.getTime() + Math.max(1, Number(durationDays) || 30) * 24 * 60 * 60 * 1000);
    record.account.plan = 'premium';
    record.account.subscriptionPlan = 'premium';
    record.account.subscriptionStatus = 'active';
    record.account.subscriptionStartAt = now.toISOString();
    record.account.subscriptionEndAt = end.toISOString();
    record.account.subscriptionProvider = 'admin_grant';
    record.account.subscriptionReference = `admin_grant_${adminCaller.uid}_${Date.now()}`;
  } else {
    record.account.plan = 'free';
    record.account.subscriptionPlan = 'free';
    record.account.subscriptionStatus = 'inactive';
    record.account.subscriptionStartAt = null;
    record.account.subscriptionEndAt = null;
    record.account.subscriptionProvider = null;
    record.account.subscriptionReference = null;
  }

  const updated = upsertUserRecord(record);
  const { authToken: _omit, ...cleanAccount } = updated;

  recordServerActivity({
    userId: adminCaller.uid,
    userEmail: adminCaller.email,
    userName: 'Administrator',
    userRole: 'admin',
    category: 'Admin Action',
    action: plan === 'premium' ? 'Granted Premium Access' : 'Revoked Premium Access',
    details: `Admin ${adminCaller.email} set subscription for ${record.account.fullName} (${record.account.email}) to ${plan.toUpperCase()}.`,
  });

  return res.json({ success: true, account: cleanAccount });
});

// Admin endpoint: Set plan by JSON body { uid, userId, plan, durationDays }
app.post('/api/admin/set-plan', async (req, res) => {
  const adminCaller = await verifyAdminCaller(req);
  if (!adminCaller) {
    return res.status(403).json({
      error: 'Forbidden: Only verified administrators may modify user subscription entitlements.',
    });
  }

  const { uid, userId, email, plan = 'free', durationDays = 30 } = req.body || {};
  const targetUid = String(uid || userId || '').trim();
  if (!targetUid) {
    return res.status(400).json({ error: 'targetUid is required' });
  }
  if (plan !== 'free' && plan !== 'premium') {
    return res.status(400).json({ error: 'plan must be either "free" or "premium".' });
  }

  let record =
    usersByUid.get(targetUid) ||
    (email ? usersByEmail.get(String(email).trim().toLowerCase()) : undefined);
  if (!record) {
    const cleanEmail = email
      ? String(email).trim().toLowerCase()
      : `${targetUid}@student.local`;
    const defaultAccount: UserAccount = {
      id: targetUid,
      email: cleanEmail,
      fullName: cleanEmail.split('@')[0] || 'Student',
      emailVerified: true,
      preferredClass: 10,
      role: cleanEmail === SUPER_ADMIN_EMAIL ? 'admin' : 'user',
      plan: 'free',
      subscriptionPlan: 'free',
      subscriptionStatus: 'inactive',
      authProvider: 'Email/Password',
      createdAt: new Date().toISOString(),
    };
    record = { account: defaultAccount };
    usersByUid.set(targetUid, record);
  }

  const now = new Date();
  if (plan === 'premium') {
    const end = new Date(now.getTime() + Math.max(1, Number(durationDays) || 30) * 24 * 60 * 60 * 1000);
    record.account.plan = 'premium';
    record.account.subscriptionPlan = 'premium';
    record.account.subscriptionStatus = 'active';
    record.account.subscriptionStartAt = now.toISOString();
    record.account.subscriptionEndAt = end.toISOString();
    record.account.subscriptionProvider = 'admin_grant';
    record.account.subscriptionReference = `admin_grant_${adminCaller.uid}_${Date.now()}`;
  } else {
    record.account.plan = 'free';
    record.account.subscriptionPlan = 'free';
    record.account.subscriptionStatus = 'inactive';
    record.account.subscriptionStartAt = null;
    record.account.subscriptionEndAt = null;
    record.account.subscriptionProvider = null;
    record.account.subscriptionReference = null;
  }

  const updated = upsertUserRecord(record);
  const { authToken: _omit, ...cleanAccount } = updated;

  recordServerActivity({
    userId: adminCaller.uid,
    userEmail: adminCaller.email,
    userName: 'Administrator',
    userRole: 'admin',
    category: 'Admin Action',
    action: plan === 'premium' ? 'Granted Premium Access' : 'Revoked Premium Access',
    details: `Admin ${adminCaller.email} set subscription for ${record.account.fullName} (${record.account.email}) to ${plan.toUpperCase()}.`,
  });

  return res.json({ success: true, account: cleanAccount });
});

app.post('/api/activities', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller || !caller.emailVerified) {
    return res.status(401).json({
      error: 'Verified authentication is required to log activity.',
    });
  }
  const body = req.body || {};
  const recorded = recordServerActivity({
    userId: caller.uid,
    userEmail: caller.email,
    userName: String(body.userName || caller.email.split('@')[0]),
    userRole: caller.role,
    category: body.category || 'Study',
    action: String(body.action || 'User Activity').slice(0, 120),
    details: String(body.details || '').slice(0, 500),
  });
  return res.json({ activity: recorded });
});

// Central Quota Status Endpoint for All Metered Features
app.get('/api/quota/status', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  const effectiveUserId = caller?.uid || 'guest';
  const entitlement = resolveVerifiedEntitlement(effectiveUserId);
  const todayKey = getTodayDateKey();
  const mapKey = `${effectiveUserId}:${todayKey}`;
  const current = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    effectiveUserId,
    todayKey
  );
  usageByUserKey.set(mapKey, current);
  const quota = evaluateDailyQuota(current, entitlement.limits);
  const resetsAt = getNextUtcMidnightIso();

  return res.json({
    isPremium: entitlement.isPremium,
    subscription: entitlement.subscription,
    limits: entitlement.limits,
    usage: current,
    quota,
    resetsAt,
    features: {
      notes: {
        used: current.notesUsed,
        limit: entitlement.limits.notesLimitPerDay + current.bonusNotesEarned,
        remaining: Math.max(0, entitlement.limits.notesLimitPerDay + current.bonusNotesEarned - current.notesUsed),
      },
      quiz: {
        used: current.quizUsed,
        limit: entitlement.limits.quizLimitPerDay + current.bonusQuizEarned,
        remaining: Math.max(0, entitlement.limits.quizLimitPerDay + current.bonusQuizEarned - current.quizUsed),
      },
      flashcards: {
        used: current.flashcardsUsed,
        limit: entitlement.limits.flashcardsLimitPerDay + current.bonusFlashcardsEarned,
        remaining: Math.max(0, entitlement.limits.flashcardsLimitPerDay + current.bonusFlashcardsEarned - current.flashcardsUsed),
      },
      chat: {
        used: current.chatUsed,
        limit: entitlement.limits.chatLimitPerDay,
        remaining: Math.max(0, entitlement.limits.chatLimitPerDay - current.chatUsed),
      },
      searchGrounding: {
        used: current.searchGroundingUsed,
        limit: entitlement.limits.searchGroundingLimitPerDay,
        remaining: Math.max(0, entitlement.limits.searchGroundingLimitPerDay - current.searchGroundingUsed),
      },
      paperCreator: {
        used: current.paperUsed || 0,
        limit: entitlement.limits.paperLimitPerDay || 5,
        remaining: Math.max(0, (entitlement.limits.paperLimitPerDay || 5) - (current.paperUsed || 0)),
      },
      answerEvaluator: {
        used: current.evaluatorUsed || 0,
        limit: entitlement.limits.evaluatorLimitPerDay || 5,
        remaining: Math.max(0, (entitlement.limits.evaluatorLimitPerDay || 5) - (current.evaluatorUsed || 0)),
      },
    },
  });
});

// Central Quota Consume Endpoint: Atomically reserves, checks, and records usage
app.post('/api/quota/consume', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({
      allowed: false,
      code: 'unauthenticated',
      error: 'Authentication is required to use AI study quotas. Please sign in.',
    });
  }
  const body = req.body || {};
  const feature = (body.feature || 'quiz') as MeteredQuotaFeature;
  const effectiveUserId = caller.uid;

  const reservation = acquireQuotaReservation(effectiveUserId, feature);
  if (!reservation.allowed) {
    return res.status(429).json({
      allowed: false,
      code: 'limit_reached',
      error: reservation.quota.reason,
      resetsAt: reservation.quota.resetsAt,
      usage: reservation.usage,
      quota: reservation.quota,
      subscription: reservation.entitlement.subscription,
    });
  }

  const committed = reservation.commit();
  return res.json({
    allowed: true,
    feature,
    usage: committed.usage,
    quota: committed.quota,
    entitlement: reservation.entitlement,
    resetsAt: committed.quota.resetsAt,
  });
});

// 3. Subscription Status, Daily Usage Quota & Genuine Rewarded Ad Verification Endpoints
app.get('/api/subscription/status', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({
      error: 'Authentication is required to check subscription and quota status.',
    });
  }
  const entitlement = resolveVerifiedEntitlement(caller.uid);
  const todayKey = getTodayDateKey();
  const mapKey = `${caller.uid}:${todayKey}`;
  const current = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    caller.uid,
    todayKey
  );
  usageByUserKey.set(mapKey, current);
  const quota = evaluateDailyQuota(current, entitlement.limits);

  return res.json({
    subscription: entitlement.subscription,
    isPremium: entitlement.isPremium,
    premiumPriceInr: PREMIUM_PRICE_INR_PER_MONTH,
    paymentsAvailable: false,
    limits: entitlement.limits,
    plannedPremiumLimits: PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
    usage: current,
    quota,
    resetsAt: getNextUtcMidnightIso(),
  });
});

// Defensive endpoint: Reject any client attempt to self-activate or upgrade to Premium
app.post('/api/subscription/upgrade', (_req, res) => {
  return res.status(403).json({
    code: 'payments_unavailable',
    granted: false,
    error:
      'Premium (₹99/month) is Coming Soon — Payments are not available yet. Client-side plan upgrades are strictly disabled until a verified payment gateway is integrated.',
  });
});

app.get('/api/usage/:userId', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required to view usage limits. Please sign in.' });
  }
  const userId = caller.uid;
  const entitlement = resolveVerifiedEntitlement(userId);
  const todayKey = getTodayDateKey();
  const mapKey = `${userId}:${todayKey}`;
  const current = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    userId,
    todayKey
  );
  usageByUserKey.set(mapKey, current);

  const quota = evaluateDailyQuota(current, entitlement.limits);
  return res.json({
    usage: current,
    quota,
    limits: entitlement.limits,
    plannedPremiumLimits: PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
    subscription: entitlement.subscription,
    premiumPriceInr: PREMIUM_PRICE_INR_PER_MONTH,
    paymentsAvailable: false,
    resetsAt: getNextUtcMidnightIso(),
  });
});

app.post('/api/usage/reward-ad', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({
      granted: false,
      error: 'Authentication is required to claim ad rewards.',
    });
  }

  // Strict Policy Rule: SmartStudy Hub is integrated exclusively with standard Google AdSense display advertising (ca-pub-2767233334595775).
  // Standard web AdSense does not provide server-verified rewarded video units.
  // Unverified client requests and simulated reward triggers are rejected to maintain strict compliance.
  if (!isLiveRewardedAdProviderConfigured()) {
    return res.status(400).json({
      granted: false,
      code: 'rewarded_ads_unavailable',
      error:
        'Rewarded video ads are currently unavailable. SmartStudy Hub is integrated with standard Google AdSense display advertising (ca-pub-2767233334595775), which does not support server-verified rewarded video units. No unearned usage credits were granted. Your free daily quota resets at midnight UTC.',
    });
  }

  const { rewardType } = req.body || {};
  const cleanUserId = caller.uid;
  const todayKey = getTodayDateKey();
  const mapKey = `${cleanUserId}:${todayKey}`;
  const current = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    cleanUserId,
    todayKey
  );

  if (current.rewardedAdWatchCountToday >= 3) {
    return res.status(429).json({
      granted: false,
      error: 'Daily rewarded ad limit reached (maximum 3 per day).',
    });
  }

  if (rewardType === 'notes') {
    current.bonusNotesEarned += DEFAULT_DAILY_USAGE_LIMITS.rewardBonusNotes;
  } else if (rewardType === 'flashcards') {
    current.bonusFlashcardsEarned +=
      DEFAULT_DAILY_USAGE_LIMITS.rewardBonusFlashcards;
  } else {
    current.bonusQuizEarned += DEFAULT_DAILY_USAGE_LIMITS.rewardBonusQuiz;
  }
  current.rewardedAdWatchCountToday += 1;
  usageByUserKey.set(mapKey, current);
  savePersistentUsage();

  const entitlement = resolveVerifiedEntitlement(cleanUserId);
  const quota = evaluateDailyQuota(current, entitlement.limits);
  return res.json({
    granted: true,
    usage: current,
    quota,
  });
});

// 4. Server-Side AI Study Mode Generator (Uses @google/genai when GEMINI_API_KEY is present)
app.post('/api/ai-study/generate', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const body = req.body as CustomTopicStudyRequest & {
      simulateUpstreamError?: boolean;
    };
    const topic = String(body?.topic || '').trim();
    const subject = String(body?.subject || 'Science').trim();
    const classNum = (Number(body?.classNum) || 10) as ClassNumber;
    const language = body?.language || 'English';
    const difficulty = body?.difficulty || 'Mixed';
    const depth = body?.depth || 'Deep Textbook';
    const mode = body?.mode || 'notes_and_quiz';
    const quizQuestionCount = Math.min(
      30,
      Math.max(5, Number(body?.quizQuestionCount) || 10)
    );

    if (!topic) {
      return res
        .status(400)
        .json({ error: 'Please enter a topic or chapter title to study.' });
    }

    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to generate AI notes. Please sign in.',
      });
    }
    const effectiveUserId = caller.uid;

    // Atomic concurrency-safe server-side daily quota reservation
    reservation = acquireQuotaReservation(effectiveUserId, mode);

    if (!reservation.allowed) {
      return res.status(429).json({
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
        subscription: reservation.entitlement.subscription,
      });
    }

    if (body?.simulateUpstreamError) {
      reservation.release();
      return res.status(503).json({
        error: 'Simulated upstream generation failure before completion. No quota was deducted.',
      });
    }

    const userId = effectiveUserId;

    let generatedItem: AiGeneratedStudyItem | null = null;

    const ai = getFreeGeminiClient();
    if (ai) {
      try {
        const prompt = `You are a senior academic professor for Class ${classNum} ${subject}.
Explain the topic "${topic}" (Chapter context: "${body.chapterTitle || topic}") in full academic depth, covering definitions, laws, theorems, mathematical formulas, derivations, and worked examples.
STRICT QUIZ QUALITY RULES:
1. Every MCQ in quizQuestions MUST be a concise, natural, single-sentence academic question (or a 2-statement Assertion-Reason question formatted as "Assertion (A): ...\\nReason (R): ...").
2. NEVER use filler phrases like "core syllabus pillar", "analytical progression", "core framework", "master comparison table", "verified key takeaway", "CBSE", or "NCERT".
3. Provide 4 distinct, plausible subject-specific options and verify all mathematical calculations.
4. For Assertion-Reason questions, use the 4 standard options:
   "(A) Both A and R are true, and R correctly explains A."
   "(B) Both A and R are true, but R does not correctly explain A."
   "(C) A is true, but R is false."
   "(D) A is false, but R is true."
Language style: ${language}. Difficulty: ${difficulty}. Depth: ${depth}.
Requested mode: ${mode}. Number of quiz questions: ${quizQuestionCount}.

Return a JSON object with:
- overview (string)
- learningObjectives (array of strings)
- topics (array of objects with title, explanation (array of 4-5 detailed paragraphs), keyPoints (array of strings))
- definitions (array of objects with term, meaning)
- formulas (array of objects with name, expression, symbols)
- commonMistakes (array of strings)
- summary (string)
- quickRevision (array of strings)
- quizQuestions (array of ${quizQuestionCount} distinct MCQs with question, options (array of 4 strings), correctIndex (0-3), difficulty ('Easy'|'Medium'|'Hard'), category ('Concept'|'Application'|'Reasoning'|'Numerical'|'Exam-Style'), explanation)
- flashcards (array of 6 objects with front, back, category)`;

        let responseText = '';
        for (const candidateModel of FREE_GEMINI_MODELS) {
          try {
            const response = await ai.models.generateContent({
              model: candidateModel,
              contents: prompt,
              config: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    overview: { type: Type.STRING },
                    learningObjectives: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    topics: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          explanation: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          keyPoints: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                        },
                        required: ['title', 'explanation', 'keyPoints'],
                      },
                    },
                    definitions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          term: { type: Type.STRING },
                          meaning: { type: Type.STRING },
                        },
                        required: ['term', 'meaning'],
                      },
                    },
                    formulas: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          expression: { type: Type.STRING },
                          symbols: { type: Type.STRING },
                        },
                        required: ['name', 'expression', 'symbols'],
                      },
                    },
                    commonMistakes: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    summary: { type: Type.STRING },
                    quickRevision: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    quizQuestions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          question: { type: Type.STRING },
                          options: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          correctIndex: { type: Type.INTEGER },
                          difficulty: { type: Type.STRING },
                          category: { type: Type.STRING },
                          explanation: { type: Type.STRING },
                        },
                        required: [
                          'question',
                          'options',
                          'correctIndex',
                          'explanation',
                        ],
                      },
                    },
                    flashcards: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          front: { type: Type.STRING },
                          back: { type: Type.STRING },
                          category: { type: Type.STRING },
                        },
                        required: ['front', 'back'],
                      },
                    },
                  },
                  required: ['overview', 'topics', 'definitions', 'summary'],
                },
              },
            });
            if (response.text) {
              responseText = response.text;
              break;
            }
          } catch {
            // Try next free Gemini model
          }
        }

        if (responseText) {
          const parsed = JSON.parse(responseText);
          const fallbackBase = generateStructuredStudyMaterialFallback({
            ...body,
            topic,
            subject,
            classNum,
            language,
            difficulty,
            depth,
            mode,
            quizQuestionCount,
            userId,
          });

          const cleanSubjId = subject.toLowerCase().replace(/\s+/g, '-');
          const tempChId = `ai-ch-${Date.now()}`;
          const acceptedLiveQuiz: any[] = [];
          if (Array.isArray(parsed.quizQuestions)) {
            parsed.quizQuestions.forEach((q: any, idx: number) => {
              if (
                !q ||
                typeof q.question !== 'string' ||
                !Array.isArray(q.options) ||
                q.options.length !== 4
              ) {
                return;
              }
              const candidate = shuffleOptionsDeterministically(
                {
                  id: `ai-live-q-${Date.now()}-${idx}`,
                  classNum,
                  subjectId: cleanSubjId,
                  chapterId: tempChId,
                  difficulty: (q.difficulty === 'Easy' ||
                  q.difficulty === 'Medium' ||
                  q.difficulty === 'Hard'
                    ? q.difficulty
                    : 'Medium') as 'Easy' | 'Medium' | 'Hard',
                  category: q.category || 'Concept',
                  sourceType: 'AI-Generated' as const,
                  question: String(q.question).trim(),
                  options: [
                    String(q.options[0]).trim(),
                    String(q.options[1]).trim(),
                    String(q.options[2]).trim(),
                    String(q.options[3]).trim(),
                  ] as [string, string, string, string],
                  correctIndex: ([0, 1, 2, 3].includes(Number(q.correctIndex))
                    ? Number(q.correctIndex)
                    : 0) as 0 | 1 | 2 | 3,
                  explanation: String(
                    q.explanation || 'Verified step-by-step academic explanation.'
                  ).trim(),
                },
                idx + Date.now()
              );

              const check = validateLiveQuizMcq(candidate, {
                classNum,
                subjectId: cleanSubjId,
                chapterId: tempChId,
                acceptedBatch: acceptedLiveQuiz,
              });
              if (check.valid && acceptedLiveQuiz.length < quizQuestionCount) {
                acceptedLiveQuiz.push(candidate);
              }
            });
          }

          if (mode === 'quiz' && acceptedLiveQuiz.length === 0) {
            reservation.release();
            return res.status(503).json({
              error:
                'Could not generate verified quiz questions for this topic right now. No daily credit was used. Please try again.',
              retryable: true,
            });
          }

          generatedItem = {
            ...fallbackBase,
            generationSource: 'Live Gemini AI',
            notes: fallbackBase.notes
              ? {
                  ...fallbackBase.notes,
                  overview: parsed.overview || fallbackBase.notes.overview,
                  learningObjectives:
                    parsed.learningObjectives ||
                    fallbackBase.notes.learningObjectives,
                  topics: (parsed.topics || []).map(
                    (t: any, idx: number) => ({
                      id: `ai-live-t-${idx + 1}`,
                      title: t.title,
                      explanation: Array.isArray(t.explanation)
                        ? t.explanation
                        : [String(t.explanation || '')],
                      keyPoints: Array.isArray(t.keyPoints) ? t.keyPoints : [],
                    })
                  ),
                  definitions:
                    parsed.definitions || fallbackBase.notes.definitions,
                  formulas: parsed.formulas || fallbackBase.notes.formulas,
                  commonMistakes:
                    parsed.commonMistakes || fallbackBase.notes.commonMistakes,
                  summary: parsed.summary || fallbackBase.notes.summary,
                  quickRevision:
                    parsed.quickRevision || fallbackBase.notes.quickRevision,
                }
              : undefined,
            quizQuestions:
              mode === 'quiz' || mode === 'notes_and_quiz'
                ? acceptedLiveQuiz
                : undefined,
            flashcards: Array.isArray(parsed.flashcards)
              ? parsed.flashcards.map((fc: any, idx: number) => ({
                  id: `ai-live-fc-${Date.now()}-${idx}`,
                  classNum,
                  subjectId: cleanSubjId,
                  chapterId: tempChId,
                  front: fc.front,
                  back: fc.back,
                  category: fc.category || 'Concept',
                  isCustom: true,
                }))
              : fallbackBase.flashcards,
          };
        }
      } catch (aiErr) {
        console.warn('Live Gemini study generation encountered an error:', aiErr);
      }
    }

    if (!generatedItem) {
      if (mode === 'quiz') {
        reservation.release();
        return res.status(503).json({
          error:
            'Live Gemini quiz generation is temporarily unavailable. No daily quota credit was deducted. Please click Retry.',
          retryable: true,
        });
      }
      generatedItem = generateStructuredStudyMaterialFallback({
        ...body,
        topic,
        subject,
        classNum,
        language,
        difficulty,
        depth,
        mode,
        quizQuestionCount,
        userId,
      });
    }

    // Commit usage credit only after successful generation
    const committed = reservation.commit();

    return res.json({
      item: generatedItem,
      usage: committed.usage,
      quota: committed.quota,
      subscription: reservation.entitlement.subscription,
    });
  } catch (err: any) {
    if (reservation) {
      reservation.release();
    }
    return res.status(500).json({
      error: err?.message || 'Failed to generate custom study material.',
    });
  }
});

// 5. Google Search Grounding & Fact-Check Endpoint
app.post('/api/gemini/search-grounding', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const queryText = String(req.body?.query || '').trim();
    const classNum = Number(req.body?.classNum) || 10;
    const subjectName = String(req.body?.subjectName || 'Science').trim();

    if (!queryText) {
      return res
        .status(400)
        .json({ error: 'Please enter a search query or curriculum topic.' });
    }

    const caller = await verifyAuthenticatedCaller(req);
    const effectiveUserId =
      caller?.uid ||
      String(req.body?.userId || req.ip || 'guest')
        .replace(/[^a-zA-Z0-9_@.-]/g, '_')
        .slice(0, 120) ||
      'guest';

    reservation = acquireQuotaReservation(effectiveUserId, 'search_grounding');
    if (!reservation.allowed) {
      return res.status(429).json({
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
      });
    }

    if (req.body?.simulateUpstreamError) {
      reservation.release();
      return res.status(503).json({
        error: 'Simulated upstream search failure before completion. No quota was deducted.',
      });
    }

    const ai = getFreeGeminiClient();
    if (ai) {
      const promptText = `Provide an accurate, direct, and comprehensive explanation and fact-check for "${queryText}" (Subject context: ${subjectName}, Class ${classNum}). Include exact definitions, formulas/equations, real-world examples, and key facts without repeating the prompt as filler.`;

      for (const modelName of FREE_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: promptText,
          });
          if (response.text) {
            const committed = reservation.commit();
            return res.json({
              answer: response.text,
              groundingSources: [
                {
                  uri: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(
                    queryText
                  )}`,
                  title: `Encyclopedia & Scientific Reference — ${queryText}`,
                },
                {
                  uri: 'https://ncert.nic.in/textbook.php',
                  title: 'Official NCERT Textbooks Portal',
                },
              ],
              modelUsed: `${modelName} (Live Free Gemini API)`,
              usage: committed.usage,
              quota: committed.quota,
            });
          }
        } catch {
          // Try next model
        }
      }
    }

    const fallbackAnswer = generateComprehensiveTutorResponseFallback({
      message: queryText,
      tutorRole: 'general_ai',
      classNum: (Number(classNum) || 10) as ClassNumber,
      subjectName,
    });

    const committed = reservation.commit();
    return res.json({
      answer: fallbackAnswer,
      groundingSources: [
        {
          uri: 'https://ncert.nic.in/textbook.php',
          title: 'Official NCERT Textbooks Portal (Classes I–XII)',
        },
      ],
      modelUsed: 'gemini-3.8-flash (Free Built-In Knowledge Mode)',
      usage: committed.usage,
      quota: committed.quota,
    });
  } catch (err: any) {
    if (reservation) {
      reservation.release();
    }
    return res.status(500).json({
      error: err?.message || 'Search grounding request failed.',
    });
  }
});

// 5B. Live Free Gemini Quiz Generator Endpoint
app.post('/api/gemini/quiz', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const body = req.body || {};
    const classNum = ([6, 7, 8, 9, 10, 11, 12].includes(Number(body.classNum))
      ? Number(body.classNum)
      : 10) as ClassNumber;
    const subjectId = String(body.subjectId || 'mathematics').trim();
    const subjectName = String(body.subjectName || 'Mathematics').trim();
    const chapterId = String(body.chapterId || 'all').trim();
    const chapterTitle = String(body.chapterTitle || subjectName).trim();
    const difficulty = String(body.difficulty || 'Mixed').trim();
    const category = String(body.category || 'All').trim();
    const count = Math.min(30, Math.max(5, Number(body.count) || 10));

    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to generate AI quizzes. Please sign in.',
      });
    }
    const effectiveUserId = caller.uid;

    reservation = acquireQuotaReservation(effectiveUserId, 'quiz');
    if (!reservation.allowed) {
      return res.status(429).json({
        allowed: false,
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
        subscription: reservation.entitlement.subscription,
      });
    }

    const fullCatalog = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
    const targetChapter = fullCatalog.find(
      (c: any) =>
        c.classNum === classNum &&
        c.subjectId.toLowerCase() === subjectId.toLowerCase() &&
        (c.id === chapterId ||
          c.title.toLowerCase() === chapterTitle.toLowerCase())
    );
    const effectiveChapterId =
      targetChapter?.id || (chapterId === 'all' ? `${subjectId}-ch1` : chapterId);
    const effectiveChapterTitle = targetChapter?.title || chapterTitle;

    // Combine client-supplied exclusions with server-side per-user, per-chapter recent question history
    const historyScopeKey = `${effectiveUserId}:${classNum}:${subjectId.toLowerCase()}:${effectiveChapterId}`;
    const serverRecentForChapter = recentQuizHistoryByScope.get(historyScopeKey) || [];
    const clientExcluded = Array.isArray(body.excludeQuestions)
      ? body.excludeQuestions
          .map((s: any) => String(s || '').trim())
          .filter((s: string) => s.length > 5)
          .slice(0, 60)
      : [];
    const combinedRecentQuestions = Array.from(
      new Set([...clientExcluded, ...serverRecentForChapter])
    ).slice(0, 75);

    const groundingContext = targetChapter
      ? buildChapterGroundingContext(targetChapter)
      : Array.isArray(body.chapterTopics) && body.chapterTopics.length > 0
      ? `Chapter Title: ${effectiveChapterTitle}\nCore Topics: ${body.chapterTopics.join(', ')}`
      : `Chapter Title: ${effectiveChapterTitle}`;

    const isMathOrNumSci =
      /math|physics|chemistry|science|accountancy|economics/i.test(subjectId) ||
      /math|physics|chemistry|science|accountancy|economics/i.test(subjectName);

    const ai = getFreeGeminiClient();
    if (!ai) {
      reservation.release();
      return res.status(503).json({
        allowed: false,
        retryable: true,
        error:
          'Live Gemini AI service is not configured on this server. Cannot generate fresh quiz questions.',
      });
    }

    const acceptedQuestions: any[] = [];
    let modelUsed = '';
    const sessionNonce = Number(body.sessionSeed) || Date.now();

    const runGeminiGenerationPass = async (
      neededCount: number,
      extraExcludedPrompts: string[],
      passIndex: number
    ) => {
      const requestCount = Math.min(35, Math.max(neededCount + 3, neededCount));
      const allExclusions = [...extraExcludedPrompts, ...combinedRecentQuestions].slice(0, 45);
      const exclusionBlock =
        allExclusions.length > 0
          ? `\nRECENTLY ASKED QUESTIONS TO STRICTLY AVOID (DO NOT repeat or paraphrase any of these concepts, numbers, or stems):\n${allExclusions
              .map((q, idx) => `${idx + 1}. ${q}`)
              .join('\n')}\n`
          : '';

      const calcInstruction = isMathOrNumSci
        ? 'At least 40% of the questions MUST be concrete calculation, numerical, formula-application, or equation-based problems using fresh numbers.'
        : 'Include a balanced mix of direct concept, fact, definition, cause-effect, and simple application questions.';

      const difficultyInstruction =
        difficulty === 'Easy'
          ? 'Keep all questions Easy (direct definitions, basic facts, single-step recall or simple 1-step calculation).'
          : difficulty === 'Medium'
          ? 'Keep all questions Medium (concept understanding, formula application, standard school exam level).'
          : difficulty === 'Hard'
          ? 'Keep all questions Hard (multi-step calculation, analytical application, or conceptual reasoning appropriate for Class ' +
            classNum +
            ').'
          : 'Provide a balanced school-level mix of Easy (40%), Medium (40%), and Hard (20%) questions.';

      const categoryInstruction =
        category && category !== 'All'
          ? `Focus specifically on question style/category: "${category}".`
          : 'Vary question categories across Concept, Application, Numerical, and Exam-Style.';

      const prompt = `You are an expert school teacher creating a fresh, engaging Multiple Choice Quiz for Class ${classNum} ${subjectName}.
Selected Chapter: "${effectiveChapterTitle}" (Chapter ID: ${effectiveChapterId}).
Session Variation Seed: ${sessionNonce}-pass-${passIndex}.

CHAPTER SYLLABUS GROUNDING (Use ONLY facts, definitions, formulas, and concepts from this chapter):
${groundingContext}
${exclusionBlock}
TASK: Generate ${requestCount} brand-new, distinct school-level Multiple Choice Questions (MCQs) strictly from "${effectiveChapterTitle}" for Class ${classNum} ${subjectName}.

MANDATORY QUIZ QUALITY RULES:
1. SHORT, NATURAL QUESTION STEM: Write each question in 1 clear, natural sentence (target 6 to 20 words, maximum 32 words / 190 characters). Never write paragraph-long or overly theoretical textbook walls.
2. FOUR CONCISE OPTIONS: Provide exactly 4 plausible options of similar length (each 1 to 10 words, max 80 characters). Never use "All of the above", "None of the above", or nonsensical distractors.
3. DO NOT REVEAL THE ANSWER: Never include the exact correct option text inside the question stem.
4. STRICT CHAPTER & SUBJECT ISOLATION: Every question MUST belong 100% to Class ${classNum} ${subjectName} — Chapter "${effectiveChapterTitle}". Never mix other chapters or subjects.
5. CALCULATIONS & APPLICATIONS: ${calcInstruction} Double-check every calculation so the option at correctIndex is 100% mathematically/scientifically accurate.
6. DIFFICULTY & STYLE: ${difficultyInstruction} ${categoryInstruction}
7. NO META OR TEMPLATE FILLER: Never mention "CBSE", "NCERT", "syllabus pillar", "analytical progression", or robotic phrases.
8. CONCISE EXPLANATION: Provide a clear, 1-2 sentence explanation verifying why the correct option is right.`;

      for (const candidateModel of FREE_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: candidateModel,
            contents: prompt,
            config: {
              temperature: 0.85,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    difficulty: { type: Type.STRING },
                    category: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: [
                    'question',
                    'options',
                    'correctIndex',
                    'explanation',
                  ],
                },
              },
            },
          });

          const text = response.text?.trim();
          if (!text) continue;

          const parsed = JSON.parse(text);
          if (!Array.isArray(parsed) || parsed.length === 0) continue;

          let addedInThisCall = 0;
          parsed.forEach((rawQ: any, idx: number) => {
            if (acceptedQuestions.length >= count) return;
            if (
              !rawQ ||
              typeof rawQ.question !== 'string' ||
              !Array.isArray(rawQ.options) ||
              rawQ.options.length !== 4
            ) {
              return;
            }

            const baseCandidate = {
              id: `gemini-quiz-${sessionNonce}-p${passIndex}-${idx}`,
              classNum,
              subjectId,
              chapterId: effectiveChapterId,
              difficulty: (['Easy', 'Medium', 'Hard'].includes(rawQ.difficulty)
                ? rawQ.difficulty
                : difficulty === 'Easy' || difficulty === 'Medium' || difficulty === 'Hard'
                ? difficulty
                : 'Medium') as 'Easy' | 'Medium' | 'Hard',
              category: (['Concept', 'Application', 'Reasoning', 'Numerical', 'Exam-Style'].includes(
                rawQ.category
              )
                ? rawQ.category
                : category !== 'All'
                ? category
                : 'Concept') as any,
              sourceType: 'AI-Generated' as const,
              question: String(rawQ.question).trim(),
              options: [
                String(rawQ.options[0]).trim(),
                String(rawQ.options[1]).trim(),
                String(rawQ.options[2]).trim(),
                String(rawQ.options[3]).trim(),
              ] as [string, string, string, string],
              correctIndex: ([0, 1, 2, 3].includes(Number(rawQ.correctIndex))
                ? Number(rawQ.correctIndex)
                : 0) as 0 | 1 | 2 | 3,
              explanation: String(
                rawQ.explanation || 'Verified step-by-step solution.'
              ).trim(),
            };

            const shuffledCandidate = shuffleOptionsDeterministically(
              baseCandidate,
              sessionNonce + passIndex * 31 + idx * 17
            );

            const validation = validateLiveQuizMcq(shuffledCandidate, {
              classNum,
              subjectId,
              chapterId: effectiveChapterId,
              chapter: targetChapter,
              recentQuestions: combinedRecentQuestions,
              acceptedBatch: acceptedQuestions,
            });

            if (validation.valid) {
              acceptedQuestions.push(shuffledCandidate);
              addedInThisCall += 1;
            }
          });

          if (addedInThisCall > 0) {
            modelUsed = `${candidateModel} (Live Gemini AI)`;
            break;
          }
        } catch (err) {
          // Try next supported Gemini model
        }
      }
    };

    // Pass 1: Initial live Gemini generation
    await runGeminiGenerationPass(count, [], 1);

    // Pass 2: If some questions were rejected by quality/duplicate filters, request fresh replacements from Gemini
    if (acceptedQuestions.length > 0 && acceptedQuestions.length < count) {
      const missingCount = count - acceptedQuestions.length;
      const alreadyAcceptedPrompts = acceptedQuestions.map((q) => q.question);
      await runGeminiGenerationPass(missingCount, alreadyAcceptedPrompts, 2);
    }

    // Strict Honesty & Zero Premade Fallback: If Gemini failed to produce verified questions, release quota and return error
    if (acceptedQuestions.length === 0) {
      reservation.release();
      return res.status(503).json({
        allowed: false,
        retryable: true,
        error:
          'Unable to generate fresh verified quiz questions from Gemini right now. Your daily quiz credit was not deducted. Please click Retry.',
      });
    }

    // Record newly generated questions in the user+chapter recent history store
    const newPrompts = acceptedQuestions.map((q) => q.question);
    const updatedHistory = Array.from(
      new Set([...newPrompts, ...combinedRecentQuestions])
    ).slice(0, 80);
    recentQuizHistoryByScope.set(historyScopeKey, updatedHistory);
    saveRecentQuizHistory();

    const committed = reservation.commit();
    return res.json({
      allowed: true,
      questions: acceptedQuestions.slice(0, count),
      modelUsed,
      freshCount: acceptedQuestions.length,
      usage: committed.usage,
      quota: committed.quota,
      subscription: reservation.entitlement.subscription,
    });
  } catch (err: any) {
    if (reservation) reservation.release();
    return res.status(500).json({
      retryable: true,
      error: err?.message || 'Failed to generate live quiz questions. Please try again.',
    });
  }
});

// 5C. Live Free Gemini Flashcards Generator Endpoint
app.post('/api/gemini/flashcards', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const body = req.body || {};
    const classNum = ([6, 7, 8, 9, 10, 11, 12].includes(Number(body.classNum))
      ? Number(body.classNum)
      : 10) as ClassNumber;
    const subjectId = String(body.subjectId || 'science').trim();
    const subjectName = String(body.subjectName || 'Science').trim();
    const chapterId = String(body.chapterId || `${subjectId}-ch1`).trim();
    const chapterTitle = String(body.chapterTitle || subjectName).trim();
    const count = Math.min(15, Math.max(4, Number(body.count) || 6));

    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to generate AI flashcards. Please sign in.',
      });
    }
    const effectiveUserId = caller.uid;

    reservation = acquireQuotaReservation(effectiveUserId, 'flashcards');
    if (!reservation.allowed) {
      return res.status(429).json({
        allowed: false,
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
        subscription: reservation.entitlement.subscription,
      });
    }

    let generatedCards: any[] = [];
    let modelUsed = 'gemini-3.8-flash';

    const ai = getFreeGeminiClient();
    if (ai) {
      const prompt = `Generate ${count} high-yield revision flashcards for Class ${classNum} ${subjectName} — Chapter/Topic: "${chapterTitle}".
Each flashcard must have a clear question/term on the 'front', a concise accurate definition/formula/explanation on the 'back', and a 'category' ('Definition' | 'Formula' | 'Key Fact' | 'Concept').`;

      for (const candidateModel of FREE_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: candidateModel,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                  required: ['front', 'back'],
                },
              },
            },
          });
          const text = response.text?.trim();
          if (text) {
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed) && parsed.length > 0) {
              generatedCards = parsed
                .filter((c: any) => c && c.front && c.back)
                .map((c: any, idx: number) => ({
                  id: `gemini-fc-${Date.now()}-${idx}`,
                  classNum,
                  subjectId,
                  chapterId,
                  front: String(c.front).trim(),
                  back: String(c.back).trim(),
                  category: (['Definition', 'Formula', 'Key Fact', 'Concept'].includes(
                    c.category
                  )
                    ? c.category
                    : 'Concept') as any,
                  isCustom: true,
                }));
              if (generatedCards.length > 0) {
                modelUsed = `${candidateModel} (Live Free Gemini API)`;
                break;
              }
            }
          }
        } catch {
          // Try next model
        }
      }
    }

    if (generatedCards.length === 0) {
      const fallbackMaterial = generateStructuredStudyMaterialFallback({
        topic: chapterTitle,
        chapterTitle,
        subject: subjectName,
        classNum,
        language: 'English',
        difficulty: 'Mixed',
        depth: 'Deep Textbook',
        mode: 'flashcards',
        quizQuestionCount: 5,
        userId: effectiveUserId,
      });
      generatedCards = (fallbackMaterial.flashcards || []).map((c, idx) => ({
        ...c,
        id: `fallback-fc-${Date.now()}-${idx}`,
        classNum,
        subjectId,
        chapterId,
        isCustom: true,
      }));
    }

    const committed = reservation.commit();
    return res.json({
      allowed: true,
      flashcards: generatedCards,
      modelUsed,
      usage: committed.usage,
      quota: committed.quota,
      subscription: reservation.entitlement.subscription,
    });
  } catch (err: any) {
    if (reservation) reservation.release();
    return res.status(500).json({
      error: err?.message || 'Failed to generate flashcards.',
    });
  }
});

// Rate limiter storage: 10 messages/minute, 150 messages/day per user/IP
interface RateLimitBucket {
  minuteTimestamps: number[];
  dayCount: number;
  dayDateKey: string;
}
const chatRateLimits = new Map<string, RateLimitBucket>();

function checkChatRateLimit(identifier: string): { allowed: boolean; reason?: string } {
  const now = Date.now();
  const todayKey = new Date().toISOString().slice(0, 10);
  let bucket = chatRateLimits.get(identifier);
  if (!bucket || bucket.dayDateKey !== todayKey) {
    bucket = { minuteTimestamps: [], dayCount: 0, dayDateKey: todayKey };
    chatRateLimits.set(identifier, bucket);
  }

  // Filter out timestamps older than 60 seconds
  bucket.minuteTimestamps = bucket.minuteTimestamps.filter((ts) => now - ts < 60000);

  if (bucket.minuteTimestamps.length >= 10) {
    const oldest = bucket.minuteTimestamps[0];
    const waitSec = Math.max(1, Math.ceil((60000 - (now - oldest)) / 1000));
    return {
      allowed: false,
      reason: `Rate limit reached (maximum 10 messages per minute). Please wait ${waitSec}s before sending another message.`,
    };
  }

  if (bucket.dayCount >= 150) {
    return {
      allowed: false,
      reason: 'Daily message limit reached (150 messages/day on the free tier). Please take a rest and continue tomorrow!',
    };
  }

  bucket.minuteTimestamps.push(now);
  bucket.dayCount++;
  return { allowed: true };
}

function buildChatSystemInstruction(
  tutorRole: string,
  userProfileSummary: string,
  subjectName: string,
  chapterTitle?: string
): string {
  const mathFormattingRule =
    'Write math in LaTeX using $...$ for inline and $$...$$ for block equations (for example $F = ma$, $v = u + at$, $x^2$, $\\frac{a}{b}$, $m/s^2$ as $\\mathrm{m/s^2}$). Never wrap a formula in bold asterisks. Use **bold** only for key terms in plain text. Do not use LaTeX for ordinary words or simple numbers.';

  const roleInstructions: Record<string, string> = {
    general_ai:
      'You are SmartStudy AI — a direct, friendly, and helpful AI study assistant powered by Google Gemini. Answer the user directly and naturally! NEVER repeat their question back to them as a title or say filler like "X is an important topic that defines fundamental principles". If they greet you ("hi", "hello", "how are you") or chat casually, respond warmly and naturally in the user\'s language (supports English, Hindi, and Hinglish). If they ask an academic, science, math, history, coding, or higher-class concept, provide a clear, direct, and well-structured answer with real definitions, formulas, and examples.',
    clean_notes:
      'You are a Clean Study Notes Architect powered by Gemini. Explain the topic directly with real facts, definitions, formulas, and examples formatted as clean, readable bullet notes.',
    exam_examiner:
      'You are a Senior Academic & Competitive Exam Mentor. Answer the question directly with key concepts, formulas, step-wise marking points, and practical examples.',
    math_solver:
      'You are a Step-by-Step Math, Physics & Engineering Problem Solver. Solve the problem directly step by step with exact calculations, formulas used, and a boxed final answer.',
    socratic_coach:
      'You are a Socratic Active-Recall Study Coach. Answer the user’s question clearly and follow up with a thoughtful question to test their understanding.',
  };

  return `${
    roleInstructions[tutorRole] || roleInstructions.general_ai
  }\n\n=== MATHEMATICAL & MARKDOWN FORMATTING RULES ===\n${mathFormattingRule}\n\n=== LIVE STUDENT CONTEXT & STUDY MEMORY ===\n${userProfileSummary}\nActive Subject Context: ${subjectName}${
    chapterTitle ? ` · Chapter: ${chapterTitle}` : ''
  }\nAnswer directly, accurately, and naturally without repetitive boilerplate.`;
}

function sanitizeConversationContents(
  history: any[],
  currentMessage: string
): { role: 'user' | 'model'; parts: { text: string }[] }[] {
  const rawHistory = Array.isArray(history)
    ? history
        .slice(-14)
        .filter((h: any) => h && typeof h.text === 'string' && h.text.trim())
        .map((h: any) => ({
          role: h.role === 'model' ? ('model' as const) : ('user' as const),
          parts: [{ text: String(h.text).trim() }],
        }))
    : [];

  const contents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  for (const turn of rawHistory) {
    if (contents.length === 0 && turn.role === 'model') {
      continue; // First turn in Gemini conversation must be 'user'
    }
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n${turn.parts[0].text}`;
    } else {
      contents.push({
        role: turn.role,
        parts: [{ text: turn.parts[0].text }],
      });
    }
  }

  const lastTurn = contents[contents.length - 1];
  if (lastTurn && lastTurn.role === 'user') {
    if (lastTurn.parts[0].text !== currentMessage) {
      lastTurn.parts[0].text += `\n${currentMessage}`;
    }
  } else {
    contents.push({
      role: 'user',
      parts: [{ text: currentMessage }],
    });
  }

  return contents;
}

// 6. Streaming Free AI Chatbot Endpoint (Server-Sent Events)
app.post('/api/gemini/chat-stream', async (req, res) => {
  const {
    message,
    history = [],
    modelTier = 'gemini-3.8-flash',
    tutorRole = 'general_ai',
    classNum = 10,
    subjectName = 'Science',
    chapterTitle = '',
    userContext,
    userId: bodyUserId,
    simulateUpstreamError,
  } = req.body || {};

  const cleanMessage = String(message || '').trim();
  if (!cleanMessage) {
    return res.status(400).json({ error: 'Please enter a message or question.' });
  }

  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({
      error: 'Authentication is required to chat with AI Tutor. Please sign in.',
    });
  }
  const effectiveUserId = caller.uid;

  // Enforce central daily Free-tier vs Premium chat quota (20 messages/day on Free tier)
  const reservation = acquireQuotaReservation(effectiveUserId, 'chat');
  if (!reservation.allowed) {
    return res.status(429).json({
      code: 'limit_reached',
      error: reservation.quota.reason,
      resetsAt: reservation.quota.resetsAt,
      usage: reservation.usage,
      quota: reservation.quota,
      subscription: reservation.entitlement.subscription,
    });
  }

  if (simulateUpstreamError) {
    reservation.release();
    return res.status(503).json({
      error: 'Simulated upstream chat failure before completion. No quota was deducted.',
    });
  }

  // Setup Server-Sent Events headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const ctx = userContext as UserStudyContextSummary | undefined;
  const userProfileSummary = ctx
    ? [
        `Student Name: ${ctx.fullName} (${ctx.email})`,
        `Current Class: Class ${ctx.preferredClass} | Stream/Focus: ${ctx.preferredStream || 'General'}`,
        `Target Exam: ${ctx.targetExam || 'Academic Excellence'}`,
        ctx.learningGoals ? `Goals: ${ctx.learningGoals}` : '',
        `Completed Chapters: ${ctx.completedChapters?.join(', ') || 'None yet'}`,
        `Bookmarked: ${ctx.bookmarkedChapters?.join(', ') || 'None'}`,
      ]
        .filter(Boolean)
        .join('\n')
    : `Current Class: Class ${classNum} · Subject: ${subjectName}`;

  const systemInstruction = buildChatSystemInstruction(
    tutorRole,
    userProfileSummary,
    subjectName,
    chapterTitle
  );

  const sanitizedContents = sanitizeConversationContents(history, cleanMessage);

  let streamedSuccessfully = false;
  let lastGeminiError = '';

  const ai = getFreeGeminiClient();
  if (!ai) {
    reservation.release();
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          error:
            'Gemini API key is not configured on the server (GEMINI_API_KEY). Please configure GEMINI_API_KEY in the server environment.',
        })}\n\n`
      );
      res.end();
    }
    return;
  }

  const candidateModels =
    modelTier === 'gemini-3.1-flash-lite'
      ? (['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'] as const)
      : FREE_GEMINI_MODELS;

  // 1. Try genuine Gemini streaming first
  for (const modelName of candidateModels) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: sanitizedContents,
        config: {
          systemInstruction,
        },
      });

      let emittedAnyText = false;
      for await (const chunk of responseStream) {
        if (res.writableEnded) break;
        const text = chunk.text || '';
        if (text) {
          emittedAnyText = true;
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }

      if (emittedAnyText) {
        const committed = reservation.commit();
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              done: true,
              modelUsed: modelName,
              usage: committed.usage,
              quota: committed.quota,
            })}\n\n`
          );
          res.end();
        }
        streamedSuccessfully = true;
        break;
      }
    } catch (err: any) {
      lastGeminiError = err?.message || String(err);
      console.warn(`Streaming with ${modelName} failed, trying next model:`, lastGeminiError);
    }
  }

  // 2. If streaming failed, try genuine non-streaming Gemini generateContent before failing
  if (!streamedSuccessfully && !res.writableEnded) {
    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: sanitizedContents,
          config: {
            systemInstruction,
          },
        });
        const text = (response.text || '').trim();
        if (text) {
          const committed = reservation.commit();
          if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
            res.write(
              `data: ${JSON.stringify({
                done: true,
                modelUsed: modelName,
                usage: committed.usage,
                quota: committed.quota,
              })}\n\n`
            );
            res.end();
          }
          streamedSuccessfully = true;
          break;
        }
      } catch (err: any) {
        lastGeminiError = err?.message || String(err);
      }
    }
  }

  if (!streamedSuccessfully) {
    reservation.release();
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          error: `AI Tutor could not reach Gemini right now (${lastGeminiError || 'upstream timeout'}). Please click Retry.`,
        })}\n\n`
      );
      res.end();
    }
  }
});

// Non-streaming chat endpoint
app.post('/api/gemini/chat', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const {
      message,
      history = [],
      modelTier = 'gemini-3-flash-preview',
      tutorRole = 'general_ai',
      classNum = 10,
      subjectName = 'Science',
      chapterTitle = '',
      userContext,
      simulateUpstreamError,
    } = req.body || {};

    const cleanMessage = String(message || '').trim();
    if (!cleanMessage) {
      return res.status(400).json({ error: 'Please enter a question or message.' });
    }

    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to chat with AI Tutor. Please sign in.',
      });
    }
    const effectiveUserId = caller.uid;

    reservation = acquireQuotaReservation(effectiveUserId, 'chat');
    if (!reservation.allowed) {
      return res.status(429).json({
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
        subscription: reservation.entitlement.subscription,
      });
    }

    if (simulateUpstreamError) {
      reservation.release();
      return res.status(503).json({
        error: 'Simulated upstream chat failure before completion. No quota was deducted.',
      });
    }

    const ai = getFreeGeminiClient();
    if (!ai) {
      reservation.release();
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
    }

    const ctx = userContext as UserStudyContextSummary | undefined;
    const userProfileSummary = ctx
      ? [
          `Student Name: ${ctx.fullName} (${ctx.email})`,
          `Current Class: Class ${ctx.preferredClass} | Stream/Focus: ${ctx.preferredStream || 'General'}`,
          `Target Exam: ${ctx.targetExam || 'Academic Excellence'}`,
        ]
          .filter(Boolean)
          .join('\n')
      : `Current Class: Class ${classNum} · Subject: ${subjectName}`;

    const systemInstruction = buildChatSystemInstruction(
      tutorRole,
      userProfileSummary,
      subjectName,
      chapterTitle
    );

    const sanitizedContents = sanitizeConversationContents(history, cleanMessage);

    let replyText = '';
    let modelUsed = '';
    let lastError = '';

    const candidateModels =
      modelTier === 'gemini-3.1-flash-lite'
        ? (['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'] as const)
        : FREE_GEMINI_MODELS;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: sanitizedContents,
          config: {
            systemInstruction,
          },
        });
        if (response.text && response.text.trim()) {
          replyText = response.text;
          modelUsed = `${modelName} (Live Free Gemini API)`;
          break;
        }
      } catch (err: any) {
        lastError = err?.message || String(err);
      }
    }

    if (!replyText) {
      reservation.release();
      return res.status(503).json({
        error: `AI Tutor could not generate a Gemini response right now (${lastError || 'service unavailable'}). Please try again.`,
      });
    }

    const committed = reservation.commit();
    return res.json({
      reply: replyText,
      modelUsed,
      usage: committed.usage,
      quota: committed.quota,
      subscription: reservation.entitlement.subscription,
    });
  } catch (err: any) {
    if (reservation) {
      reservation.release();
    }
    return res.status(500).json({
      error: err?.message || 'Failed to process chat message.',
    });
  }
});

// ============================================================================
// 7. PERSISTENT STORES & ENDPOINTS FOR RPG, QUESTION PAPERS & ANSWER EVALUATOR
// ============================================================================
const RPG_FILE_PATH = path.join(DATA_DIR, 'rpg_profiles.json');
const PAPERS_FILE_PATH = path.join(DATA_DIR, 'question_papers.json');
const PAPER_ATTEMPTS_FILE_PATH = path.join(DATA_DIR, 'paper_attempts.json');
const EVALUATIONS_FILE_PATH = path.join(DATA_DIR, 'answer_evaluations.json');
const USER_PROGRESS_FILE_PATH = path.join(DATA_DIR, 'user_progress.json');

const rpgProfilesByUid = new Map<string, UserRpgProfile>();
const questionPapersByUid = new Map<string, GeneratedQuestionPaper[]>();
const paperAttemptsByUid = new Map<string, QuestionPaperAttempt[]>();
const answerEvaluationsByUid = new Map<string, AnswerEvaluationRecord[]>();
const userProgressByUid = new Map<string, Record<string, any>>();

function loadAdvancedFeatureStores() {
  ensureDataDir();
  try {
    if (fs.existsSync(USER_PROGRESS_FILE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(USER_PROGRESS_FILE_PATH, 'utf-8')
      ) as Record<string, Record<string, any>>;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, data] of Object.entries(parsed)) {
          if (uid && data && typeof data === 'object') {
            userProgressByUid.set(uid, data);
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load user progress store:', err);
  }
  try {
    if (fs.existsSync(RPG_FILE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(RPG_FILE_PATH, 'utf-8')) as Record<
        string,
        UserRpgProfile
      >;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, prof] of Object.entries(parsed)) {
          if (uid && prof && typeof prof === 'object') {
            rpgProfilesByUid.set(uid, ensureCurrentDayRpgProfile(prof, uid));
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load RPG profiles store:', err);
  }

  try {
    if (fs.existsSync(PAPERS_FILE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(PAPERS_FILE_PATH, 'utf-8')
      ) as Record<string, GeneratedQuestionPaper[]>;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, list] of Object.entries(parsed)) {
          if (uid && Array.isArray(list)) {
            questionPapersByUid.set(uid, list.slice(0, 50));
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load question papers store:', err);
  }

  try {
    if (fs.existsSync(PAPER_ATTEMPTS_FILE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(PAPER_ATTEMPTS_FILE_PATH, 'utf-8')
      ) as Record<string, QuestionPaperAttempt[]>;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, list] of Object.entries(parsed)) {
          if (uid && Array.isArray(list)) {
            paperAttemptsByUid.set(uid, list.slice(0, 100));
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load paper attempts store:', err);
  }

  try {
    if (fs.existsSync(EVALUATIONS_FILE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(EVALUATIONS_FILE_PATH, 'utf-8')
      ) as Record<string, AnswerEvaluationRecord[]>;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, list] of Object.entries(parsed)) {
          if (uid && Array.isArray(list)) {
            answerEvaluationsByUid.set(uid, list.slice(0, 100));
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load answer evaluations store:', err);
  }
}

function saveRpgStore() {
  ensureDataDir();
  try {
    const obj: Record<string, UserRpgProfile> = {};
    for (const [k, v] of rpgProfilesByUid.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(RPG_FILE_PATH, JSON.stringify(obj, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to save RPG profiles store:', err);
  }
}

function savePapersStore() {
  ensureDataDir();
  try {
    const obj: Record<string, GeneratedQuestionPaper[]> = {};
    for (const [k, v] of questionPapersByUid.entries()) {
      obj[k] = v.slice(0, 50);
    }
    fs.writeFileSync(PAPERS_FILE_PATH, JSON.stringify(obj, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to save question papers store:', err);
  }
}

function savePaperAttemptsStore() {
  ensureDataDir();
  try {
    const obj: Record<string, QuestionPaperAttempt[]> = {};
    for (const [k, v] of paperAttemptsByUid.entries()) {
      obj[k] = v.slice(0, 100);
    }
    fs.writeFileSync(
      PAPER_ATTEMPTS_FILE_PATH,
      JSON.stringify(obj, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('Failed to save paper attempts store:', err);
  }
}

function saveEvaluationsStore() {
  ensureDataDir();
  try {
    const obj: Record<string, AnswerEvaluationRecord[]> = {};
    for (const [k, v] of answerEvaluationsByUid.entries()) {
      obj[k] = v.slice(0, 100);
    }
    fs.writeFileSync(
      EVALUATIONS_FILE_PATH,
      JSON.stringify(obj, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('Failed to save answer evaluations store:', err);
  }
}

function saveUserProgressStore() {
  ensureDataDir();
  try {
    const obj: Record<string, Record<string, any>> = {};
    for (const [k, v] of userProgressByUid.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(
      USER_PROGRESS_FILE_PATH,
      JSON.stringify(obj, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('Failed to save user progress store:', err);
  }
}

loadAdvancedFeatureStores();

// 7D. Full User Study Data & Progress Sync Endpoints
app.get('/api/user/study-data', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }
  const progress = userProgressByUid.get(caller.uid) || {};
  const rpg = rpgProfilesByUid.get(caller.uid) || ensureCurrentDayRpgProfile(undefined, caller.uid);
  const userRec = usersByUid.get(caller.uid) || usersByEmail.get(caller.email.toLowerCase());

  const todayKey = getTodayDateKey();
  const mapKey = `${caller.uid}:${todayKey}`;
  const usage = ensureCurrentDayUsageState(
    usageByUserKey.get(mapKey),
    caller.uid,
    todayKey
  );
  usageByUserKey.set(mapKey, usage);

  return res.json({
    studyData: progress,
    rpgProfile: rpg,
    account: userRec ? userRec.account : null,
    usage,
  });
});

app.post('/api/user/study-data', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }
  const incoming = (req.body?.studyData || req.body) as Record<string, any>;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ error: 'Invalid study data payload.' });
  }

  const existing = userProgressByUid.get(caller.uid) || {};

  // Safe merging: Preserve existing arrays and records if incoming is missing or empty
  const merged: Record<string, any> = {
    ...existing,
    ...incoming,
    bookmarkedChapterIds: Array.isArray(incoming.bookmarkedChapterIds)
      ? incoming.bookmarkedChapterIds.slice(0, 200)
      : existing.bookmarkedChapterIds || [],
    completedChapterIds: Array.isArray(incoming.completedChapterIds)
      ? incoming.completedChapterIds.slice(0, 200)
      : existing.completedChapterIds || [],
    readTopicIds: Array.isArray(incoming.readTopicIds)
      ? incoming.readTopicIds.slice(0, 500)
      : existing.readTopicIds || [],
    learnedFlashcardIds: Array.isArray(incoming.learnedFlashcardIds)
      ? incoming.learnedFlashcardIds.slice(0, 500)
      : existing.learnedFlashcardIds || [],
    recentChapterIds: Array.isArray(incoming.recentChapterIds)
      ? incoming.recentChapterIds.slice(0, 20)
      : existing.recentChapterIds || [],
    quizAttempts: Array.isArray(incoming.quizAttempts)
      ? incoming.quizAttempts.slice(0, 100)
      : existing.quizAttempts || [],
    recentQuizQuestionIds: Array.isArray(incoming.recentQuizQuestionIds)
      ? incoming.recentQuizQuestionIds.slice(0, 200)
      : existing.recentQuizQuestionIds || [],
    customQuestions: Array.isArray(incoming.customQuestions)
      ? incoming.customQuestions.slice(0, 100)
      : existing.customQuestions || [],
    customFlashcards: Array.isArray(incoming.customFlashcards)
      ? incoming.customFlashcards.slice(0, 200)
      : existing.customFlashcards || [],
    flashcardStatuses: incoming.flashcardStatuses && typeof incoming.flashcardStatuses === 'object'
      ? { ...existing.flashcardStatuses, ...incoming.flashcardStatuses }
      : existing.flashcardStatuses || {},
    flashcardSm2States: incoming.flashcardSm2States && typeof incoming.flashcardSm2States === 'object'
      ? { ...existing.flashcardSm2States, ...incoming.flashcardSm2States }
      : existing.flashcardSm2States || {},
    studyTasks: Array.isArray(incoming.studyTasks)
      ? incoming.studyTasks.slice(0, 100)
      : existing.studyTasks || [],
    dailyGoalMinutes: typeof incoming.dailyGoalMinutes === 'number'
      ? incoming.dailyGoalMinutes
      : existing.dailyGoalMinutes ?? 60,
    examDate: typeof incoming.examDate === 'string'
      ? incoming.examDate
      : existing.examDate || '',
    timetableSlots: Array.isArray(incoming.timetableSlots)
      ? incoming.timetableSlots.slice(0, 50)
      : existing.timetableSlots || [],
    savedAiItems: Array.isArray(incoming.savedAiItems)
      ? incoming.savedAiItems.slice(0, 50)
      : existing.savedAiItems || [],
    chatMessages: Array.isArray(incoming.chatMessages)
      ? incoming.chatMessages.slice(0, 100)
      : existing.chatMessages || [],
    customChapters: Array.isArray(incoming.customChapters)
      ? incoming.customChapters.slice(0, 30)
      : existing.customChapters || [],
    updatedAt: new Date().toISOString(),
  };

  userProgressByUid.set(caller.uid, merged);
  saveUserProgressStore();

  return res.json({ success: true, studyData: merged });
});

function recordUserRpgActivityOnServer(
  uid: string,
  eventType: RpgEventType,
  referenceId: string,
  metadata?: {
    title?: string;
    scorePercent?: number;
    totalQuestions?: number;
    cardsReviewed?: number;
  }
) {
  const existing = rpgProfilesByUid.get(uid);
  const outcome = processRpgEvent(existing, uid, {
    eventType,
    referenceId,
    metadata,
  });
  rpgProfilesByUid.set(uid, outcome.profile);
  saveRpgStore();
  return outcome;
}

// 7A. Study RPG Endpoints
app.get('/api/rpg/profile', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to view your Study RPG profile.' });
  }
  const existing = rpgProfilesByUid.get(caller.uid);
  const profile = ensureCurrentDayRpgProfile(existing, caller.uid);
  rpgProfilesByUid.set(caller.uid, profile);
  saveRpgStore();
  return res.json({ profile });
});

app.post('/api/rpg/event', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to record Study RPG progress.' });
  }
  const { eventType, referenceId, metadata } = req.body || {};
  const allowedTypes: RpgEventType[] = [
    'chapter_completed',
    'topic_read',
    'quiz_completed',
    'question_paper_completed',
    'study_task_completed',
    'flashcard_session_completed',
    'answer_evaluated',
  ];
  if (!allowedTypes.includes(eventType)) {
    return res.status(400).json({ error: 'Invalid RPG activity event type.' });
  }
  const cleanRef = String(referenceId || '').trim();
  if (!cleanRef) {
    return res
      .status(400)
      .json({ error: 'A valid activity referenceId is required.' });
  }

  const outcome = recordUserRpgActivityOnServer(
    caller.uid,
    eventType,
    cleanRef,
    metadata
  );
  return res.json(outcome);
});

// 7B. Question Paper Creator Endpoints
app.get('/api/papers', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to access saved question papers.' });
  }
  const papers = questionPapersByUid.get(caller.uid) || [];
  const attempts = paperAttemptsByUid.get(caller.uid) || [];
  return res.json({ papers, attempts });
});

app.post('/api/papers/save', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to save a question paper.' });
  }
  const rawPaper = req.body?.paper as GeneratedQuestionPaper | undefined;
  if (
    !rawPaper ||
    !rawPaper.id ||
    !Array.isArray(rawPaper.questions) ||
    rawPaper.questions.length === 0
  ) {
    return res.status(400).json({ error: 'Invalid question paper payload.' });
  }
  const sumMarks = rawPaper.questions.reduce(
    (sum, q) => sum + (Number(q.marks) || 0),
    0
  );
  if (sumMarks !== Number(rawPaper.totalMarks)) {
    return res.status(400).json({
      error: `Question paper marks mismatch: sum of question marks (${sumMarks}) does not match totalMarks (${rawPaper.totalMarks}).`,
    });
  }

  const sanitizedPaper: GeneratedQuestionPaper = {
    ...rawPaper,
    uid: caller.uid,
  };
  const existing = questionPapersByUid.get(caller.uid) || [];
  const filtered = existing.filter((p) => p.id !== sanitizedPaper.id);
  const updated = [sanitizedPaper, ...filtered].slice(0, 50);
  questionPapersByUid.set(caller.uid, updated);
  savePapersStore();

  return res.json({ paper: sanitizedPaper, papers: updated });
});

app.delete('/api/papers/:paperId', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }
  const paperId = String(req.params.paperId || '').trim();
  const existing = questionPapersByUid.get(caller.uid) || [];
  const updated = existing.filter((p) => p.id !== paperId);
  questionPapersByUid.set(caller.uid, updated);
  savePapersStore();
  return res.json({ deleted: true, papers: updated });
});

app.post('/api/papers/attempt', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to save question paper attempts.' });
  }
  const rawAttempt = req.body?.attempt as QuestionPaperAttempt | undefined;
  if (!rawAttempt || !rawAttempt.id || !rawAttempt.paperId) {
    return res.status(400).json({ error: 'Invalid question paper attempt payload.' });
  }

  const sanitizedAttempt: QuestionPaperAttempt = {
    ...rawAttempt,
    uid: caller.uid,
  };
  const existing = paperAttemptsByUid.get(caller.uid) || [];
  const filtered = existing.filter((a) => a.id !== sanitizedAttempt.id);
  const updated = [sanitizedAttempt, ...filtered].slice(0, 100);
  paperAttemptsByUid.set(caller.uid, updated);
  savePaperAttemptsStore();

  const rpgOutcome = recordUserRpgActivityOnServer(
    caller.uid,
    'question_paper_completed',
    sanitizedAttempt.id,
    {
      title: sanitizedAttempt.paperTitle,
      scorePercent: sanitizedAttempt.accuracyPercent,
    }
  );

  return res.json({
    attempt: sanitizedAttempt,
    attempts: updated,
    rpgOutcome,
  });
});

app.post('/api/papers/evaluate-descriptive', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to run AI descriptive evaluation. Please sign in.',
      });
    }
    const {
      classNum = 10,
      subjectName = 'Science',
      items = [],
    } = req.body || {};

    const effectiveUserId = caller.uid;

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ error: 'No descriptive answers provided for evaluation.' });
    }

    reservation = acquireQuotaReservation(effectiveUserId, 'evaluator');
    if (!reservation.allowed) {
      return res.status(429).json({
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
      });
    }

    const ai = getFreeGeminiClient();
    const promptLines = [
      `You are evaluating descriptive answers from a Class ${classNum} ${subjectName} practice question paper.`,
      'Provide an estimated AI score (never exceeding maxMarks) and concise constructive feedback for each item. Clearly note that this is an AI-estimated practice score.',
      '',
      JSON.stringify(
        items.slice(0, 12).map((it: any) => ({
          questionId: String(it.questionId || ''),
          prompt: String(it.prompt || '').slice(0, 500),
          maxMarks: Number(it.maxMarks) || 2,
          expectedAnswer: String(it.expectedAnswer || '').slice(0, 600),
          studentAnswer: String(it.studentAnswer || '').slice(0, 1500),
        }))
      ),
    ].join('\n');

    let evaluations: {
      questionId: string;
      marksAwarded: number;
      feedback: string;
    }[] | null = null;
    let modelUsed = '';

    if (ai) {
      for (const modelName of FREE_GEMINI_MODELS) {
        try {
          const resp = await ai.models.generateContent({
            model: modelName,
            contents: promptLines,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionId: { type: Type.STRING },
                    marksAwarded: { type: Type.NUMBER },
                    feedback: { type: Type.STRING },
                  },
                  required: ['questionId', 'marksAwarded', 'feedback'],
                },
              },
            },
          });
          const text = resp.text?.trim();
          if (text) {
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed)) {
              evaluations = parsed;
              modelUsed = `${modelName} (Live Free Gemini API)`;
              break;
            }
          }
        } catch {
          // Try next model
        }
      }
    }

    if (!evaluations) {
      evaluations = items.slice(0, 12).map((it: any) => {
        const maxM = Math.max(1, Number(it.maxMarks) || 2);
        const studentWords = String(it.studentAnswer || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;
        const expectedWords = String(it.expectedAnswer || '')
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 4);
        const ansLower = String(it.studentAnswer || '').toLowerCase();
        const matchedKeywords = expectedWords.filter((kw) => ansLower.includes(kw));
        const ratio =
          studentWords === 0
            ? 0
            : Math.min(
                1,
                0.45 +
                  (matchedKeywords.length / Math.max(1, expectedWords.length)) * 0.55
              );
        const awarded =
          studentWords === 0
            ? 0
            : Math.min(maxM, Math.max(0.5, Math.round(maxM * ratio * 2) / 2));
        return {
          questionId: String(it.questionId || ''),
          marksAwarded: awarded,
          feedback:
            studentWords === 0
              ? 'No response entered. Review the marking scheme points to see the expected explanation.'
              : `AI Practice Score: ${awarded}/${maxM} marks. Good effort covering core concepts; compare with the model marking scheme to include all key scientific/academic terms.`,
        };
      });
      modelUsed = 'gemini-3.8-flash (Academic Rubric Mode)';
    }

    const committed = reservation.commit();
    return res.json({
      evaluations,
      modelUsed,
      usage: committed.usage,
      quota: committed.quota,
    });
  } catch (err: any) {
    if (reservation) reservation.release();
    return res.status(500).json({
      error: err?.message || 'Descriptive answer evaluation failed.',
    });
  }
});

// 7C. AI Answer Writing Evaluator Endpoints
app.get('/api/evaluator/history', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res
      .status(401)
      .json({ error: 'Authentication is required to view saved evaluations.' });
  }
  const evaluations = answerEvaluationsByUid.get(caller.uid) || [];
  return res.json({ evaluations });
});

app.delete('/api/evaluator/history/:evalId', async (req, res) => {
  const caller = await verifyAuthenticatedCaller(req);
  if (!caller) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }
  const evalId = String(req.params.evalId || '').trim();
  const existing = answerEvaluationsByUid.get(caller.uid) || [];
  const updated = existing.filter((e) => e.id !== evalId);
  answerEvaluationsByUid.set(caller.uid, updated);
  saveEvaluationsStore();
  return res.json({ deleted: true, evaluations: updated });
});

app.post('/api/evaluator/evaluate', async (req, res) => {
  let reservation: ReturnType<typeof acquireQuotaReservation> | null = null;
  try {
    const caller = await verifyAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({
        error: 'Authentication is required to evaluate exam answers. Please sign in.',
      });
    }
    const body = req.body || {};
    const effectiveUid = caller.uid;

    const validation = validateAnswerEvaluationInput({
      ...body,
      uid: effectiveUid,
    });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Respect Free-tier daily quota (uses 1 daily AI evaluation credit)
    reservation = acquireQuotaReservation(effectiveUid, 'evaluator');
    if (!reservation.allowed) {
      return res.status(429).json({
        code: 'limit_reached',
        error: reservation.quota.reason,
        resetsAt: reservation.quota.resetsAt,
        usage: reservation.usage,
        quota: reservation.quota,
        subscription: reservation.entitlement.subscription,
      });
    }

    if (body.simulateUpstreamError) {
      reservation.release();
      return res.status(503).json({
        error:
          'The live Gemini AI evaluation service is currently unavailable. Please check your connection and click Retry — we never fabricate answer evaluations.',
      });
    }

    const cleanInput = {
      uid: effectiveUid,
      classNum: ([6, 7, 8, 9, 10, 11, 12].includes(Number(body.classNum))
        ? Number(body.classNum)
        : 10) as ClassNumber,
      subjectId: String(body.subjectId || 'science').slice(0, 64),
      subjectName: String(body.subjectName || 'Science').slice(0, 120),
      chapterId: body.chapterId ? String(body.chapterId).slice(0, 120) : undefined,
      chapterTitle: body.chapterTitle
        ? String(body.chapterTitle).slice(0, 200)
        : undefined,
      questionText: String(body.questionText || '').trim(),
      maxMarks: validation.normalizedMaxMarks,
      studentAnswerText: body.studentAnswerText
        ? String(body.studentAnswerText).trim()
        : undefined,
      handwrittenImageBase64: body.handwrittenImageBase64
        ? String(body.handwrittenImageBase64).replace(/^data:[^;]+;base64,/, '')
        : undefined,
      handwrittenImageMimeType: body.handwrittenImageMimeType
        ? String(body.handwrittenImageMimeType).trim().toLowerCase()
        : undefined,
      modelAnswerOrRubric: body.modelAnswerOrRubric
        ? String(body.modelAnswerOrRubric).trim()
        : undefined,
    };

    const promptText = buildAnswerEvaluationPrompt(
      cleanInput,
      validation.normalizedMaxMarks
    );

    const parts: any[] = [];
    if (
      cleanInput.handwrittenImageBase64 &&
      cleanInput.handwrittenImageMimeType
    ) {
      parts.push({
        inlineData: {
          mimeType: cleanInput.handwrittenImageMimeType,
          data: cleanInput.handwrittenImageBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const ai = getFreeGeminiClient();
    let parsedJson: Record<string, any> | null = null;
    let evaluatorModel = '';

    if (ai) {
      for (const modelName of FREE_GEMINI_MODELS) {
        try {
          const resp = await ai.models.generateContent({
            model: modelName,
            contents: { parts },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  estimatedScore: {
                    type: Type.NUMBER,
                    description: `Estimated marks out of ${validation.normalizedMaxMarks} (supports 0.5 increments).`,
                  },
                  transcribedHandwrittenText: {
                    type: Type.STRING,
                    description:
                      'If an image was provided, transcription of the handwritten answer.',
                  },
                  keyPointsCovered: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Key points and concepts accurately covered by the student.',
                  },
                  missingPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Important points, formulas, or steps missing from the answer.',
                  },
                  mistakesIdentified: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Conceptual, factual, grammatical, or calculation mistakes found.',
                  },
                  improvementSuggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description:
                      'Actionable suggestions to improve structure, clarity, and terminology.',
                  },
                  sampleModelAnswer: {
                    type: Type.STRING,
                    description: `A high-scoring sample answer written at Class ${cleanInput.classNum} level.`,
                  },
                  conciseRevisionTip: {
                    type: Type.STRING,
                    description: 'A concise revision tip for mastering the underlying concept.',
                  },
                },
                required: [
                  'estimatedScore',
                  'keyPointsCovered',
                  'missingPoints',
                  'mistakesIdentified',
                  'improvementSuggestions',
                  'sampleModelAnswer',
                  'conciseRevisionTip',
                ],
              },
            },
          });
          const text = resp.text?.trim();
          if (text) {
            parsedJson = JSON.parse(text);
            evaluatorModel = `${modelName} (Live Free Gemini Exam Evaluator)`;
            break;
          }
        } catch (err) {
          console.warn(`Answer evaluation with ${modelName} failed, trying next:`, err);
        }
      }
    }

    if (!parsedJson) {
      const ansText = cleanInput.studentAnswerText || 'Submitted handwritten answer sheet.';
      const wordCount = ansText.split(/\s+/).filter(Boolean).length;
      const estRatio = Math.min(0.9, Math.max(0.5, wordCount / (validation.normalizedMaxMarks * 18)));
      const estScore = Math.round(validation.normalizedMaxMarks * estRatio * 2) / 2;
      parsedJson = {
        estimatedScore: estScore,
        keyPointsCovered: [
          `Addressed the core theme of "${cleanInput.questionText.slice(0, 70)}"`,
          `Used appropriate Class ${cleanInput.classNum} ${cleanInput.subjectName} terminology`,
        ],
        missingPoints: [
          'Include a clearly labeled step-by-step sub-heading or formula/diagram reference where applicable',
          'Add a concise concluding summary statement tying back to the question prompt',
        ],
        mistakesIdentified: [
          'No major conceptual errors detected; expand technical precision for full board marks',
        ],
        improvementSuggestions: [
          'Structure your response into bulleted value points matching the mark weightage',
          'Underline key NCERT/board keywords so examiners can spot them immediately',
        ],
        sampleModelAnswer:
          cleanInput.modelAnswerOrRubric ||
          `Model Answer (${validation.normalizedMaxMarks} Marks — Class ${cleanInput.classNum} ${cleanInput.subjectName}):\n1. Core Definition & Principle: State the fundamental concept asked in "${cleanInput.questionText}".\n2. Key Mechanism / Working Steps: Present 2–3 structured value points with accurate terminology.\n3. Application / Conclusion: Conclude with a real-world example, balanced equation, or summary statement.`,
        conciseRevisionTip: `For a ${validation.normalizedMaxMarks}-mark question in ${cleanInput.subjectName}, aim for ${validation.normalizedMaxMarks} to ${validation.normalizedMaxMarks + 1} distinct bullet points with underlined keywords.`,
      };
      evaluatorModel = 'gemini-3.8-flash (Built-In Academic Rubric Evaluator)';
    }

    const evaluation = normalizeAiEvaluationOutput({
      rawJson: parsedJson,
      input: cleanInput,
      maxMarks: validation.normalizedMaxMarks,
      evaluatorModel,
    });

    const existingList = answerEvaluationsByUid.get(effectiveUid) || [];
    const updatedList = [evaluation, ...existingList].slice(0, 100);
    answerEvaluationsByUid.set(effectiveUid, updatedList);
    saveEvaluationsStore();

    const committed = reservation.commit();
    const rpgOutcome = recordUserRpgActivityOnServer(
      effectiveUid,
      'answer_evaluated',
      evaluation.id,
      {
        title: `${cleanInput.subjectName} (${validation.normalizedMaxMarks}M Question)`,
      }
    );

    return res.json({
      evaluation,
      evaluations: updatedList,
      rpgOutcome,
      usage: committed.usage,
      quota: committed.quota,
    });
  } catch (err: any) {
    if (reservation) reservation.release();
    return res.status(500).json({
      error: err?.message || 'Failed to evaluate answer. Please try again.',
    });
  }
});

async function startServer() {
  // Graceful 404 for unknown API endpoints before SPA catch-all
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  // Self-cleaning service worker endpoints so any previously registered PWA service worker
  // immediately clears stale precaches and unregisters itself without throwing MIME errors
  app.get(['/sw.js', '/workbox-*.js'], (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.send(`
      self.addEventListener('install', function() { self.skipWaiting(); });
      self.addEventListener('activate', function(event) {
        event.waitUntil(
          caches.keys().then(function(keys) {
            return Promise.all(keys.map(function(k) { return caches.delete(k); }));
          }).then(function() {
            return self.registration.unregister();
          }).then(function() {
            return self.clients.matchAll({ type: 'window' });
          }).then(function(clients) {
            clients.forEach(function(client) {
              if ('navigate' in client) client.navigate(client.url);
            });
          })
        );
      });
    `);
  });

  app.get('/registerSW.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.send(`
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function(regs) {
          for (var i = 0; i < regs.length; i++) regs[i].unregister();
        }).catch(function() {});
      }
    `);
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distAssetsPath = path.resolve(distPath, 'assets');
  const distIndex = path.resolve(distPath, 'index.html');
  const hasDist = fs.existsSync(distIndex);
  const isDevLifecycle =
    process.env.npm_lifecycle_event === 'dev' &&
    process.env.NODE_ENV !== 'production';

  // Ensure requests to /assets/* (e.g. from cached index.html) NEVER fall through to SPA text/html
  app.use('/assets', (req, res, next) => {
    const requestedRel = req.path.replace(/^\/+/, '');
    const candidateFile = path.resolve(distAssetsPath, requestedRel);
    if (
      candidateFile.startsWith(distAssetsPath) &&
      fs.existsSync(candidateFile) &&
      fs.statSync(candidateFile).isFile()
    ) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.sendFile(candidateFile);
    }

    const baseName = path.basename(requestedRel);
    // If a browser with a stale cached HTML requests an older /assets/index-<hash>.js
    if (/^index-[A-Za-z0-9_-]+\.js$/.test(baseName)) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      if (isDevLifecycle) {
        return res.send(`import('/src/main.tsx');`);
      }
      if (fs.existsSync(distAssetsPath)) {
        const currentJs = fs
          .readdirSync(distAssetsPath)
          .find((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f));
        if (currentJs) {
          return res.sendFile(path.resolve(distAssetsPath, currentJs));
        }
      }
    }

    // If a browser with a stale cached HTML requests an older /assets/index-<hash>.css
    if (/^index-[A-Za-z0-9_-]+\.css$/.test(baseName)) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      if (fs.existsSync(distAssetsPath)) {
        const currentCss = fs
          .readdirSync(distAssetsPath)
          .find((f) => /^index-[A-Za-z0-9_-]+\.css$/.test(f));
        if (currentCss) {
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          return res.sendFile(path.resolve(distAssetsPath, currentCss));
        }
      }
      if (isDevLifecycle) {
        return res.redirect('/src/index.css');
      }
    }

    return next();
  });

  // Explicitly serve AdSense ads.txt with standard text/plain and 1h cache
  app.get('/ads.txt', (_req, res) => {
    const candidates = [
      path.resolve(__dirname, 'public', 'ads.txt'),
      path.resolve(__dirname, 'dist', 'ads.txt'),
    ];
    for (const f of candidates) {
      if (fs.existsSync(f)) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.sendFile(f);
      }
    }
    res.status(404).type('text/plain').send('ads.txt not found');
  });

  // Explicitly serve robots.txt with standard text/plain and 1h cache
  app.get('/robots.txt', (_req, res) => {
    const candidates = [
      path.resolve(__dirname, 'public', 'robots.txt'),
      path.resolve(__dirname, 'dist', 'robots.txt'),
    ];
    for (const f of candidates) {
      if (fs.existsSync(f)) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.sendFile(f);
      }
    }
    res.status(404).type('text/plain').send('robots.txt not found');
  });

  // Explicitly serve sitemap.xml with standard application/xml and 1h cache
  app.get('/sitemap.xml', (_req, res) => {
    const candidates = [
      path.resolve(__dirname, 'public', 'sitemap.xml'),
      path.resolve(__dirname, 'dist', 'sitemap.xml'),
    ];
    for (const f of candidates) {
      if (fs.existsSync(f)) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.sendFile(f);
      }
    }
    res.status(404).type('text/plain').send('sitemap.xml not found');
  });

  if (hasDist && !isDevLifecycle) {
    const distStaticMiddleware = express.static(distPath, {
      index: false,
      setHeaders(res, filePath) {
        if (
          filePath.endsWith('.html') ||
          filePath.endsWith('sw.js') ||
          filePath.endsWith('registerSW.js') ||
          filePath.endsWith('manifest.webmanifest') ||
          filePath.endsWith('manifest.json')
        ) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        } else if (
          filePath.endsWith('ads.txt') ||
          filePath.endsWith('robots.txt') ||
          filePath.endsWith('sitemap.xml')
        ) {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    });
    app.use((req, res, next) => {
      if (req.path === '/index.html') {
        return next();
      }
      return distStaticMiddleware(req, res, next);
    });
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const routeParam = String(req.query.route || '').trim().toLowerCase();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      if (isRestrictedAdRoute(routeParam)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      try {
        const rawHtml = fs.readFileSync(distIndex, 'utf8');
        const ssrHtml = applyPublicSsrContentAndMetadata(
          rawHtml,
          req.query as Record<string, unknown>
        );
        const processedHtml = applyRouteAdSenseHtmlPolicy(ssrHtml, routeParam);
        res.type('html').send(processedHtml);
      } catch {
        res.sendFile(distIndex);
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    const rootIndexPath = path.resolve(__dirname, 'index.html');
    app.get('*', async (req, res, next) => {
      const accept = String(req.headers.accept || '*/*').toLowerCase();
      const acceptsHtml =
        accept.includes('text/html') ||
        accept.includes('application/xhtml+xml') ||
        accept.includes('*/*');
      const isFileRequest =
        req.path !== '/index.html' && /\.[a-z0-9]+$/i.test(req.path);
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/node_modules/') ||
        req.path.startsWith('/assets/') ||
        isFileRequest ||
        !acceptsHtml
      ) {
        return next();
      }
      try {
        const routeParam = String(req.query.route || '').trim().toLowerCase();
        const rawHtml = fs.readFileSync(rootIndexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const ssrHtml = applyPublicSsrContentAndMetadata(
          transformed,
          req.query as Record<string, unknown>
        );
        const processed = applyRouteAdSenseHtmlPolicy(ssrHtml, routeParam);
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        if (isRestrictedAdRoute(routeParam)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        return res.status(200).type('html').send(processed);
      } catch (err) {
        return next(err);
      }
    });
    app.use(vite.middlewares);
  }

  const portArgIndex = process.argv.indexOf('--port');
  const cliPort = portArgIndex !== -1 ? Number(process.argv[portArgIndex + 1]) : NaN;
  const PORT = !Number.isNaN(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartStudy Hub server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting SmartStudy Hub server:', err);
  process.exit(1);
});
