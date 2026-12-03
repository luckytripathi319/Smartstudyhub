import {
  FlashcardConfidenceLevel,
  FlashcardItem,
  FlashcardSm2State,
} from '../types/study';

const MIN_EASE_FACTOR = 1.3;
const MAX_EASE_FACTOR = 3.2;
const DEFAULT_EASE_FACTOR = 2.5;

export function createInitialSm2State(cardId: string, nowIso?: string): FlashcardSm2State {
  const ts = nowIso || new Date(0).toISOString();
  return {
    cardId,
    repetitions: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    intervalDays: 0,
    nextReviewAt: ts,
    lastReviewedAt: ts,
    lastConfidence: 0,
    status: 'unseen',
  };
}

/**
 * SuperMemo SM-2 Spaced Repetition Algorithm
 * Schedules next review interval based on user confidence rating:
 * - 0: Again / Forgot (Reset repetitions, review in 10 mins)
 * - 2: Hard (Reset repetitions, 1 day interval, needs revision)
 * - 3: Good (Standard SM-2 interval progression)
 * - 4: Easy (Accelerated SM-2 interval progression)
 * - 5: Perfect / Mastered (High-confidence SM-2 progression)
 */
export function calculateSm2Review(
  prevState: FlashcardSm2State | undefined,
  cardId: string,
  confidence: FlashcardConfidenceLevel,
  nowDate: Date = new Date()
): FlashcardSm2State {
  const current = prevState || createInitialSm2State(cardId, nowDate.toISOString());
  const q = confidence === 0 ? 1 : confidence;

  // Standard SM-2 Ease Factor update: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const deltaEf = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  const nextEaseFactor = Number(
    Math.min(MAX_EASE_FACTOR, Math.max(MIN_EASE_FACTOR, current.easeFactor + deltaEf)).toFixed(2)
  );

  let repetitions = current.repetitions;
  let intervalDays = 0;
  let nextReviewMs = nowDate.getTime();
  let status: FlashcardSm2State['status'] = 'learned';

  if (confidence === 0) {
    // Blackout / Again -> review again in 10 minutes (0 days)
    repetitions = 0;
    intervalDays = 0;
    nextReviewMs = nowDate.getTime() + 10 * 60 * 1000;
    status = 'needs_revision';
  } else if (confidence === 2) {
    // Hard -> review in 1 day, mark as needs_revision
    repetitions = 0;
    intervalDays = 1;
    nextReviewMs = nowDate.getTime() + 1 * 24 * 60 * 60 * 1000;
    status = 'needs_revision';
  } else {
    repetitions = current.repetitions + 1;
    if (repetitions === 1) {
      intervalDays = confidence === 5 ? 4 : confidence === 4 ? 2 : 1;
    } else if (repetitions === 2) {
      intervalDays = confidence === 5 ? 7 : confidence === 4 ? 5 : 3;
    } else {
      const base = Math.max(1, current.intervalDays);
      const boost = confidence === 5 ? 1.3 : confidence === 4 ? 1.15 : 1.0;
      intervalDays = Math.max(base + 1, Math.round(base * nextEaseFactor * boost));
    }
    nextReviewMs = nowDate.getTime() + intervalDays * 24 * 60 * 60 * 1000;
    status = 'learned';
  }

  return {
    cardId,
    repetitions,
    easeFactor: nextEaseFactor,
    intervalDays,
    nextReviewAt: new Date(nextReviewMs).toISOString(),
    lastReviewedAt: nowDate.toISOString(),
    lastConfidence: confidence,
    status,
  };
}

export function isCardDueForReview(
  state: FlashcardSm2State | undefined,
  nowDate: Date = new Date()
): boolean {
  if (!state || state.status === 'unseen') return true;
  if (state.status === 'needs_revision' && state.intervalDays === 0) return true;
  const dueTime = new Date(state.nextReviewAt).getTime();
  if (Number.isNaN(dueTime)) return true;
  return dueTime <= nowDate.getTime();
}

export function getSm2IntervalPreviewLabel(
  prevState: FlashcardSm2State | undefined,
  cardId: string,
  confidence: FlashcardConfidenceLevel
): string {
  const simulated = calculateSm2Review(prevState, cardId, confidence, new Date(0));
  if (confidence === 0) return '10m';
  if (simulated.intervalDays === 1) return '1d';
  return `${simulated.intervalDays}d`;
}

export function formatNextReviewBadge(
  state: FlashcardSm2State | undefined,
  nowDate: Date = new Date()
): string {
  if (!state || state.status === 'unseen') {
    return 'New Card (Due Now)';
  }
  const dueMs = new Date(state.nextReviewAt).getTime();
  const diffMs = dueMs - nowDate.getTime();
  if (diffMs <= 0) {
    return 'Due Now for Review';
  }
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (diffHours < 24) {
    return `Due in ${diffHours}h`;
  }
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return `Due in ${diffDays}d (EF ${state.easeFactor.toFixed(2)})`;
}

/**
 * Sorts flashcards for SM-2 active recall:
 * 1. Overdue & 'needs_revision' cards first (lowest confidence / earliest nextReviewAt)
 * 2. Unseen new cards next
 * 3. Future scheduled cards ordered by soonest nextReviewAt
 */
export function sortCardsBySm2Priority(
  cards: FlashcardItem[],
  sm2Map: Record<string, FlashcardSm2State>,
  nowDate: Date = new Date()
): FlashcardItem[] {
  const nowMs = nowDate.getTime();

  return [...cards].sort((a, b) => {
    const stateA = sm2Map[a.id];
    const stateB = sm2Map[b.id];

    const priorityScore = (st: FlashcardSm2State | undefined): number => {
      if (!st || st.status === 'unseen') return 2; // New cards second
      const dueMs = new Date(st.nextReviewAt).getTime();
      if (st.status === 'needs_revision' || dueMs <= nowMs) return 1; // Due / needs revision first
      return 3; // Scheduled in future last
    };

    const pA = priorityScore(stateA);
    const pB = priorityScore(stateB);
    if (pA !== pB) return pA - pB;

    if (stateA && stateB) {
      if (stateA.lastConfidence !== stateB.lastConfidence) {
        return stateA.lastConfidence - stateB.lastConfidence;
      }
      const dueA = new Date(stateA.nextReviewAt).getTime();
      const dueB = new Date(stateB.nextReviewAt).getTime();
      if (dueA !== dueB) return dueA - dueB;
    }

    return a.id.localeCompare(b.id);
  });
}
