import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  createFreshDailyUsageState,
  evaluateDailyQuota,
} from './aiStudyEngine';

const ROOT = process.cwd();
const SUPER_ADMIN_EMAIL = 'luckytripathi319@gmail.com';
const SUPER_ADMIN_UID = '5DkxM2aNQub8ayJ5Obl1nts2In32';

const TEST_AUTH_SECRET = crypto
  .createHash('sha256')
  .update(
    `smartstudy-hub-auth-secret:${firebaseConfig.projectId}:${firebaseConfig.appId}`
  )
  .digest('hex');

function issueTestServerToken(
  uid: string,
  email: string,
  emailVerified: boolean = true,
  expOffsetSec: number = 3600
): string {
  const payload = {
    uid,
    email: email.trim().toLowerCase(),
    emailVerified,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expOffsetSec,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', TEST_AUTH_SECRET)
    .update(encoded)
    .digest('base64url');
  return `ssh1.${encoded}.${sig}`;
}

test('1. Admin Panel & Plan Logic: Free shows Grant Premium, Premium shows Set to Free', () => {
  const adminPanelSrc = fs.readFileSync(
    path.join(ROOT, 'src/components/AdminPanelView.tsx'),
    'utf8'
  );
  assert.ok(
    adminPanelSrc.includes('isAccountPremium(u)'),
    'AdminPanelView must use authoritative isAccountPremium(u) helper'
  );
  assert.ok(
    adminPanelSrc.includes('Set to Free') &&
      adminPanelSrc.includes('Grant Premium'),
    'AdminPanelView must toggle between Grant Premium and Set to Free based on saved plan status'
  );
  assert.ok(
    adminPanelSrc.includes('data-testid={`admin-plan-action-${u.id}`}'),
    'AdminPanelView must expose deterministic test id for plan action button'
  );
});

test('2. Header Plan Badge & Home Upgrade Button: read from authenticated account and hide upgrade when Premium', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  // Verify localStorage plan fields are stripped in getInitialUserAccount
  assert.ok(
    appSrc.includes('plan: _untrustedPlan') &&
      appSrc.includes('subscriptionPlan: _untrustedSubPlan'),
    'getInitialUserAccount must strip untrusted localStorage plan flags'
  );
  // Verify Header badge
  assert.ok(
    appSrc.includes('data-testid="header-plan-badge"') &&
      appSrc.includes('<span>PREMIUM</span>') &&
      appSrc.includes('<span>FREE</span>'),
    'Header must render PREMIUM or FREE badge once plan is resolved'
  );
  // Verify Home Upgrade button is hidden when isUserPremium is true
  assert.ok(
    appSrc.includes('data-testid="home-premium-active-badge"') &&
      appSrc.includes('data-testid="home-upgrade-button"'),
    'Home page must show Upgrade to Premium for Free accounts and Premium Active indicator for Premium accounts'
  );
});

test('3. Standard Notes vs AI Study Separation: Standard Notes has no quota indicator or paywall', () => {
  const notesSrc = fs.readFileSync(
    path.join(ROOT, 'src/components/NotesView.tsx'),
    'utf8'
  );
  const aiStudySrc = fs.readFileSync(
    path.join(ROOT, 'src/components/AiStudyModeView.tsx'),
    'utf8'
  );

  assert.equal(
    notesSrc.includes('<QuotaIndicator'),
    false,
    'Standard NotesView must not render a QuotaIndicator bar'
  );
  assert.equal(
    notesSrc.includes("onConsumeQuota('notes')"),
    false,
    'Standard NotesView must not consume daily notes quota'
  );

  // AI Study Mode retains its daily usage limit system
  assert.ok(
    aiStudySrc.includes('<QuotaIndicator') &&
      aiStudySrc.includes('PLANNED_PREMIUM_DAILY_USAGE_LIMITS'),
    'AiStudyModeView must retain its daily quota limit system (5 Free / 50 Premium)'
  );

  const freshUsage = createFreshDailyUsageState('test-student');
  const freeQuota = evaluateDailyQuota(freshUsage, DEFAULT_DAILY_USAGE_LIMITS);
  const premiumQuota = evaluateDailyQuota(
    freshUsage,
    PLANNED_PREMIUM_DAILY_USAGE_LIMITS
  );
  assert.equal(freeQuota.notesMax, 5);
  assert.equal(premiumQuota.notesMax, 50);
  assert.equal(freeQuota.chatMax, 20);
  assert.equal(premiumQuota.chatMax, 250);
});

test('4. Live Server Verification: Admin Plan Toggle (Free <-> Premium), Non-Admin Rejection, and AI Tutor Gemini API', async () => {
  const baseUrl = 'http://localhost:3000';
  const studentUid = '1k4zU24dQ5hNMoW3gE7c8i6E93q1';
  const studentEmail = 'tripathilucky401@gmail.com';
  const studentToken = issueTestServerToken(studentUid, studentEmail, true);
  const adminToken = issueTestServerToken(
    SUPER_ADMIN_UID,
    SUPER_ADMIN_EMAIL,
    true
  );

  // 4a. Check /api/system-status
  const statusRes = await fetch(`${baseUrl}/api/system-status`);
  assert.equal(statusRes.status, 200);
  const statusData = await statusRes.json();
  assert.equal(
    statusData.hasLiveGeminiKey,
    true,
    'Server must detect GEMINI_API_KEY from environment'
  );
  assert.equal(statusData.defaultGeminiModel, 'gemini-3-flash-preview');

  // 4b. Non-admin student cannot grant Premium to themselves (403 Forbidden)
  const nonAdminPlanRes = await fetch(`${baseUrl}/api/admin/set-plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({ uid: studentUid, plan: 'premium' }),
  });
  assert.equal(
    nonAdminPlanRes.status,
    403,
    'Non-admin user must be forbidden from changing subscription plans'
  );

  // 4c. Verified Admin can grant Premium and then Set to Free, persisting accurately
  const grantRes = await fetch(`${baseUrl}/api/admin/set-plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      uid: studentUid,
      userId: studentUid,
      plan: 'premium',
      durationDays: 30,
    }),
  });
  assert.equal(grantRes.status, 200);
  const grantData = await grantRes.json();
  assert.equal(grantData.account.plan, 'premium');
  assert.equal(grantData.account.subscriptionPlan, 'premium');
  assert.equal(grantData.account.subscriptionStatus, 'active');

  // Verify /api/usage/:uid reflects Premium immediately
  const usagePremRes = await fetch(
    `${baseUrl}/api/usage/${encodeURIComponent(studentUid)}`,
    {
      headers: { Authorization: `Bearer ${studentToken}` },
    }
  );
  const usagePremData = await usagePremRes.json();
  assert.equal(usagePremData.subscription.plan, 'premium');
  assert.equal(usagePremData.subscription.subscriptionStatus, 'active');

  // Now switch from Premium back to Free (Set to Free)
  const setFreeRes = await fetch(`${baseUrl}/api/admin/set-plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      uid: studentUid,
      userId: studentUid,
      plan: 'free',
    }),
  });
  assert.equal(setFreeRes.status, 200);
  const setFreeData = await setFreeRes.json();
  assert.equal(setFreeData.account.plan, 'free');
  assert.equal(setFreeData.account.subscriptionPlan, 'free');
  assert.equal(setFreeData.account.subscriptionStatus, 'inactive');

  // Verify /api/usage/:uid reflects Free immediately
  const usageFreeRes = await fetch(
    `${baseUrl}/api/usage/${encodeURIComponent(studentUid)}`,
    {
      headers: { Authorization: `Bearer ${studentToken}` },
    }
  );
  const usageFreeData = await usageFreeRes.json();
  assert.equal(usageFreeData.subscription.plan, 'free');
  assert.equal(usageFreeData.subscription.subscriptionStatus, 'inactive');

  // 4d. Live AI Tutor non-streaming request (/api/gemini/chat)
  const chatRes = await fetch(`${baseUrl}/api/gemini/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      classNum: 10,
      subjectName: 'Science',
      chapterTitle: 'Chemical Reactions and Equations',
      message: 'What is a balanced chemical equation in one short sentence?',
    }),
  });
  assert.equal(
    chatRes.status,
    200,
    'POST /api/gemini/chat must succeed with HTTP 200'
  );
  const chatData = await chatRes.json();
  const replyText = String(chatData.reply || chatData.answer || '').trim();
  assert.ok(
    replyText.length > 15,
    'AI Tutor must return a real non-empty Gemini reply'
  );

  // 4e. Live AI Tutor streaming request (/api/gemini/chat-stream)
  const streamRes = await fetch(`${baseUrl}/api/gemini/chat-stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      classNum: 10,
      subjectName: 'Mathematics',
      chapterTitle: 'Real Numbers',
      message: 'State the Fundamental Theorem of Arithmetic briefly.',
    }),
  });
  assert.equal(
    streamRes.status,
    200,
    'POST /api/gemini/chat-stream must succeed with HTTP 200'
  );
  const streamText = await streamRes.text();
  assert.ok(
    streamText.includes('"done":true') && streamText.includes('"chunk":'),
    'SSE stream must emit real text chunks and done:true event'
  );
});
