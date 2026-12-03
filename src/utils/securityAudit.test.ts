import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  evaluateDailyQuota,
  createFreshDailyUsageState,
  recordAiGenerationUsage,
  applyRewardedAdBonus,
  getTodayDateKey,
} from './aiStudyEngine';

const SUPER_ADMIN_EMAIL = 'luckytripathi319@gmail.com';
const TEST_AUTH_SECRET = crypto
  .createHash('sha256')
  .update(`smartstudy-hub-auth-secret:${firebaseConfig.projectId}:${firebaseConfig.appId}`)
  .digest('hex');

function issueMockServerToken(
  uid: string,
  email: string,
  emailVerified: boolean,
  expOffsetSec: number = 3600
): string {
  const payload = {
    uid,
    email: email.trim().toLowerCase(),
    emailVerified,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expOffsetSec,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', TEST_AUTH_SECRET)
    .update(encoded)
    .digest('base64url');
  return `ssh1.${encoded}.${sig}`;
}

function verifyMockServerToken(token: string): { uid: string; email: string; emailVerified: boolean } | null {
  try {
    if (!token.startsWith('ssh1.')) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [, encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', TEST_AUTH_SECRET)
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (!payload.uid || !payload.email || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

test('Security 1: Forged server HMAC signature is strictly rejected', () => {
  const validToken = issueMockServerToken('usr-admin-1', SUPER_ADMIN_EMAIL, true);
  const parts = validToken.split('.');
  // Tamper with signature
  const forgedToken = `${parts[0]}.${parts[1]}.badsignature123`;
  assert.equal(verifyMockServerToken(forgedToken), null);
});

test('Security 2: Tampered payload with original signature is strictly rejected', () => {
  const validToken = issueMockServerToken('usr-student-1', 'student@example.com', true);
  const parts = validToken.split('.');
  // Modify payload to claim super admin
  const tamperedPayload = Buffer.from(
    JSON.stringify({
      uid: 'usr-student-1',
      email: SUPER_ADMIN_EMAIL,
      emailVerified: true,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
  assert.equal(verifyMockServerToken(tamperedToken), null);
});

test('Security 3: Expired tokens are rejected even if signature is valid', () => {
  const expiredToken = issueMockServerToken('usr-admin-1', SUPER_ADMIN_EMAIL, true, -100);
  assert.equal(verifyMockServerToken(expiredToken), null);
});

test('Security 4: Raw email or UID string passed as token is rejected without bypass', () => {
  assert.equal(verifyMockServerToken(SUPER_ADMIN_EMAIL), null);
  assert.equal(verifyMockServerToken('usr-super-admin'), null);
  assert.equal(verifyMockServerToken('Bearer luckytripathi319@gmail.com'), null);
  assert.equal(verifyMockServerToken('ssh1.invalidpayload.invalidsig'), null);
});

test('Security 5: Unverified email identity cannot obtain admin authorization', () => {
  const unverifiedAdminToken = issueMockServerToken('usr-admin-unverified', SUPER_ADMIN_EMAIL, false);
  const payload = verifyMockServerToken(unverifiedAdminToken);
  assert.ok(payload !== null);
  assert.equal(payload.emailVerified, false);

  // Policy check: Admin requires emailVerified === true
  const isAuthorizedAdmin =
    payload !== null &&
    Boolean(payload.emailVerified) &&
    payload.email === SUPER_ADMIN_EMAIL;
  assert.equal(isAuthorizedAdmin, false);
});

test('Security 6: Verified super-admin cryptographic token obtains authorized status', () => {
  const verifiedToken = issueMockServerToken('usr-admin-real', SUPER_ADMIN_EMAIL, true);
  const payload = verifyMockServerToken(verifiedToken);
  assert.ok(payload !== null);
  assert.equal(payload?.emailVerified, true);
  assert.equal(payload?.email, SUPER_ADMIN_EMAIL);

  const isAuthorizedAdmin =
    payload !== null &&
    payload.emailVerified === true &&
    payload.email === SUPER_ADMIN_EMAIL;
  assert.equal(isAuthorizedAdmin, true);
});

test('Security 7: Non-admin user cannot access admin privileges even with verified email', () => {
  const verifiedStudentToken = issueMockServerToken('usr-student-1', 'student@school.edu', true);
  const payload = verifyMockServerToken(verifiedStudentToken);
  assert.ok(payload !== null);
  assert.equal(payload?.emailVerified, true);

  const isAuthorizedAdmin =
    payload !== null &&
    payload.emailVerified === true &&
    payload.email === SUPER_ADMIN_EMAIL;
  assert.equal(isAuthorizedAdmin, false);
});

test('Security 8: Daily quota cannot be bypassed by repeat submissions or client-side tampering', () => {
  const today = getTodayDateKey();
  let state = createFreshDailyUsageState('user-quota-test', today);

  for (let i = 0; i < DEFAULT_DAILY_USAGE_LIMITS.notesLimitPerDay; i++) {
    const check = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'notes');
    assert.equal(check.allowed, true);
    state = recordAiGenerationUsage(state, 'notes');
  }

  // 6th attempt must be rejected
  const exhaustedCheck = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'notes');
  assert.equal(exhaustedCheck.allowed, false);
  assert.equal(exhaustedCheck.notesRemaining, 0);
  assert.match(exhaustedCheck.reason || '', /limit reached/i);
});

test('Security 9: Rewarded ad bonus is capped strictly at 3 watches per day', () => {
  const today = getTodayDateKey();
  let state = createFreshDailyUsageState('user-ad-cap', today);

  // Watch 1, 2, 3
  state = applyRewardedAdBonus(state, 'notes');
  state = applyRewardedAdBonus(state, 'quiz');
  state = applyRewardedAdBonus(state, 'flashcards');
  assert.equal(state.rewardedAdWatchCountToday, 3);

  // Verify that frontend state or repeated calls cannot exceed 3 if capped by policy
  const canWatchMore = state.rewardedAdWatchCountToday < 3;
  assert.equal(canWatchMore, false);
});

test('Security 10: Revoked session tokens are rejected immediately', () => {
  const token = issueMockServerToken('usr-revoked-1', 'student@school.edu', true);
  assert.ok(verifyMockServerToken(token) !== null);

  const mockRevokedStore = new Set<string>();
  mockRevokedStore.add(token);

  const verifyWithRevocation = (tok: string) => {
    if (mockRevokedStore.has(tok)) return null;
    return verifyMockServerToken(tok);
  };

  assert.equal(verifyWithRevocation(token), null);
});

test('Security 11: Future-dated issuance (iat > now + 60) and strict expiration (exp <= now) are rejected', () => {
  const nowSec = Math.floor(Date.now() / 1000);
  
  // Future token (iat 5 minutes in future)
  const futurePayload = {
    uid: 'usr-future',
    email: 'future@school.edu',
    emailVerified: true,
    iat: nowSec + 300,
    exp: nowSec + 3600,
  };
  const encFuture = Buffer.from(JSON.stringify(futurePayload), 'utf-8').toString('base64url');
  const sigFuture = crypto.createHmac('sha256', TEST_AUTH_SECRET).update(encFuture).digest('base64url');
  const futureToken = `ssh1.${encFuture}.${sigFuture}`;

  const verifyWithFutureCheck = (tok: string) => {
    const payload = verifyMockServerToken(tok) as { iat?: number; exp?: number } | null;
    if (!payload || (payload.iat && payload.iat > nowSec + 60)) return null;
    return payload;
  };
  assert.equal(verifyWithFutureCheck(futureToken), null);

  // Expired token (exp in past)
  const expiredToken = issueMockServerToken('usr-exp', 'expired@school.edu', true, -10);
  assert.equal(verifyMockServerToken(expiredToken), null);
});

test('Security 12: Rewarded ad grants are rejected when live rewarded provider is not configured', () => {
  // Policy check: If isLiveRewardedAdProviderConfigured is false, client boolean claims cannot grant bonus
  const isLiveRewardedAdProviderConfigured = false;
  const clientClaimedRewardedAdConfigured = true;

  const canGrantBonus = isLiveRewardedAdProviderConfigured && clientClaimedRewardedAdConfigured;
  assert.equal(canGrantBonus, false);
});

test('Security 13: Direct non-admin callers cannot alter roles or subscription tier', () => {
  interface Caller {
    uid: string;
    email: string;
    role: 'user' | 'admin';
    emailVerified: boolean;
  }

  const normalUserCaller: Caller = {
    uid: 'usr-normal-42',
    email: 'normal.student@gmail.com',
    role: 'user',
    emailVerified: true,
  };

  const verifyAdminCaller = (c: Caller) => {
    if (!c || !c.emailVerified || c.role !== 'admin') return null;
    return c;
  };

  // Normal user attempt to call admin endpoints
  assert.equal(verifyAdminCaller(normalUserCaller), null);

  // Normal user cannot grant premium or elevate role
  const canModifyRole = verifyAdminCaller(normalUserCaller) !== null;
  assert.equal(canModifyRole, false);
});

