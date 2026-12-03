import type {
  RpgBadgeItem,
  RpgEventType,
  RpgMissionItem,
  UserRpgProfile,
  UserRpgStats,
} from '../types/study.ts';

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getPreviousUtcDateKey(dateKey: string): string {
  const ms = Date.parse(`${dateKey}T00:00:00.000Z`);
  if (Number.isNaN(ms)) return dateKey;
  return new Date(ms - 86_400_000).toISOString().slice(0, 10);
}

export function getRankTitleForLevel(level: number): string {
  if (level >= 15) return 'Grandmaster Scholar';
  if (level >= 11) return 'Board Exam Strategist';
  if (level >= 8) return 'Syllabus Knight';
  if (level >= 5) return 'Concept Apprentice';
  if (level >= 3) return 'Chapter Explorer';
  return 'Novice Scholar';
}

export function calculateLevelFromTotalXp(totalXp: number): {
  level: number;
  rankTitle: string;
  currentLevelXp: number;
  nextLevelXpRequired: number;
} {
  const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let remaining = safeXp;
  let required = 100;

  while (remaining >= required && level < 100) {
    remaining -= required;
    level += 1;
    required = 100 + (level - 1) * 50;
  }

  return {
    level,
    rankTitle: getRankTitleForLevel(level),
    currentLevelXp: remaining,
    nextLevelXpRequired: required,
  };
}

export function createDailyMissionsForDate(dateKey: string): RpgMissionItem[] {
  return [
    {
      id: `daily_chapter_or_topic:${dateKey}`,
      title: 'Concept Reader: Read 2 Topics or Finish 1 Chapter',
      description:
        'Mark at least 2 topic sections as read or complete 1 chapter in Notes.',
      targetCount: 2,
      currentCount: 0,
      xpReward: 35,
      completed: false,
      actionRoute: 'notes',
    },
    {
      id: `daily_quiz_questions:${dateKey}`,
      title: 'Active Recall: Complete 1 Practice Quiz',
      description:
        'Complete a chapter quiz with at least 3 questions to test your understanding.',
      targetCount: 1,
      currentCount: 0,
      xpReward: 40,
      completed: false,
      actionRoute: 'quizzes',
    },
    {
      id: `daily_revision_or_paper:${dateKey}`,
      title: 'Exam Practice: Paper, Answer Evaluation, or Flashcards',
      description:
        'Attempt a custom question paper, evaluate a written answer, or review 5+ flashcards.',
      targetCount: 1,
      currentCount: 0,
      xpReward: 45,
      completed: false,
      actionRoute: 'papers',
    },
    {
      id: `daily_study_goal:${dateKey}`,
      title: 'Consistent Planner: Complete 1 Study Task',
      description:
        'Finish a scheduled study task from your Study Planner.',
      targetCount: 1,
      currentCount: 0,
      xpReward: 30,
      completed: false,
      actionRoute: 'planner',
    },
  ];
}

export function buildBadgesForStats(
  stats: UserRpgStats,
  longestStreakDays: number,
  existingBadges: RpgBadgeItem[] = [],
  nowIso: string = new Date().toISOString()
): { badges: RpgBadgeItem[]; newlyUnlocked: RpgBadgeItem[] } {
  const existingMap = new Map(existingBadges.map((b) => [b.id, b]));
  const definitions: Omit<
    RpgBadgeItem,
    'unlocked' | 'unlockedAt' | 'progressCurrent'
  >[] = [
    {
      id: 'badge_first_chapter',
      title: 'First Chapter Mastered',
      description: 'Complete your first NCERT/CBSE chapter.',
      iconName: 'BookOpen',
      category: 'Mastery',
      progressTarget: 1,
    },
    {
      id: 'badge_five_chapters',
      title: 'Syllabus Builder',
      description: 'Complete 5 chapters across your subjects.',
      iconName: 'Layers',
      category: 'Mastery',
      progressTarget: 5,
    },
    {
      id: 'badge_first_quiz',
      title: 'Quiz Challenger',
      description: 'Complete your first chapter practice quiz.',
      iconName: 'HelpCircle',
      category: 'Quiz',
      progressTarget: 1,
    },
    {
      id: 'badge_quiz_sharpshooter',
      title: 'Accuracy Sharpshooter',
      description: 'Score 80% or higher on 3 practice quizzes.',
      iconName: 'Target',
      category: 'Quiz',
      progressTarget: 3,
    },
    {
      id: 'badge_exam_architect',
      title: 'Exam Paper Finisher',
      description: 'Complete and submit a custom Question Paper attempt.',
      iconName: 'FileCheck',
      category: 'Exam',
      progressTarget: 1,
    },
    {
      id: 'badge_answer_scholar',
      title: 'Descriptive Writer',
      description: 'Evaluate 2 exam answers using the AI Answer Evaluator.',
      iconName: 'PenTool',
      category: 'Exam',
      progressTarget: 2,
    },
    {
      id: 'badge_streak_3',
      title: '3-Day Study Streak',
      description: 'Study consistently for 3 consecutive days.',
      iconName: 'Flame',
      category: 'Streak',
      progressTarget: 3,
    },
    {
      id: 'badge_streak_7',
      title: '7-Day Discipline Shield',
      description: 'Maintain a 7-day study streak.',
      iconName: 'Award',
      category: 'Consistency',
      progressTarget: 7,
    },
  ];

  const getProgressForBadge = (id: string): number => {
    switch (id) {
      case 'badge_first_chapter':
      case 'badge_five_chapters':
        return stats.chaptersCompleted;
      case 'badge_first_quiz':
        return stats.quizzesCompleted;
      case 'badge_quiz_sharpshooter':
        return stats.highAccuracyQuizzes;
      case 'badge_exam_architect':
        return stats.questionPapersCompleted;
      case 'badge_answer_scholar':
        return stats.answersEvaluated;
      case 'badge_streak_3':
      case 'badge_streak_7':
        return longestStreakDays;
      default:
        return 0;
    }
  };

  const newlyUnlocked: RpgBadgeItem[] = [];
  const badges: RpgBadgeItem[] = definitions.map((def) => {
    const prev = existingMap.get(def.id);
    const currentVal = Math.min(def.progressTarget, getProgressForBadge(def.id));
    const isNowUnlocked = Boolean(prev?.unlocked) || currentVal >= def.progressTarget;
    const item: RpgBadgeItem = {
      ...def,
      progressCurrent: currentVal,
      unlocked: isNowUnlocked,
      unlockedAt: prev?.unlockedAt || (isNowUnlocked ? nowIso : undefined),
    };
    if (isNowUnlocked && !prev?.unlocked) {
      newlyUnlocked.push(item);
    }
    return item;
  });

  return { badges, newlyUnlocked };
}

export function createInitialRpgProfile(
  uid: string,
  now: Date = new Date()
): UserRpgProfile {
  const dateKey = getUtcDateKey(now);
  const nowIso = now.toISOString();
  const initialStats: UserRpgStats = {
    chaptersCompleted: 0,
    topicsRead: 0,
    quizzesCompleted: 0,
    totalQuizQuestionsAnswered: 0,
    highAccuracyQuizzes: 0,
    questionPapersCompleted: 0,
    studyTasksCompleted: 0,
    flashcardsReviewed: 0,
    answersEvaluated: 0,
  };
  const { badges } = buildBadgesForStats(initialStats, 0, [], nowIso);
  return {
    uid,
    totalXp: 0,
    level: 1,
    rankTitle: getRankTitleForLevel(1),
    currentLevelXp: 0,
    nextLevelXpRequired: 100,
    currentStreakDays: 0,
    longestStreakDays: 0,
    lastActiveDateKey: null,
    activeDateKeys: [],
    dailyMissionsDateKey: dateKey,
    dailyMissions: createDailyMissionsForDate(dateKey),
    badges,
    xpHistory: [],
    awardedEventKeys: [],
    stats: initialStats,
    updatedAt: nowIso,
  };
}

export function ensureCurrentDayRpgProfile(
  profile: Partial<UserRpgProfile> | null | undefined,
  uid: string,
  now: Date = new Date()
): UserRpgProfile {
  const dateKey = getUtcDateKey(now);
  const base = createInitialRpgProfile(uid, now);
  if (!profile || typeof profile !== 'object') {
    return base;
  }

  const stats: UserRpgStats = {
    chaptersCompleted: Math.max(0, Number(profile.stats?.chaptersCompleted) || 0),
    topicsRead: Math.max(0, Number(profile.stats?.topicsRead) || 0),
    quizzesCompleted: Math.max(0, Number(profile.stats?.quizzesCompleted) || 0),
    totalQuizQuestionsAnswered: Math.max(
      0,
      Number(profile.stats?.totalQuizQuestionsAnswered) || 0
    ),
    highAccuracyQuizzes: Math.max(
      0,
      Number(profile.stats?.highAccuracyQuizzes) || 0
    ),
    questionPapersCompleted: Math.max(
      0,
      Number(profile.stats?.questionPapersCompleted) || 0
    ),
    studyTasksCompleted: Math.max(
      0,
      Number(profile.stats?.studyTasksCompleted) || 0
    ),
    flashcardsReviewed: Math.max(
      0,
      Number(profile.stats?.flashcardsReviewed) || 0
    ),
    answersEvaluated: Math.max(0, Number(profile.stats?.answersEvaluated) || 0),
  };

  const totalXp = Math.max(0, Math.floor(Number(profile.totalXp) || 0));
  const levelInfo = calculateLevelFromTotalXp(totalXp);

  // Check if daily missions need to reset for the new UTC day
  const isSameDay = profile.dailyMissionsDateKey === dateKey;
  const dailyMissions =
    isSameDay &&
    Array.isArray(profile.dailyMissions) &&
    profile.dailyMissions.length === 4
      ? profile.dailyMissions
      : createDailyMissionsForDate(dateKey);

  // Check if streak is still active or reset if a full day was missed
  let currentStreakDays = Math.max(0, Number(profile.currentStreakDays) || 0);
  const lastActive = profile.lastActiveDateKey || null;
  if (lastActive && lastActive !== dateKey) {
    const yesterday = getPreviousUtcDateKey(dateKey);
    if (lastActive !== yesterday) {
      currentStreakDays = 0;
    }
  }
  const longestStreakDays = Math.max(
    currentStreakDays,
    Number(profile.longestStreakDays) || 0
  );

  const { badges } = buildBadgesForStats(
    stats,
    longestStreakDays,
    Array.isArray(profile.badges) ? profile.badges : [],
    now.toISOString()
  );

  return {
    uid,
    totalXp,
    level: levelInfo.level,
    rankTitle: levelInfo.rankTitle,
    currentLevelXp: levelInfo.currentLevelXp,
    nextLevelXpRequired: levelInfo.nextLevelXpRequired,
    currentStreakDays,
    longestStreakDays,
    lastActiveDateKey: lastActive,
    activeDateKeys: Array.isArray(profile.activeDateKeys)
      ? profile.activeDateKeys.slice(0, 60)
      : [],
    dailyMissionsDateKey: dateKey,
    dailyMissions,
    badges,
    xpHistory: Array.isArray(profile.xpHistory)
      ? profile.xpHistory.slice(0, 80)
      : [],
    awardedEventKeys: Array.isArray(profile.awardedEventKeys)
      ? profile.awardedEventKeys.slice(0, 500)
      : [],
    stats,
    updatedAt: profile.updatedAt || now.toISOString(),
  };
}

export interface RpgEventInput {
  eventType: RpgEventType;
  referenceId: string;
  metadata?: {
    title?: string;
    scorePercent?: number;
    totalQuestions?: number;
    cardsReviewed?: number;
  };
}

export interface RpgEventOutcome {
  profile: UserRpgProfile;
  xpAwarded: number;
  missionBonusXp: number;
  alreadyAwarded: boolean;
  leveledUp: boolean;
  newlyUnlockedBadges: RpgBadgeItem[];
  newlyCompletedMissions: RpgMissionItem[];
  reason?: string;
}

export function processRpgEvent(
  existingProfile: Partial<UserRpgProfile> | null | undefined,
  uid: string,
  input: RpgEventInput,
  now: Date = new Date()
): RpgEventOutcome {
  const profile = ensureCurrentDayRpgProfile(existingProfile, uid, now);
  const cleanRef = String(input.referenceId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_:-]/g, '_')
    .slice(0, 120);

  if (!cleanRef) {
    return {
      profile,
      xpAwarded: 0,
      missionBonusXp: 0,
      alreadyAwarded: false,
      leveledUp: false,
      newlyUnlockedBadges: [],
      newlyCompletedMissions: [],
      reason: 'Missing referenceId for RPG activity.',
    };
  }

  const canonicalKey = `${input.eventType}:${cleanRef}`;
  if (profile.awardedEventKeys.includes(canonicalKey)) {
    return {
      profile,
      xpAwarded: 0,
      missionBonusXp: 0,
      alreadyAwarded: true,
      leveledUp: false,
      newlyUnlockedBadges: [],
      newlyCompletedMissions: [],
      reason: 'XP already awarded for this learning activity.',
    };
  }

  const meta = input.metadata || {};
  let baseXp = 0;
  let description = '';
  const nextStats: UserRpgStats = { ...profile.stats };

  switch (input.eventType) {
    case 'chapter_completed': {
      baseXp = 50;
      nextStats.chaptersCompleted += 1;
      description = `Completed chapter: ${meta.title || cleanRef}`;
      break;
    }
    case 'topic_read': {
      baseXp = 15;
      nextStats.topicsRead += 1;
      description = `Studied topic: ${meta.title || cleanRef}`;
      break;
    }
    case 'quiz_completed': {
      const qCount = Math.max(0, Number(meta.totalQuestions) || 5);
      if (qCount < 3) {
        return {
          profile,
          xpAwarded: 0,
          missionBonusXp: 0,
          alreadyAwarded: false,
          leveledUp: false,
          newlyUnlockedBadges: [],
          newlyCompletedMissions: [],
          reason: 'Quiz must have at least 3 questions to award XP.',
        };
      }
      const scorePct = Math.max(0, Math.min(100, Number(meta.scorePercent) || 0));
      const accuracyBonus = scorePct >= 80 ? 15 : 0;
      baseXp = 35 + accuracyBonus;
      nextStats.quizzesCompleted += 1;
      nextStats.totalQuizQuestionsAnswered += qCount;
      if (scorePct >= 80) {
        nextStats.highAccuracyQuizzes += 1;
      }
      description = `Completed quiz (${scorePct}% accuracy): ${meta.title || cleanRef}`;
      break;
    }
    case 'question_paper_completed': {
      const scorePct = Math.max(0, Math.min(100, Number(meta.scorePercent) || 0));
      const masteryBonus = scorePct >= 75 ? 25 : 0;
      baseXp = 60 + masteryBonus;
      nextStats.questionPapersCompleted += 1;
      description = `Submitted Question Paper (${scorePct}% score): ${meta.title || cleanRef}`;
      break;
    }
    case 'study_task_completed': {
      baseXp = 25;
      nextStats.studyTasksCompleted += 1;
      description = `Completed study task: ${meta.title || cleanRef}`;
      break;
    }
    case 'flashcard_session_completed': {
      const reviewed = Math.max(1, Number(meta.cardsReviewed) || 5);
      baseXp = 20;
      nextStats.flashcardsReviewed += reviewed;
      description = `Reviewed ${reviewed} flashcards in spaced repetition`;
      break;
    }
    case 'answer_evaluated': {
      baseXp = 30;
      nextStats.answersEvaluated += 1;
      description = `Evaluated exam answer: ${meta.title || cleanRef}`;
      break;
    }
    default:
      return {
        profile,
        xpAwarded: 0,
        missionBonusXp: 0,
        alreadyAwarded: false,
        leveledUp: false,
        newlyUnlockedBadges: [],
        newlyCompletedMissions: [],
        reason: 'Unsupported RPG event type.',
      };
  }

  const nowIso = now.toISOString();
  const todayKey = getUtcDateKey(now);

  // Update daily streak
  let currentStreakDays = profile.currentStreakDays;
  if (profile.lastActiveDateKey !== todayKey) {
    const yesterday = getPreviousUtcDateKey(todayKey);
    if (profile.lastActiveDateKey === yesterday) {
      currentStreakDays += 1;
    } else {
      currentStreakDays = 1;
    }
  }
  const longestStreakDays = Math.max(
    profile.longestStreakDays,
    currentStreakDays
  );
  const activeDateKeys = profile.activeDateKeys.includes(todayKey)
    ? profile.activeDateKeys
    : [todayKey, ...profile.activeDateKeys].slice(0, 60);

  // Update daily missions based on genuine activity
  let missionBonusXp = 0;
  const newlyCompletedMissions: RpgMissionItem[] = [];
  const updatedMissions = profile.dailyMissions.map((mission) => {
    if (mission.completed) return mission;
    let delta = 0;
    if (mission.id.startsWith('daily_chapter_or_topic:')) {
      if (input.eventType === 'chapter_completed') delta = 2;
      else if (input.eventType === 'topic_read') delta = 1;
    } else if (mission.id.startsWith('daily_quiz_questions:')) {
      if (input.eventType === 'quiz_completed') delta = 1;
    } else if (mission.id.startsWith('daily_revision_or_paper:')) {
      if (
        input.eventType === 'question_paper_completed' ||
        input.eventType === 'answer_evaluated' ||
        input.eventType === 'flashcard_session_completed'
      ) {
        delta = 1;
      }
    } else if (mission.id.startsWith('daily_study_goal:')) {
      if (input.eventType === 'study_task_completed') delta = 1;
    }

    if (delta <= 0) return mission;
    const nextCount = Math.min(mission.targetCount, mission.currentCount + delta);
    const isNowComplete = nextCount >= mission.targetCount;
    const updatedMission: RpgMissionItem = {
      ...mission,
      currentCount: nextCount,
      completed: isNowComplete,
      completedAt: isNowComplete ? nowIso : undefined,
    };
    if (isNowComplete) {
      missionBonusXp += mission.xpReward;
      newlyCompletedMissions.push(updatedMission);
    }
    return updatedMission;
  });

  const totalXpEarnedThisTurn = baseXp + missionBonusXp;
  const nextTotalXp = profile.totalXp + totalXpEarnedThisTurn;
  const nextLevelInfo = calculateLevelFromTotalXp(nextTotalXp);
  const leveledUp = nextLevelInfo.level > profile.level;

  const { badges, newlyUnlocked } = buildBadgesForStats(
    nextStats,
    longestStreakDays,
    profile.badges,
    nowIso
  );

  const newLogEntry = {
    id: `xp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    eventType: input.eventType,
    referenceId: cleanRef,
    xpAwarded: totalXpEarnedThisTurn,
    description:
      missionBonusXp > 0
        ? `${description} (+${missionBonusXp} XP Daily Mission Bonus)`
        : description,
    timestamp: nowIso,
  };

  const nextProfile: UserRpgProfile = {
    ...profile,
    totalXp: nextTotalXp,
    level: nextLevelInfo.level,
    rankTitle: nextLevelInfo.rankTitle,
    currentLevelXp: nextLevelInfo.currentLevelXp,
    nextLevelXpRequired: nextLevelInfo.nextLevelXpRequired,
    currentStreakDays,
    longestStreakDays,
    lastActiveDateKey: todayKey,
    activeDateKeys,
    dailyMissionsDateKey: todayKey,
    dailyMissions: updatedMissions,
    badges,
    xpHistory: [newLogEntry, ...profile.xpHistory].slice(0, 80),
    awardedEventKeys: [canonicalKey, ...profile.awardedEventKeys].slice(0, 500),
    stats: nextStats,
    updatedAt: nowIso,
  };

  return {
    profile: nextProfile,
    xpAwarded: totalXpEarnedThisTurn,
    missionBonusXp,
    alreadyAwarded: false,
    leveledUp,
    newlyUnlockedBadges: newlyUnlocked,
    newlyCompletedMissions,
  };
}

export function ensureCurrentDailyMissions(
  profile: Partial<UserRpgProfile> | null | undefined,
  now: Date = new Date()
): UserRpgProfile {
  const uid = profile?.uid || 'unauthenticated';
  return ensureCurrentDayRpgProfile(profile, uid, now);
}

export function applyRpgActivityEvent(
  existingProfile: Partial<UserRpgProfile> | null | undefined,
  input: {
    eventType: RpgEventType;
    referenceId: string;
    metadata?: {
      title?: string;
      description?: string;
      scorePercent?: number;
      totalQuestions?: number;
      questionsCount?: number;
      cardsReviewed?: number;
      flashcardsCount?: number;
    };
  },
  now: Date = new Date()
): { updatedProfile: UserRpgProfile; outcome: RpgEventOutcome } {
  const uid = existingProfile?.uid || 'unauthenticated';
  const meta = input.metadata || {};
  const outcome = processRpgEvent(
    existingProfile,
    uid,
    {
      eventType: input.eventType,
      referenceId: input.referenceId,
      metadata: {
        title: meta.title || meta.description,
        scorePercent: meta.scorePercent,
        totalQuestions: meta.totalQuestions ?? meta.questionsCount,
        cardsReviewed: meta.cardsReviewed ?? meta.flashcardsCount,
      },
    },
    now
  );
  return { updatedProfile: outcome.profile, outcome };
}

