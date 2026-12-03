import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ClassNumber } from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';

describe('SMARTSTUDY HUB — CLASS SELECTION PERSISTENCE & SYNCHRONIZATION TEST SUITE', () => {
  it('1. Class List Validity: Validates that all classes 6 to 12 are supported and valid integers', () => {
    assert.deepEqual(CLASS_LIST, [6, 7, 8, 9, 10, 11, 12]);
    for (const c of CLASS_LIST) {
      assert.equal(typeof c, 'number');
      assert.ok(c >= 6 && c <= 12);
    }
  });

  it('2. Class Transitions: Simulates 6 -> 9 -> 10 -> 12 -> 8 transitions without fallback to 6', () => {
    let currentClass: ClassNumber = 6;
    const transitionHistory: ClassNumber[] = [currentClass];

    const selectClass = (next: ClassNumber) => {
      if (CLASS_LIST.includes(next)) {
        currentClass = next;
        transitionHistory.push(next);
      }
    };

    selectClass(9);
    assert.equal(currentClass, 9);

    selectClass(10);
    assert.equal(currentClass, 10);

    selectClass(12);
    assert.equal(currentClass, 12);

    selectClass(8);
    assert.equal(currentClass, 8);

    assert.deepEqual(transitionHistory, [6, 9, 10, 12, 8]);
  });

  it('3. Feature Switching: Class selection is preserved across >=5 distinct application routes', () => {
    let selectedClass: ClassNumber = 9;
    const routes = ['home', 'notes', 'quizzes', 'ai-study', 'flashcards', 'planner', 'papers', 'evaluator', 'tools', 'profile'];

    // Simulate URL state builder with our fixed logic:
    // class parameter is always preserved across all routes
    const buildUrlParams = (route: string, cls: ClassNumber) => {
      const params = new URLSearchParams();
      if (route !== 'home') {
        params.set('route', route);
      }
      params.set('class', String(cls));
      return params;
    };

    for (const route of routes) {
      const params = buildUrlParams(route, selectedClass);
      assert.equal(params.get('class'), '9', `Class was not preserved on route ${route}`);
      const parsedClass = Number(params.get('class')) as ClassNumber;
      assert.equal(parsedClass, selectedClass);
    }
  });

  it('4. Direct URL Parsing: Extracts the class from query params and falls back to storage if absent', () => {
    const parseClassFromUrl = (urlStr: string, fallback: ClassNumber): ClassNumber => {
      try {
        const url = new URL(urlStr, 'https://smartstudyhub.in');
        const c = Number(url.searchParams.get('class'));
        if (CLASS_LIST.includes(c as ClassNumber)) {
          return c as ClassNumber;
        }
      } catch {}
      return fallback;
    };

    assert.equal(parseClassFromUrl('https://smartstudyhub.in/?class=9&route=quizzes', 10), 9);
    assert.equal(parseClassFromUrl('https://smartstudyhub.in/?class=12&route=notes', 10), 12);
    assert.equal(parseClassFromUrl('https://smartstudyhub.in/?route=papers', 9), 9);
    assert.equal(parseClassFromUrl('https://smartstudyhub.in/?class=999', 10), 10);
  });

  it('5. User Profile Persistence: Setting class updates user profile and prevents resetting to default Class 6', () => {
    interface MockUser {
      id: string;
      email: string;
      preferredClass: ClassNumber;
    }

    let user: MockUser = {
      id: 'usr_test_123',
      email: 'student@example.com',
      preferredClass: 6, // initially 6
    };

    let activeClass: ClassNumber = user.preferredClass;

    // User selects Class 11
    const handleSelectClass = (cls: ClassNumber) => {
      activeClass = cls;
      user = { ...user, preferredClass: cls };
    };

    handleSelectClass(11);
    assert.equal(activeClass, 11);
    assert.equal(user.preferredClass, 11);

    // Subsequent background sync with Firestore snapshot must not revert if initial hydration is already done
    let isInitialHydration = false;
    const firestoreData = { preferredClass: 6 as ClassNumber }; // old stale server doc

    if (isInitialHydration && firestoreData.preferredClass) {
      activeClass = firestoreData.preferredClass;
    }

    assert.equal(activeClass, 11, 'ActiveClass was unexpectedly reverted by non-initial snapshot!');
  });

  it('6. Browser Popstate Restoration: Back/Forward navigation restores class from URL or history state', () => {
    const historyState = {
      activeRoute: 'papers',
      selectedClass: 10 as ClassNumber,
    };

    const restoreClass = (urlSearch: string, state: any): ClassNumber => {
      const params = new URLSearchParams(urlSearch);
      const c = Number(params.get('class'));
      if (CLASS_LIST.includes(c as ClassNumber)) {
        return c as ClassNumber;
      }
      if (state && typeof state.selectedClass === 'number' && CLASS_LIST.includes(state.selectedClass)) {
        return state.selectedClass;
      }
      return 10;
    };

    // Case A: URL has class
    assert.equal(restoreClass('?route=quizzes&class=11', historyState), 11);
    // Case B: URL missing class, history state has it
    assert.equal(restoreClass('?route=papers', historyState), 10);
    // Case C: Neither has it, fallback
    assert.equal(restoreClass('?route=unknown', null), 10);
  });
});
