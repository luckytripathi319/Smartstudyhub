import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  evaluateDailyQuota,
  createFreshDailyUsageState,
  recordAiGenerationUsage,
  applyRewardedAdBonus,
  ensureCurrentDayUsageState,
  getTodayDateKey,
} from './aiStudyEngine';

test('backend daily usage limits are correctly configured for free tier', () => {
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.notesLimitPerDay, 5);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.quizLimitPerDay, 5);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.flashcardsLimitPerDay, 5);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.chatLimitPerDay, 20);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.searchGroundingLimitPerDay, 10);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.paperLimitPerDay, 5);
  assert.equal(DEFAULT_DAILY_USAGE_LIMITS.evaluatorLimitPerDay, 5);
});

test('planned premium daily usage limits provide high capacity', () => {
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.notesLimitPerDay, 50);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.quizLimitPerDay, 50);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.flashcardsLimitPerDay, 50);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.chatLimitPerDay, 250);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.searchGroundingLimitPerDay, 100);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.paperLimitPerDay, 50);
  assert.equal(PLANNED_PREMIUM_DAILY_USAGE_LIMITS.evaluatorLimitPerDay, 50);
});

test('quota evaluation correctly distinguishes free and premium limits', () => {
  const today = getTodayDateKey();
  let freeState = createFreshDailyUsageState('user-free', today);
  // Consume 5 notes
  for (let i = 0; i < 5; i++) {
    freeState = recordAiGenerationUsage(freeState, 'notes');
  }
  const freeCheck = evaluateDailyQuota(freeState, DEFAULT_DAILY_USAGE_LIMITS, 'notes');
  assert.equal(freeCheck.allowed, false);
  assert.equal(freeCheck.notesRemaining, 0);

  // Premium user with same usage has 45 remaining
  const premCheck = evaluateDailyQuota(freeState, PLANNED_PREMIUM_DAILY_USAGE_LIMITS, 'notes');
  assert.equal(premCheck.allowed, true);
  assert.equal(premCheck.notesRemaining, 45);
});

test('rewarded ad bonus allows max 3 watches per day and grants bonus usage credits', () => {
  const today = getTodayDateKey();
  let state = createFreshDailyUsageState('user-ad', today);
  assert.equal(state.rewardedAdWatchCountToday, 0);

  // Watch 1
  state = applyRewardedAdBonus(state, 'notes');
  assert.equal(state.rewardedAdWatchCountToday, 1);
  assert.equal(state.bonusNotesEarned, DEFAULT_DAILY_USAGE_LIMITS.rewardBonusNotes);

  // Watch 2
  state = applyRewardedAdBonus(state, 'quiz');
  assert.equal(state.rewardedAdWatchCountToday, 2);
  assert.equal(state.bonusQuizEarned, DEFAULT_DAILY_USAGE_LIMITS.rewardBonusQuiz);

  // Watch 3
  state = applyRewardedAdBonus(state, 'flashcards');
  assert.equal(state.rewardedAdWatchCountToday, 3);
  assert.equal(state.bonusFlashcardsEarned, DEFAULT_DAILY_USAGE_LIMITS.rewardBonusFlashcards);
});

test('ensureCurrentDayUsageState resets state on date boundary rollover', () => {
  const yesterday = '2026-10-23';
  const today = '2026-10-24';
  let oldState = createFreshDailyUsageState('user-rollover', yesterday);
  oldState.notesUsed = 5;
  oldState.rewardedAdWatchCountToday = 3;

  const rolledOver = ensureCurrentDayUsageState(oldState, 'user-rollover', today);
  assert.equal(rolledOver.dateKey, today);
  assert.equal(rolledOver.notesUsed, 0);
  assert.equal(rolledOver.rewardedAdWatchCountToday, 0);
  assert.equal(rolledOver.bonusNotesEarned, 0);
});

test('paper and evaluator feature quotas are enforced and tracked accurately', () => {
  const today = getTodayDateKey();
  let state = createFreshDailyUsageState('user-features', today);

  // Consume 5 papers
  for (let i = 0; i < 5; i++) {
    state = recordAiGenerationUsage(state, 'paper');
  }
  const paperCheck = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'paper');
  assert.equal(paperCheck.allowed, false);
  assert.equal(paperCheck.paperRemaining, 0);

  // Evaluator still has 5 remaining
  const evalCheck = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'evaluator');
  assert.equal(evalCheck.allowed, true);
  assert.equal(evalCheck.evaluatorRemaining, 5);

  // Consume 5 evaluators
  for (let i = 0; i < 5; i++) {
    state = recordAiGenerationUsage(state, 'evaluator');
  }
  const evalCheckExhausted = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'evaluator');
  assert.equal(evalCheckExhausted.allowed, false);
  assert.equal(evalCheckExhausted.evaluatorRemaining, 0);

  // Premium tier grants 50 papers and 50 evaluators
  const premPaper = evaluateDailyQuota(state, PLANNED_PREMIUM_DAILY_USAGE_LIMITS, 'paper');
  assert.equal(premPaper.allowed, true);
  assert.equal(premPaper.paperRemaining, 45);

  const premEval = evaluateDailyQuota(state, PLANNED_PREMIUM_DAILY_USAGE_LIMITS, 'evaluator');
  assert.equal(premEval.allowed, true);
  assert.equal(premEval.evaluatorRemaining, 45);
});

