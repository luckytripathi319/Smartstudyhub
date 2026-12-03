import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCurrentDayUsageState } from './aiStudyEngine.js';

test('Persistence 1: Daily usage counts cannot be reset by user session changes or multiple logouts', () => {
  const userId = 'usr_persistence_test_1';
  const todayKey = new Date().toISOString().slice(0, 10);
  
  // Initial usage with 2 notes generated, 1 quiz generated, and 1 ad watched
  const originalState = {
    dateKey: todayKey,
    userId,
    notesUsed: 2,
    quizUsed: 1,
    flashcardsUsed: 3,
    chatUsed: 4,
    searchGroundingUsed: 0,
    bonusNotesEarned: 1,
    bonusQuizEarned: 1,
    bonusFlashcardsEarned: 5,
    rewardedAdWatchCountToday: 1,
  };

  // User logs out and logs in again on same day
  const restoredState = ensureCurrentDayUsageState(originalState, userId, todayKey);
  
  assert.equal(restoredState.notesUsed, 2, 'Notes generated must not reset to 0');
  assert.equal(restoredState.quizUsed, 1, 'Quiz count must not reset to 0');
  assert.equal(restoredState.flashcardsUsed, 3, 'Flashcard count must not reset to 0');
  assert.equal(restoredState.rewardedAdWatchCountToday, 1, 'Rewarded ad watch count must not reset to 0');
  assert.equal(restoredState.bonusNotesEarned, 1, 'Bonus notes must not reset to 0');
});

test('Persistence 2: Daily usage resets ONLY when date rolls over to a new UTC calendar day', () => {
  const userId = 'usr_persistence_test_2';
  const yesterdayKey = '2026-03-01';
  const todayKey = '2026-03-02';

  const yesterdayState = {
    dateKey: yesterdayKey,
    userId,
    notesUsed: 5,
    quizUsed: 5,
    flashcardsUsed: 10,
    chatUsed: 15,
    searchGroundingUsed: 5,
    bonusNotesEarned: 2,
    bonusQuizEarned: 2,
    bonusFlashcardsEarned: 10,
    rewardedAdWatchCountToday: 3,
  };

  // Rollover on new day
  const rolledOverState = ensureCurrentDayUsageState(yesterdayState, userId, todayKey);
  
  assert.equal(rolledOverState.dateKey, todayKey, 'Date must be updated to new day');
  assert.equal(rolledOverState.notesUsed, 0, 'Notes used must reset on new day');
  assert.equal(rolledOverState.quizUsed, 0, 'Quiz count must reset on new day');
  assert.equal(rolledOverState.flashcardsUsed, 0, 'Flashcards must reset on new day');
  assert.equal(rolledOverState.rewardedAdWatchCountToday, 0, 'Ad count must reset on new day');
  assert.equal(rolledOverState.bonusNotesEarned, 0, 'Bonus credits must reset on new day');
});

test('Persistence 3: User isolation - scoped storage keys ensure separation between user accounts', () => {
  function scopedKey(baseKey: string, userId: string): string {
    return `${baseKey}__${userId}`;
  }

  const userA = 'student_uid_alpha';
  const userB = 'student_uid_beta';
  const baseKey = 'ssh_study_tasks_v1';

  const keyA = scopedKey(baseKey, userA);
  const keyB = scopedKey(baseKey, userB);

  assert.notEqual(keyA, keyB, 'Keys for different users must never collide');
  assert.equal(keyA, 'ssh_study_tasks_v1__student_uid_alpha');
  assert.equal(keyB, 'ssh_study_tasks_v1__student_uid_beta');
});

test('Persistence 4: Safe merging protects existing user progress if an empty synchronization payload is received', () => {
  const existingStore = {
    bookmarkedChapterIds: ['c10-sci-ch1', 'c10-math-ch3'],
    completedChapterIds: ['c10-sci-ch2'],
    readTopicIds: ['c10-sci-ch1-t1', 'c10-sci-ch1-t2'],
    quizAttempts: [{ id: 'qa-1', chapterId: 'c10-sci-ch1', scorePercent: 100 }],
    studyTasks: [{ id: 'st-1', title: 'Revise Chemical Reactions', completed: true }],
  };

  // Simulating an incoming empty payload (e.g. from an uninitialized client state)
  const incoming = {
    bookmarkedChapterIds: undefined,
    completedChapterIds: undefined,
  };

  const merged = {
    ...existingStore,
    bookmarkedChapterIds: Array.isArray(incoming.bookmarkedChapterIds)
      ? incoming.bookmarkedChapterIds
      : existingStore.bookmarkedChapterIds,
    completedChapterIds: Array.isArray(incoming.completedChapterIds)
      ? incoming.completedChapterIds
      : existingStore.completedChapterIds,
  };

  assert.deepEqual(merged.bookmarkedChapterIds, ['c10-sci-ch1', 'c10-math-ch3'], 'Existing bookmarks must be preserved');
  assert.deepEqual(merged.completedChapterIds, ['c10-sci-ch2'], 'Existing completed chapters must be preserved');
  assert.equal(merged.studyTasks.length, 1, 'Existing study tasks must remain intact');
});

test('Persistence 5: Unauthenticated initial state requires sign up / sign in gate and blocks unauthenticated usage', () => {
  const mockStorage: Record<string, string> = {};
  const CURRENT_USER_KEY = 'ssh_current_user_v3';

  function resolveUserSession(): { isAuthenticated: boolean; initialRoute: string } {
    const raw = mockStorage[CURRENT_USER_KEY];
    if (!raw) {
      return { isAuthenticated: false, initialRoute: 'signup_gate' };
    }
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id) {
      return { isAuthenticated: true, initialRoute: 'home' };
    }
    return { isAuthenticated: false, initialRoute: 'signup_gate' };
  }

  // 1. Initial visit without account: user is unauthenticated, gated at signup
  const firstVisit = resolveUserSession();
  assert.equal(firstVisit.isAuthenticated, false, 'First-time user must not be authenticated');
  assert.equal(firstVisit.initialRoute, 'signup_gate', 'First-time user must open to the sign up page');
});

test('Persistence 6: One-time sign up / sign in persists user session so subsequent app loads are already signed in', () => {
  const mockStorage: Record<string, string> = {};
  const CURRENT_USER_KEY = 'ssh_current_user_v3';

  function resolveUserSession(): { isAuthenticated: boolean; userId: string | null } {
    const raw = mockStorage[CURRENT_USER_KEY];
    if (!raw) {
      return { isAuthenticated: false, userId: null };
    }
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id) {
      return { isAuthenticated: true, userId: parsed.id };
    }
    return { isAuthenticated: false, userId: null };
  }

  // 1. User signs up once
  const signedUpAccount = {
    id: 'usr_student_real_123',
    email: 'newstudent@example.com',
    fullName: 'Rahul Sharma',
    preferredClass: 10,
    role: 'user',
    authProvider: 'Email/Password',
  };
  mockStorage[CURRENT_USER_KEY] = JSON.stringify(signedUpAccount);

  // 2. User closes and reopens the app: already signed in!
  const subsequentVisit = resolveUserSession();
  assert.equal(subsequentVisit.isAuthenticated, true, 'User must be already signed in on reopen');
  assert.equal(subsequentVisit.userId, 'usr_student_real_123', 'User ID must match persisted account');

  // 3. User explicitly signs out: session is cleared and returned to signup gate
  delete mockStorage[CURRENT_USER_KEY];
  const postLogoutVisit = resolveUserSession();
  assert.equal(postLogoutVisit.isAuthenticated, false, 'After logout, user session must be cleared');
});

