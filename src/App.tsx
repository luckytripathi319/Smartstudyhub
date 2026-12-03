/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef, Suspense, lazy } from 'react';
import {
  ActiveRoute,
  AdConfiguration,
  AiGeneratedStudyItem,
  ChapterData,
  ChatMessageItem,
  ClassNumber,
  DailyUsageState,
  ErrorReportItem,
  FlashcardItem,
  FlashcardReviewStatus,
  FlashcardSm2State,
  QuizAttempt,
  QuizQuestion,
  StudyTask,
  TimetableSlot,
  UserAccount,
  UserRole,
  AppActivityItem,
  UserStudyContextSummary,
  UserRpgProfile,
  RpgEventType,
  GeneratedQuestionPaper,
  QuestionPaperAttempt,
  OfflineSavedItem,
  AnswerEvaluationRecord,
} from './types/study';
import {
  CLASS_LIST,
  INITIAL_CHAPTERS,
  SUBJECTS,
} from './data/curriculumData';
import { buildCompleteCurriculumCatalogue } from './data/ncertSyllabusCatalogue';
import { buildChapterQuestionBank } from './utils/chapterCompleteness';
import {
  INITIAL_FLASHCARDS,
  INITIAL_QUIZ_QUESTIONS,
} from './data/quizAndFlashcardData';
import {
  applyRewardedAdBonus,
  createFreshDailyUsageState,
  DEFAULT_DAILY_USAGE_LIMITS,
  ensureCurrentDayUsageState,
  evaluateDailyQuota,
  MeteredQuotaFeature,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  recordAiGenerationUsage,
} from './utils/aiStudyEngine';
import {
  findDueStudyTasksForNotification,
  triggerBrowserStudyNotification,
} from './utils/studyNotifications';
import {
  isChapterEligibleForAds,
  isRestrictedAdRoute,
} from './utils/adsensePolicy';
import {
  createInitialRpgProfile,
  applyRpgActivityEvent,
  ensureCurrentDailyMissions,
} from './utils/studyRpgEngine';
import {
  listOfflineMaterialsForUser,
  saveOfflineMaterialForUser,
  removeOfflineMaterialForUser,
  buildChapterOfflineItem,
  buildFlashcardsOfflineItem,
  buildQuestionPaperOfflineItem,
  enqueueOfflineSyncAction,
  listPendingOfflineSyncActions,
  removePendingOfflineSyncAction,
} from './utils/offlineStorage';
import {
  auth,
  DEFAULT_SUPER_ADMIN_EMAIL,
  deleteStudyTaskFromFirestore,
  fetchAllUsersFromFirestore,
  logAppActivityToFirestore,
  saveChatMessageToFirestore,
  saveStudyTaskToFirestore,
  signOutFirebaseAccount,
  subscribeToAllAppActivities,
  subscribeToFirebaseAuth,
  subscribeToFirestoreChatMessages,
  subscribeToFirestoreUserProfile,
  syncFirebaseUserWithBackend,
  syncUserProgressToFirestore,
   updateUserRoleInFirestore,
  updateUserPlanInFirestore,
  fetchStudyTasksFromFirestore,
  fetchFirestoreUserProfile,
  saveUserProfileToFirestore,
  saveRpgProfileToFirestore,
  fetchRpgProfileFromFirestore,
  saveDailyUsageToFirestore,
  fetchDailyUsageFromFirestore,
  saveStudyDataToFirestore,
  fetchStudyDataFromFirestore,
  getSafeIdToken,
  isAccountPremium,
} from './firebase';
import { NotesView } from './components/NotesView';
import { OfflineConnectivityBanner, useOnlineStatus } from './components/PWAInstallBanner';

const QuizView = lazy(() =>
  import('./components/QuizView').then((m) => ({ default: m.QuizView }))
);
const FlashcardsView = lazy(() =>
  import('./components/FlashcardsView').then((m) => ({ default: m.FlashcardsView }))
);
const PlannerView = lazy(() =>
  import('./components/PlannerView').then((m) => ({ default: m.PlannerView }))
);
const ToolsView = lazy(() =>
  import('./components/ToolsView').then((m) => ({ default: m.ToolsView }))
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const LegalAndSupportView = lazy(() =>
  import('./components/LegalAndSupportView').then((m) => ({
    default: m.LegalAndSupportView,
  }))
);
const AiStudyModeView = lazy(() =>
  import('./components/AiStudyModeView').then((m) => ({ default: m.AiStudyModeView }))
);
const GeminiChatbotView = lazy(() =>
  import('./components/GeminiChatbotView').then((m) => ({
    default: m.GeminiChatbotView,
  }))
);
const ProfileAndAuthView = lazy(() =>
  import('./components/ProfileAndAuthView').then((m) => ({
    default: m.ProfileAndAuthView,
  }))
);
const AdminPanelView = lazy(() =>
  import('./components/AdminPanelView').then((m) => ({ default: m.AdminPanelView }))
);
const PricingAndPlansView = lazy(() =>
  import('./components/PricingAndPlansView').then((m) => ({
    default: m.PricingAndPlansView,
  }))
);
const StudyRpgView = lazy(() =>
  import('./components/StudyRpgView').then((m) => ({ default: m.StudyRpgView }))
);
const QuestionPaperCreatorView = lazy(() =>
  import('./components/QuestionPaperCreatorView').then((m) => ({
    default: m.QuestionPaperCreatorView,
  }))
);
const OfflineStudyView = lazy(() =>
  import('./components/OfflineStudyView').then((m) => ({
    default: m.OfflineStudyView,
  }))
);
const AnswerEvaluatorView = lazy(() =>
  import('./components/AnswerEvaluatorView').then((m) => ({
    default: m.AnswerEvaluatorView,
  }))
);
import {
  BookOpen,
  Compass,
  HelpCircle,
  Layers,
  Calendar,
  Calculator,
  Search,
  Sun,
  Moon,
  ArrowRight,
  Clock,
  Database,
  Sparkles,
  User,
  BellRing,
  MessageSquare,
  LogOut,
  Shield,
  Trophy,
  FileText,
  WifiOff,
  FileCheck2,
  Flame,
  AlertTriangle,
  Crown,
} from 'lucide-react';

const STORAGE_KEYS = {
  currentUser: 'ssh_current_user_v3',
  selectedClass: 'ssh_selected_class_v1',
  customChapters: 'ssh_custom_chapters_v1',
  bookmarkedChapters: 'ssh_bookmarks_v1',
  completedChapters: 'ssh_completed_chapters_v1',
  readTopics: 'ssh_read_topics_v1',
  recentChapters: 'ssh_recent_chapters_v1',
  quizAttempts: 'ssh_quiz_attempts_v1',
  recentQuizQuestionIds: 'ssh_recent_quiz_qids_v1',
  customQuestions: 'ssh_custom_questions_v1',
  customFlashcards: 'ssh_custom_flashcards_v1',
  flashcardStatuses: 'ssh_flashcard_statuses_v1',
  flashcardSm2: 'ssh_flashcard_sm2_v1',
  studyTasks: 'ssh_study_tasks_v1',
  dailyGoalMins: 'ssh_daily_goal_mins_v1',
  examDate: 'ssh_exam_date_v1',
  timetable: 'ssh_timetable_v1',
  aiStudyLibrary: 'ssh_ai_study_library_v1',
  chatMessages: 'ssh_chat_messages_v1',
  dailyUsage: 'ssh_daily_usage_v1',
  errorReports: 'ssh_error_reports_v1',
  adConfig: 'ssh_ad_config_v1',
  darkMode: 'ssh_dark_mode_v1',
  allAccounts: 'ssh_all_accounts_v1',
  appActivities: 'ssh_app_activities_v1',
  rpgProfile: 'ssh_rpg_profile_v1',
  savedPapers: 'ssh_saved_papers_v1',
  paperAttempts: 'ssh_paper_attempts_v1',
  answerEvaluations: 'ssh_answer_evals_v1',
};

const COMPLETE_BASE_CHAPTERS = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);

function scopedKey(baseKey: string, userId: string): string {
  return `${baseKey}__${userId}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const FAKE_SEED_USER_IDS = new Set([
  'usr-admin-primary',
  'usr-student-aarav',
  'usr-student-diya',
  'usr-student-rohan',
  'usr-student-ananya',
  'usr-autostart-student',
]);

const FAKE_SEED_USER_EMAILS = new Set([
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

function isFakeSeedAccount(u?: Partial<UserAccount> | null): boolean {
  if (!u) return true;
  if (u.id && FAKE_SEED_USER_IDS.has(u.id)) return true;
  if (u.email && FAKE_SEED_USER_EMAILS.has(u.email.trim().toLowerCase())) {
    return true;
  }
  return false;
}

function safeIsoTimestamp(val?: string | null): string {
  if (!val || typeof val !== 'string') return '';
  const ms = Date.parse(val);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toISOString();
}

function getInitialUserAccount(): UserAccount | null {
  try {
    window.localStorage.removeItem('ssh_encrypted_accounts_v2');
    window.localStorage.removeItem(STORAGE_KEYS.allAccounts);
  } catch {}
  const saved = loadJson<UserAccount | null>(STORAGE_KEYS.currentUser, null);
  if (
    saved &&
    typeof saved === 'object' &&
    typeof saved.id === 'string' &&
    saved.id.trim().length > 0 &&
    !isFakeSeedAccount(saved)
  ) {
    const cleanEmail = String(saved.email || '').trim();
    const cleanName =
      String(saved.fullName || '').trim() ||
      (cleanEmail ? cleanEmail.split('@')[0] : 'Student');
    const isVerified = Boolean(saved.emailVerified);
    const isSuper =
      cleanEmail.toLowerCase() === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase() &&
      isVerified;
    const {
      plan: _untrustedPlan,
      subscriptionPlan: _untrustedSubPlan,
      subscriptionStatus: _untrustedSubStatus,
      ...safeSaved
    } = saved;
    return {
      ...safeSaved,
      id: saved.id.trim(),
      email: cleanEmail,
      fullName: cleanName,
      emailVerified: isVerified,
      preferredClass: ([6, 7, 8, 9, 10, 11, 12].includes(Number(saved.preferredClass))
        ? Number(saved.preferredClass)
        : 10) as ClassNumber,
      role: isSuper ? 'admin' : isVerified && saved.role === 'admin' ? 'admin' : 'user',
      createdAt: safeIsoTimestamp(saved.createdAt) || '',
    };
  }
  return null;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const r = params.get('route') as ActiveRoute;
        const validRoutes: ActiveRoute[] = [
          'home', 'notes', 'quizzes', 'ai-study', 'chat', 'flashcards',
          'planner', 'progress', 'tools', 'rpg', 'papers', 'offline',
          'evaluator', 'pricing', 'profile', 'about', 'privacy', 'terms',
          'contact', 'sources', 'faq', 'sitemap', 'admin',
        ];
        if (r && validRoutes.includes(r)) {
          return r;
        }
      } catch {}
    }
    return 'home';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadJson(STORAGE_KEYS.darkMode, false)
  );

  // Authenticated Student Account
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(
    getInitialUserAccount
  );
  const [isAuthResolving, setIsAuthResolving] = useState<boolean>(false);
  const [isPlanResolved, setIsPlanResolved] = useState<boolean>(false);
  const activeUserId = currentUser ? currentUser.id : 'unauthenticated';

  // Core Curriculum Selection State (Supports URL query deep linking)
  const [selectedClass, setSelectedClass] = useState<ClassNumber>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const c = Number(params.get('class'));
        if ([6, 7, 8, 9, 10, 11, 12].includes(c)) {
          return c as ClassNumber;
        }
        const chId = params.get('chapter');
        if (chId) {
          const matchedCh = COMPLETE_BASE_CHAPTERS.find((item) => item.id === chId);
          if (matchedCh) return matchedCh.classNum;
        }
      } catch {}
    }
    return currentUser?.preferredClass || loadJson<ClassNumber>(STORAGE_KEYS.selectedClass, 10);
  });
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const s = params.get('subject');
        if (s) return s.toLowerCase();
        const chId = params.get('chapter');
        if (chId) {
          const matchedCh = COMPLETE_BASE_CHAPTERS.find((item) => item.id === chId);
          if (matchedCh) return matchedCh.subjectId;
        }
      } catch {}
    }
    return 'mathematics';
  });
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const ch = params.get('chapter');
        if (ch) return ch;
      } catch {}
    }
    return null;
  });

  // Bi-directional URL synchronization for SEO, crawlers, and direct links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (activeRoute === 'home') {
        params.delete('route');
      } else {
        params.set('route', activeRoute);
      }
      // Preserve active class across ALL routes and features
      params.set('class', String(selectedClass));

      if (
        selectedChapterId &&
        (activeRoute === 'notes' || activeRoute === 'home' || activeRoute === 'quizzes')
      ) {
        params.set('chapter', selectedChapterId);
      } else {
        params.delete('chapter');
      }
      if (
        selectedSubjectId &&
        selectedSubjectId !== 'mathematics' &&
        (activeRoute === 'notes' || activeRoute === 'home' || activeRoute === 'quizzes')
      ) {
        params.set('subject', selectedSubjectId);
      } else {
        params.delete('subject');
      }
      const newQuery = params.toString();
      const newUrl = newQuery ? `${window.location.pathname}?${newQuery}` : window.location.pathname;
      if (window.location.pathname + window.location.search !== newUrl) {
        window.history.replaceState({ activeRoute, selectedClass, selectedChapterId }, '', newUrl);
      }
    } catch {}
  }, [activeRoute, selectedClass, selectedSubjectId, selectedChapterId]);

  // Handle browser back/forward buttons
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (e: PopStateEvent) => {
      try {
        const params = new URLSearchParams(window.location.search);
        const r = params.get('route') as ActiveRoute;
        if (r) setActiveRoute(r);
        else setActiveRoute('home');

        const c = Number(params.get('class'));
        if ([6, 7, 8, 9, 10, 11, 12].includes(c)) {
          setSelectedClass(c as ClassNumber);
        } else if (
          e.state &&
          typeof e.state.selectedClass === 'number' &&
          [6, 7, 8, 9, 10, 11, 12].includes(e.state.selectedClass)
        ) {
          setSelectedClass(e.state.selectedClass as ClassNumber);
        }
        const ch = params.get('chapter');
        setSelectedChapterId(ch || null);
        const s = params.get('subject');
        if (s) setSelectedSubjectId(s);
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [homeActiveSubjectTab, setHomeActiveSubjectTab] = useState<string>('ALL');
  const [cookieConsent, setCookieConsent] = useState<'accepted' | 'declined' | null>(() =>
    loadJson<'accepted' | 'declined' | null>('ssh_cookie_consent_v1', null)
  );
  const [showCookieModal, setShowCookieModal] = useState(false);
  const [showMobileMoreModal, setShowMobileMoreModal] = useState(false);

  // Global Search State with Class & Subject Filters
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [searchClassFilter, setSearchClassFilter] = useState<ClassNumber | 'ALL'>('ALL');
  const [searchSubjectFilter, setSearchSubjectFilter] = useState<string>('ALL');

  // Persistent Per-User Isolated State
  const [customChapters, setCustomChapters] = useState<ChapterData[]>(() =>
    loadJson<ChapterData[]>(scopedKey(STORAGE_KEYS.customChapters, activeUserId), [])
  );
  const [bookmarkedChapterIds, setBookmarkedChapterIds] = useState<string[]>(() =>
    loadJson<string[]>(scopedKey(STORAGE_KEYS.bookmarkedChapters, activeUserId), [])
  );
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>(() =>
    loadJson<string[]>(scopedKey(STORAGE_KEYS.completedChapters, activeUserId), [])
  );
  const [readTopicIds, setReadTopicIds] = useState<string[]>(() =>
    loadJson<string[]>(scopedKey(STORAGE_KEYS.readTopics, activeUserId), [])
  );
  const [recentChapterIds, setRecentChapterIds] = useState<string[]>(() =>
    loadJson<string[]>(
      scopedKey(STORAGE_KEYS.recentChapters, activeUserId),
      ['c6-math-ch1', 'c6-math-ch5', 'c10-sci-ch1']
    )
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() =>
    loadJson<QuizAttempt[]>(scopedKey(STORAGE_KEYS.quizAttempts, activeUserId), [])
  );
  const [recentQuizQuestionIds, setRecentQuizQuestionIds] = useState<string[]>(() =>
    loadJson<string[]>(scopedKey(STORAGE_KEYS.recentQuizQuestionIds, activeUserId), [])
  );
  const [customQuestions, setCustomQuestions] = useState<QuizQuestion[]>(() =>
    loadJson<QuizQuestion[]>(scopedKey(STORAGE_KEYS.customQuestions, activeUserId), [])
  );
  const [customFlashcards, setCustomFlashcards] = useState<FlashcardItem[]>(() =>
    loadJson<FlashcardItem[]>(scopedKey(STORAGE_KEYS.customFlashcards, activeUserId), [])
  );
  const [flashcardStatuses, setFlashcardStatuses] = useState<
    Record<string, FlashcardReviewStatus>
  >(() => loadJson(scopedKey(STORAGE_KEYS.flashcardStatuses, activeUserId), {}));
  const [flashcardSm2States, setFlashcardSm2States] = useState<
    Record<string, FlashcardSm2State>
  >(() => loadJson(scopedKey(STORAGE_KEYS.flashcardSm2, activeUserId), {}));

  const [studyTasks, setStudyTasks] = useState<StudyTask[]>(() =>
    loadJson<StudyTask[]>(scopedKey(STORAGE_KEYS.studyTasks, activeUserId), [])
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(() =>
    loadJson<number>(scopedKey(STORAGE_KEYS.dailyGoalMins, activeUserId), 60)
  );
  const [examDate, setExamDate] = useState<string>(() =>
    loadJson<string>(scopedKey(STORAGE_KEYS.examDate, activeUserId), '')
  );
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlot[]>(() =>
    loadJson<TimetableSlot[]>(scopedKey(STORAGE_KEYS.timetable, activeUserId), [
      {
        id: 'tt-default-1',
        day: 'Monday',
        startTime: '17:00',
        endTime: '18:00',
        subject: 'Mathematics',
        topicOrGoal: 'Ganita Prakash Chapter 1 & 2 Revision',
      },
    ])
  );
  const [savedAiItems, setSavedAiItems] = useState<AiGeneratedStudyItem[]>(() =>
    loadJson<AiGeneratedStudyItem[]>(
      scopedKey(STORAGE_KEYS.aiStudyLibrary, activeUserId),
      []
    )
  );
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>(() =>
    loadJson<ChatMessageItem[]>(
      scopedKey(STORAGE_KEYS.chatMessages, activeUserId),
      []
    )
  );
  const [dailyUsageState, setDailyUsageState] = useState<DailyUsageState>(() =>
    ensureCurrentDayUsageState(
      loadJson<DailyUsageState | null>(
        scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
        null
      ),
      activeUserId
    )
  );

  // 4 Advanced Features State: Study RPG, Question Paper Creator, Offline Study Mode, AI Answer Evaluator
  const isOnline = useOnlineStatus();
  const [rpgProfile, setRpgProfile] = useState<UserRpgProfile>(() =>
    ensureCurrentDailyMissions(
      loadJson<UserRpgProfile>(
        scopedKey(STORAGE_KEYS.rpgProfile, activeUserId),
        createInitialRpgProfile(activeUserId)
      )
    )
  );
  const [savedPapers, setSavedPapers] = useState<GeneratedQuestionPaper[]>(() =>
    loadJson<GeneratedQuestionPaper[]>(
      scopedKey(STORAGE_KEYS.savedPapers, activeUserId),
      []
    )
  );
  const [paperAttempts, setPaperAttempts] = useState<QuestionPaperAttempt[]>(() =>
    loadJson<QuestionPaperAttempt[]>(
      scopedKey(STORAGE_KEYS.paperAttempts, activeUserId),
      []
    )
  );
  const [answerEvaluations, setAnswerEvaluations] = useState<AnswerEvaluationRecord[]>(() =>
    loadJson<AnswerEvaluationRecord[]>(
      scopedKey(STORAGE_KEYS.answerEvaluations, activeUserId),
      []
    )
  );
  const [offlineItems, setOfflineItems] = useState<OfflineSavedItem[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isSyncingOfflineQueue, setIsSyncingOfflineQueue] = useState<boolean>(false);

  const [errorReports, setErrorReports] = useState<ErrorReportItem[]>(() =>
    loadJson<ErrorReportItem[]>(STORAGE_KEYS.errorReports, [])
  );
  const [adConfig, setAdConfig] = useState<AdConfiguration>(() =>
    loadJson<AdConfiguration>(STORAGE_KEYS.adConfig, {
      enabled: false,
      providerName: 'Google AdSense',
      publisherId: '',
      homeBannerUnitId: '',
      notesFooterUnitId: '',
      rewardedAdUnitId: '',
      rewardedAdsEnabled: false,
      childDirectedTreatment: true,
    })
  );

  // Registered Accounts & Audit Activity State for Admin Management (Real Accounts Only)
  const [allAccounts, setAllAccounts] = useState<UserAccount[]>([]);
  const [isLoadingAdminUsers, setIsLoadingAdminUsers] = useState<boolean>(false);
  const [adminUsersError, setAdminUsersError] = useState<string | null>(null);

  const [appActivities, setAppActivities] = useState<AppActivityItem[]>(() => {
    const saved = loadJson<AppActivityItem[]>(STORAGE_KEYS.appActivities, []);
    const realOnly = saved.filter(
      (a) =>
        a &&
        !FAKE_SEED_ACTIVITY_IDS.has(a.id) &&
        !FAKE_SEED_USER_IDS.has(a.userId) &&
        !FAKE_SEED_USER_EMAILS.has((a.userEmail || '').trim().toLowerCase())
    );
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.appActivities,
        JSON.stringify(realOnly)
      );
    } catch {}
    return realOnly;
  });

  const isAdmin =
    Boolean(currentUser?.emailVerified) &&
    (currentUser?.role === 'admin' ||
      currentUser?.email?.trim().toLowerCase() === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase());

  const getAdminBearerToken = async (): Promise<string | null> => {
    if (currentUser?.authToken && currentUser.authToken.startsWith('ssh1.')) {
      return currentUser.authToken;
    }
    try {
      if (auth.currentUser) {
        const token = await getSafeIdToken(auth.currentUser, false);
        if (token) return token;
      }
    } catch {}
    return currentUser?.authToken || null;
  };

  const adminSyncVersionRef = useRef<number>(0);

  const refreshAdminDirectory = async () => {
    if (!currentUser || !isAdmin) {
      setAllAccounts([]);
      return;
    }
    const currentSyncVersion = ++adminSyncVersionRef.current;
    setIsLoadingAdminUsers(true);
    setAdminUsersError(null);
    try {
      const token = await getAdminBearerToken();
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const [serverRes, firestoreUsers] = await Promise.all([
        fetch('/api/admin/users', { headers }).catch(() => null),
        auth.currentUser ? fetchAllUsersFromFirestore().catch(() => []) : Promise.resolve([]),
      ]);

      if (currentSyncVersion !== adminSyncVersionRef.current) {
        return;
      }

      let serverUsers: UserAccount[] = [];
      let serverActivities: AppActivityItem[] = [];

      if (serverRes) {
        if (serverRes.ok) {
          const data = await serverRes.json().catch(() => ({}));
          if (Array.isArray(data.users)) {
            serverUsers = data.users.filter((u: UserAccount) => !isFakeSeedAccount(u));
          }
          if (Array.isArray(data.activities)) {
            serverActivities = data.activities.filter(
              (a: AppActivityItem) =>
                a &&
                !FAKE_SEED_ACTIVITY_IDS.has(a.id) &&
                !FAKE_SEED_USER_IDS.has(a.userId) &&
                !FAKE_SEED_USER_EMAILS.has((a.userEmail || '').trim().toLowerCase())
            );
          }
        } else if (serverRes.status === 401 || serverRes.status === 403) {
          const errBody = await serverRes.json().catch(() => ({}));
          setAdminUsersError(
            errBody.error ||
              'Admin authorization token is required to list all registered accounts. Please sign out and sign in again to refresh your session.'
          );
        } else {
          setAdminUsersError('Unable to fetch user list from backend server.');
        }
      } else {
        setAdminUsersError('Network error while contacting the authentication server.');
      }

      if (currentSyncVersion !== adminSyncVersionRef.current) {
        return;
      }

      // Merge accounts by immutable UID (never create duplicates)
      const byUid = new Map<string, UserAccount>();

      for (const u of firestoreUsers) {
        if (!u || !u.id || isFakeSeedAccount(u)) continue;
        byUid.set(u.id, { ...u });
      }

      for (const u of serverUsers) {
        if (!u || !u.id || isFakeSeedAccount(u)) continue;
        const existing = byUid.get(u.id);
        const resolvedPlan =
          isAccountPremium(u) || (!u.plan && isAccountPremium(existing))
            ? 'premium'
            : 'free';
        const resolvedStatus = resolvedPlan === 'premium' ? 'active' : 'inactive';
        byUid.set(u.id, {
          ...existing,
          ...u,
          plan: resolvedPlan,
          subscriptionPlan: resolvedPlan,
          subscriptionStatus: resolvedStatus,
          createdAt: u.createdAt || existing?.createdAt || '',
          lastActiveAt: u.lastActiveAt || existing?.lastActiveAt,
        });
      }

      if (currentUser && currentUser.id && !isFakeSeedAccount(currentUser)) {
        const existing = byUid.get(currentUser.id);
        const isSuper =
          (currentUser.email || '').trim().toLowerCase() ===
          DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();
        const {
          authToken: _omit,
          plan: _cPlan,
          subscriptionPlan: _cSubPlan,
          subscriptionStatus: _cSubStatus,
          ...cleanCurrent
        } = currentUser;
        const authoritativePlan = existing
          ? isAccountPremium(existing)
            ? 'premium'
            : 'free'
          : isAccountPremium(currentUser)
          ? 'premium'
          : 'free';
        const authoritativeStatus =
          authoritativePlan === 'premium' ? 'active' : 'inactive';
        byUid.set(currentUser.id, {
          ...existing,
          ...cleanCurrent,
          plan: authoritativePlan,
          subscriptionPlan: authoritativePlan,
          subscriptionStatus: authoritativeStatus,
          email: currentUser.email || existing?.email || '',
          fullName: currentUser.fullName || existing?.fullName || 'Student',
          role: isSuper ? 'admin' : (existing?.role || currentUser.role || 'user'),
          createdAt: existing?.createdAt || currentUser.createdAt || '',
          lastActiveAt: existing?.lastActiveAt || currentUser.lastActiveAt,
        });
        if (existing) {
          setCurrentUser((prev) => {
            if (!prev || prev.id !== currentUser.id) return prev;
            if (
              prev.plan === authoritativePlan &&
              prev.subscriptionPlan === authoritativePlan &&
              prev.subscriptionStatus === authoritativeStatus
            ) {
              return prev;
            }
            return {
              ...prev,
              plan: authoritativePlan,
              subscriptionPlan: authoritativePlan,
              subscriptionStatus: authoritativeStatus,
            };
          });
          setIsPlanResolved(true);
        }
      }

      const mergedUsers = Array.from(byUid.values()).sort(
        (a, b) =>
          (new Date(b.createdAt || 0).getTime() || 0) -
          (new Date(a.createdAt || 0).getTime() || 0)
      );
      setAllAccounts(mergedUsers);

      if (serverActivities.length > 0) {
        setAppActivities((prev) => {
          const idSet = new Set<string>();
          const combined: AppActivityItem[] = [];
          for (const item of [...serverActivities, ...prev]) {
            if (
              item &&
              item.id &&
              !idSet.has(item.id) &&
              !FAKE_SEED_ACTIVITY_IDS.has(item.id) &&
              !FAKE_SEED_USER_IDS.has(item.userId) &&
              !FAKE_SEED_USER_EMAILS.has((item.userEmail || '').trim().toLowerCase())
            ) {
              idSet.add(item.id);
              combined.push(item);
            }
          }
          return combined.slice(0, 250);
        });
      }
    } finally {
      setIsLoadingAdminUsers(false);
    }
  };

  const handleLogActivity = async (
    activity: Omit<AppActivityItem, 'id' | 'timestamp'>
  ) => {
    const newAct: AppActivityItem = {
      ...activity,
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    setAppActivities((prev) => {
      const updated = [newAct, ...prev].slice(0, 250);
      try {
        window.localStorage.setItem(STORAGE_KEYS.appActivities, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    await logAppActivityToFirestore(newAct);
  };

  const handleUpdateUserRole = async (targetUserId: string, newRole: UserRole) => {
    adminSyncVersionRef.current += 1;
    const token = await getAdminBearerToken();
    const res = await fetch(
      `/api/admin/users/${encodeURIComponent(targetUserId)}/role`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ role: newRole }),
      }
    );
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to update user role on server.');
    }

    setAllAccounts((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u))
    );

    if (currentUser && currentUser.id === targetUserId) {
      setCurrentUser((prev) => (prev ? { ...prev, role: newRole } : null));
    }

    await updateUserRoleInFirestore(targetUserId, newRole);
  };

  const handleUpdateUserPlan = async (
    targetUserId: string,
    plan: 'free' | 'premium',
    durationDays = 30
  ) => {
    adminSyncVersionRef.current += 1;
    const targetUser =
      allAccounts.find((u) => u.id === targetUserId) ||
      (currentUser?.id === targetUserId ? currentUser : undefined);
    const token = await getAdminBearerToken();
    const res = await fetch('/api/admin/set-plan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        uid: targetUserId,
        userId: targetUserId,
        email: targetUser?.email,
        plan,
        durationDays,
      }),
    });
    const resData = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resData.error || 'Failed to update user subscription plan.');
    }

    const savedPlan: 'free' | 'premium' =
      resData?.account?.plan === 'premium' ||
      (resData?.account === undefined && plan === 'premium')
        ? 'premium'
        : 'free';
    const savedStatus: 'active' | 'inactive' =
      savedPlan === 'premium' ? 'active' : 'inactive';
    const savedStartAt: string | null =
      savedPlan === 'premium'
        ? resData?.account?.subscriptionStartAt || new Date().toISOString()
        : null;
    const savedEndAt: string | null =
      savedPlan === 'premium'
        ? resData?.account?.subscriptionEndAt ||
          new Date(
            Date.now() + Math.max(1, Number(durationDays) || 30) * 86400000
          ).toISOString()
        : null;
    const targetEmailLower = (targetUser?.email || '').trim().toLowerCase();

    setAllAccounts((prev) =>
      prev.map((u) => {
        const matchesId = u.id === targetUserId;
        const matchesEmail =
          Boolean(targetEmailLower) &&
          (u.email || '').trim().toLowerCase() === targetEmailLower;
        if (matchesId || matchesEmail) {
          return {
            ...u,
            plan: savedPlan,
            subscriptionPlan: savedPlan,
            subscriptionStatus: savedStatus,
            subscriptionStartAt: savedStartAt,
            subscriptionEndAt: savedEndAt,
          };
        }
        return u;
      })
    );

    if (
      currentUser &&
      (currentUser.id === targetUserId ||
        (Boolean(targetEmailLower) &&
          (currentUser.email || '').trim().toLowerCase() === targetEmailLower))
    ) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              plan: savedPlan,
              subscriptionPlan: savedPlan,
              subscriptionStatus: savedStatus,
              subscriptionStartAt: savedStartAt,
              subscriptionEndAt: savedEndAt,
            }
          : null
      );
      setIsPlanResolved(true);
    }

    updateUserPlanInFirestore(targetUserId, savedPlan, durationDays).catch((err) => {
      console.warn('Could not mirror plan change to Firestore:', err);
    });
  };

  // Sync real accounts and live activities when admin is signed in or opens admin route
  useEffect(() => {
    if (isAdmin && currentUser?.id) {
      refreshAdminDirectory();
    } else {
      setAllAccounts((prev) => (prev.length === 0 ? prev : []));
    }
  }, [currentUser?.id, isAdmin, activeRoute]);

  useEffect(() => {
    // Only subscribe to all app activities if user is an admin or signed in, to prevent unauthenticated firestore permission warnings
    if (!isAdmin || !auth.currentUser) return;
    const unsub = subscribeToAllAppActivities((remoteActs) => {
      if (remoteActs && remoteActs.length > 0) {
        setAppActivities((prev) => {
          const idSet = new Set(prev.map((a) => a.id));
          const newOnes = remoteActs.filter(
            (a) =>
              !idSet.has(a.id) &&
              !FAKE_SEED_ACTIVITY_IDS.has(a.id) &&
              !FAKE_SEED_USER_IDS.has(a.userId) &&
              !FAKE_SEED_USER_EMAILS.has((a.userEmail || '').trim().toLowerCase())
          );
          if (newOnes.length === 0) return prev;
          const merged = [...newOnes, ...prev].slice(0, 250);
          try {
            window.localStorage.setItem(STORAGE_KEYS.appActivities, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [isAdmin, currentUser?.id]);

  // In-app Reminder Alert Banner State (connected to Web Notifications API scheduler)
  const [activeReminderAlert, setActiveReminderAlert] = useState<{
    title: string;
    body: string;
    taskId?: string;
  } | null>(null);
  const notifiedTaskIdsRef = useRef<Set<string>>(new Set());
  const syncedFirebaseUidRef = useRef<string | null>(null);
  const isLoggingOutRef = useRef<boolean>(false);
  const loadedForUserIdRef = useRef<string>(activeUserId);
  const firestoreHydratedForUidRef = useRef<string | null>(null);

  // Safety timeout fallback to ensure auth resolution finishes promptly even if offline
  useEffect(() => {
    if (!isAuthResolving) return;
    const timer = window.setTimeout(() => {
      setIsAuthResolving(false);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [isAuthResolving]);

  // Listen for Firebase Authentication session changes & sync with Cloud Firestore + backend
  useEffect(() => {
    const unsub = subscribeToFirebaseAuth((fbUser) => {
      setIsAuthResolving(false);
      if (fbUser) {
        const cleanEmail = (fbUser.email || '').trim();
        const isSuper =
          cleanEmail.toLowerCase() ===
            DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();
        const isEmailVerified = isSuper || Boolean(fbUser.emailVerified);
        const realCreatedAt = safeIsoTimestamp(fbUser.metadata?.creationTime);
        const realLastSignInAt = safeIsoTimestamp(fbUser.metadata?.lastSignInTime);
        const cleanName =
          (fbUser.displayName || '').trim() ||
          (cleanEmail ? cleanEmail.split('@')[0] : 'Student');
        const provider: UserAccount['authProvider'] = fbUser.providerData.some(
          (p) => p.providerId === 'google.com'
        )
          ? 'Google'
          : 'Email/Password';

        setCurrentUser((prev) => {
          if (prev && prev.id === fbUser.uid) {
            const nextRole: UserRole = isSuper
              ? 'admin'
              : isEmailVerified && prev.role === 'admin'
              ? 'admin'
              : 'user';
            const nextCreated = realCreatedAt || prev.createdAt;
            const nextLastActive = realLastSignInAt || prev.lastActiveAt;
            if (
              prev.role === nextRole &&
              prev.emailVerified === isEmailVerified &&
              prev.createdAt === nextCreated &&
              prev.lastActiveAt === nextLastActive &&
              prev.authProvider === provider &&
              prev.fullName === (prev.fullName || cleanName)
            ) {
              return prev;
            }
            return {
              ...prev,
              email: prev.email || cleanEmail,
              fullName: prev.fullName || cleanName,
              emailVerified: isEmailVerified,
              role: nextRole,
              createdAt: nextCreated,
              lastActiveAt: nextLastActive,
              authProvider: provider,
            };
          }
          return {
            id: fbUser.uid,
            email: cleanEmail,
            fullName: cleanName,
            emailVerified: isEmailVerified,
            role: isSuper ? 'admin' : 'user',
            preferredClass: prev?.preferredClass || 10,
            photoURL: fbUser.photoURL || undefined,
            createdAt: realCreatedAt,
            lastActiveAt: realLastSignInAt,
            authProvider: provider,
          };
        });

        const syncKey = `${fbUser.uid}:${isEmailVerified ? '1' : '0'}`;
        if (syncedFirebaseUidRef.current !== syncKey) {
          syncedFirebaseUidRef.current = syncKey;
          fetchFirestoreUserProfile(fbUser.uid)
            .catch(() => null)
            .then((fsProfile) => {
              const effectiveClass = (Number(fsProfile?.preferredClass) ||
                selectedClass ||
                10) as ClassNumber;
              const effectiveStream = fsProfile?.preferredStream
                ? String(fsProfile.preferredStream)
                : undefined;

              if (fsProfile?.preferredClass) {
                setSelectedClass(effectiveClass);
              }

              return syncFirebaseUserWithBackend(
                fbUser,
                effectiveClass,
                effectiveStream
              ).then((serverAcct) => ({ fsProfile, serverAcct }));
            })
            .then(({ fsProfile, serverAcct }) => {
              setCurrentUser((prev) => {
                if (!prev || prev.id !== fbUser.uid) return prev;
                const savedName = fsProfile?.displayName
                  ? String(fsProfile.displayName)
                  : undefined;
                const savedClass = fsProfile?.preferredClass
                  ? (Number(fsProfile.preferredClass) as ClassNumber)
                  : undefined;
                const resolvedPlan: 'free' | 'premium' = serverAcct
                  ? isAccountPremium(serverAcct)
                    ? 'premium'
                    : 'free'
                  : isAccountPremium(fsProfile as Partial<UserAccount>)
                  ? 'premium'
                  : prev.plan === 'premium'
                  ? 'premium'
                  : 'free';
                const resolvedStatus =
                  resolvedPlan === 'premium' ? 'active' : 'inactive';
                return {
                  ...prev,
                  ...(serverAcct || {}),
                  plan: resolvedPlan,
                  subscriptionPlan: resolvedPlan,
                  subscriptionStatus: resolvedStatus,
                  emailVerified: Boolean(
                    fbUser.emailVerified || serverAcct?.emailVerified || isSuper
                  ),
                  fullName:
                    savedName ||
                    prev.fullName ||
                    serverAcct?.fullName ||
                    cleanName,
                  preferredClass:
                    savedClass ||
                    prev.preferredClass ||
                    serverAcct?.preferredClass ||
                    10,
                  preferredStream:
                    fsProfile?.preferredStream ||
                    prev.preferredStream ||
                    serverAcct?.preferredStream,
                  targetExam:
                    fsProfile?.targetExam ||
                    prev.targetExam ||
                    serverAcct?.targetExam,
                  schoolName:
                    fsProfile?.schoolName ||
                    prev.schoolName ||
                    serverAcct?.schoolName,
                  bio: fsProfile?.bio || prev.bio || serverAcct?.bio,
                  learningGoals:
                    fsProfile?.learningGoals ||
                    prev.learningGoals ||
                    serverAcct?.learningGoals,
                  unlockedArgonCredits:
                    typeof fsProfile?.unlockedArgonCredits === 'number'
                      ? fsProfile.unlockedArgonCredits
                      : prev.unlockedArgonCredits ??
                        serverAcct?.unlockedArgonCredits,
                  email: serverAcct?.email || prev.email || cleanEmail,
                  role: isSuper
                    ? 'admin'
                    : isEmailVerified &&
                      (fsProfile?.role === 'admin' ||
                        serverAcct?.role === 'admin' ||
                        prev.role === 'admin')
                    ? 'admin'
                    : 'user',
                };
              });
              setIsPlanResolved(true);
            })
            .catch(() => {
              setIsPlanResolved(true);
            });
        }
      } else {
        setIsAuthResolving(false);
        syncedFirebaseUidRef.current = null;
        firestoreHydratedForUidRef.current = null;
        setCurrentUser((prev) => {
          if (
            prev &&
            prev.emailVerified === true &&
            typeof prev.authToken === 'string' &&
            prev.authToken.startsWith('ssh1.')
          ) {
            return prev;
          }
          setIsPlanResolved(false);
          return null;
        });
      }
    });
    return () => unsub();
  }, [isAuthResolving]);

  // Subscribe to Cloud Firestore profile & chat messages when authenticated with Firebase
  useEffect(() => {
    if (
      !currentUser?.id ||
      !auth.currentUser ||
      auth.currentUser.uid !== currentUser.id
    ) {
      return;
    }
    const uid = currentUser.id;
    const isSuper =
      (currentUser.email || '').trim().toLowerCase() ===
      DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();

    const unsubProfile = subscribeToFirestoreUserProfile(uid, (data) => {
      const isInitialHydration = firestoreHydratedForUidRef.current !== uid;
      firestoreHydratedForUidRef.current = uid;
      if (isInitialHydration && data.preferredClass) {
        setSelectedClass((prev) =>
          prev === data.preferredClass ? prev : data.preferredClass!
        );
      }
      setCurrentUser((prev) => {
        if (!prev || prev.id !== uid) return prev;
        const nextRole: UserRole = isSuper
          ? 'admin'
          : data.role || prev.role || 'user';
        const hasExplicitPlan = data.plan === 'premium' || data.plan === 'free';
        const nextPlan = hasExplicitPlan
          ? data.plan === 'premium' && data.subscriptionStatus !== 'expired'
            ? 'premium'
            : 'free'
          : prev.plan || prev.subscriptionPlan;
        const nextStatus = hasExplicitPlan
          ? nextPlan === 'premium'
            ? 'active'
            : 'inactive'
          : prev.subscriptionStatus;
        return {
          ...prev,
          fullName: data.displayName || prev.fullName,
          preferredClass: data.preferredClass || prev.preferredClass,
          preferredStream: data.preferredStream ?? prev.preferredStream,
          targetExam: data.targetExam ?? prev.targetExam,
          schoolName: data.schoolName ?? prev.schoolName,
          bio: data.bio ?? prev.bio,
          learningGoals: data.learningGoals ?? prev.learningGoals,
          unlockedArgonCredits:
            typeof data.unlockedArgonCredits === 'number'
              ? data.unlockedArgonCredits
              : prev.unlockedArgonCredits,
          role: nextRole,
          ...(nextPlan ? { plan: nextPlan, subscriptionPlan: nextPlan } : {}),
          ...(nextStatus ? { subscriptionStatus: nextStatus } : {}),
        };
      });
      if (data.plan === 'premium' || data.plan === 'free') {
        setIsPlanResolved(true);
      }
      if (Array.isArray(data.bookmarkedChapterIds) && data.bookmarkedChapterIds.length > 0) {
        setBookmarkedChapterIds((prev) =>
          Array.from(new Set([...data.bookmarkedChapterIds!, ...prev]))
        );
      }
      if (Array.isArray(data.completedChapterIds) && data.completedChapterIds.length > 0) {
        setCompletedChapterIds((prev) =>
          Array.from(new Set([...data.completedChapterIds!, ...prev]))
        );
      }
      if (Array.isArray(data.readTopicIds) && data.readTopicIds.length > 0) {
        setReadTopicIds((prev) =>
          Array.from(new Set([...data.readTopicIds!, ...prev]))
        );
      }
    });

    const unsubChat = subscribeToFirestoreChatMessages(uid, (msgs) => {
      setChatMessages((prev) =>
        JSON.stringify(prev) === JSON.stringify(msgs) ? prev : msgs
      );
    });

    return () => {
      unsubProfile();
      unsubChat();
    };
  }, [activeUserId]);

  // Persist currentUser to localStorage whenever it updates
  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(
          STORAGE_KEYS.currentUser,
          JSON.stringify(currentUser)
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.currentUser);
      }
    } catch {}
  }, [currentUser]);

  // Reload isolated user state ONLY when switching between Student Account IDs
  useEffect(() => {
    if (activeUserId === 'unauthenticated' || isLoggingOutRef.current) {
      loadedForUserIdRef.current = 'unauthenticated';
      return;
    }
    setCustomChapters(
      loadJson<ChapterData[]>(
        scopedKey(STORAGE_KEYS.customChapters, activeUserId),
        []
      )
    );
    setBookmarkedChapterIds(
      loadJson<string[]>(
        scopedKey(STORAGE_KEYS.bookmarkedChapters, activeUserId),
        []
      )
    );
    setCompletedChapterIds(
      loadJson<string[]>(
        scopedKey(STORAGE_KEYS.completedChapters, activeUserId),
        []
      )
    );
    setReadTopicIds(
      loadJson<string[]>(scopedKey(STORAGE_KEYS.readTopics, activeUserId), [])
    );
    setRecentChapterIds(
      loadJson<string[]>(
        scopedKey(STORAGE_KEYS.recentChapters, activeUserId),
        ['c6-math-ch1', 'c6-math-ch5', 'c10-sci-ch1']
      )
    );
    setQuizAttempts(
      loadJson<QuizAttempt[]>(
        scopedKey(STORAGE_KEYS.quizAttempts, activeUserId),
        []
      )
    );
    setRecentQuizQuestionIds(
      loadJson<string[]>(
        scopedKey(STORAGE_KEYS.recentQuizQuestionIds, activeUserId),
        []
      )
    );
    setCustomQuestions(
      loadJson<QuizQuestion[]>(
        scopedKey(STORAGE_KEYS.customQuestions, activeUserId),
        []
      )
    );
    setCustomFlashcards(
      loadJson<FlashcardItem[]>(
        scopedKey(STORAGE_KEYS.customFlashcards, activeUserId),
        []
      )
    );
    setFlashcardStatuses(
      loadJson(scopedKey(STORAGE_KEYS.flashcardStatuses, activeUserId), {})
    );
    setFlashcardSm2States(
      loadJson(scopedKey(STORAGE_KEYS.flashcardSm2, activeUserId), {})
    );
    setStudyTasks(
      loadJson<StudyTask[]>(
        scopedKey(STORAGE_KEYS.studyTasks, activeUserId),
        []
      )
    );
    setDailyGoalMinutes(
      loadJson<number>(scopedKey(STORAGE_KEYS.dailyGoalMins, activeUserId), 60)
    );
    setExamDate(
      loadJson<string>(scopedKey(STORAGE_KEYS.examDate, activeUserId), '')
    );
    setTimetableSlots(
      loadJson<TimetableSlot[]>(scopedKey(STORAGE_KEYS.timetable, activeUserId), [
        {
          id: 'tt-default-1',
          day: 'Monday',
          startTime: '17:00',
          endTime: '18:00',
          subject: 'Mathematics',
          topicOrGoal: 'Ganita Prakash Chapter 1 & 2 Revision',
        },
      ])
    );
    setSavedAiItems(
      loadJson<AiGeneratedStudyItem[]>(
        scopedKey(STORAGE_KEYS.aiStudyLibrary, activeUserId),
        []
      )
    );
    setChatMessages(
      loadJson<ChatMessageItem[]>(
        scopedKey(STORAGE_KEYS.chatMessages, activeUserId),
        []
      )
    );
    setDailyUsageState(
      ensureCurrentDayUsageState(
        loadJson<DailyUsageState | null>(
          scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
          null
        ),
        activeUserId
      )
    );
    setRpgProfile(
      ensureCurrentDailyMissions(
        loadJson<UserRpgProfile>(
          scopedKey(STORAGE_KEYS.rpgProfile, activeUserId),
          createInitialRpgProfile(activeUserId)
        )
      )
    );
    setSavedPapers(
      loadJson<GeneratedQuestionPaper[]>(
        scopedKey(STORAGE_KEYS.savedPapers, activeUserId),
        []
      )
    );
    setPaperAttempts(
      loadJson<QuestionPaperAttempt[]>(
        scopedKey(STORAGE_KEYS.paperAttempts, activeUserId),
        []
      )
    );
    setAnswerEvaluations(
      loadJson<AnswerEvaluationRecord[]>(
        scopedKey(STORAGE_KEYS.answerEvaluations, activeUserId),
        []
      )
    );
    loadedForUserIdRef.current = activeUserId;
  }, [activeUserId]);

  // Load IndexedDB Offline materials & pending sync queue for active user
  const refreshOfflineStorageState = async (uid: string) => {
    if (!uid || uid === 'unauthenticated') {
      setOfflineItems([]);
      setPendingSyncCount(0);
      return;
    }
    const [items, pending] = await Promise.all([
      listOfflineMaterialsForUser(uid),
      listPendingOfflineSyncActions(uid),
    ]);
    setOfflineItems(items);
    setPendingSyncCount(pending.length);
  };

  useEffect(() => {
    refreshOfflineStorageState(activeUserId);
  }, [activeUserId]);

  const isUserPremium = isAccountPremium(currentUser);

  const handleWatchAdReward = () => {
    setDailyUsageState((prev) => {
      const updated = applyRewardedAdBonus(prev, 'all');
      try {
        window.localStorage.setItem(
          scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
          JSON.stringify(updated)
        );
      } catch {}
      if (currentUser?.id && currentUser.id !== 'unauthenticated') {
        saveDailyUsageToFirestore(currentUser.id, updated).catch(() => {});
      }
      return updated;
    });
  };

  const handleConsumeQuota = async (
    feature: 'notes' | 'quiz' | 'flashcards' | 'chat' | 'paper' | 'evaluator'
  ): Promise<{ allowed: boolean; reason?: string; usage?: DailyUsageState }> => {
    const activeLimits = isUserPremium
      ? PLANNED_PREMIUM_DAILY_USAGE_LIMITS
      : DEFAULT_DAILY_USAGE_LIMITS;
    const normalizedCurrent = ensureCurrentDayUsageState(
      dailyUsageState,
      activeUserId
    );
    const localCheck = evaluateDailyQuota(
      normalizedCurrent,
      activeLimits,
      feature as MeteredQuotaFeature
    );

    if (!localCheck.allowed) {
      return {
        allowed: false,
        reason: localCheck.reason || localCheck.reasonIfBlocked,
        usage: normalizedCurrent,
      };
    }

    let nextState = recordAiGenerationUsage(
      normalizedCurrent,
      feature as MeteredQuotaFeature
    );

    if (isOnline) {
      try {
        const token = await getAdminBearerToken();
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch('/api/quota/consume', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            userId: activeUserId,
            feature,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data?.usage) {
            const serverSynced = ensureCurrentDayUsageState(
              data.usage,
              activeUserId
            );
            setDailyUsageState(serverSynced);
            try {
              window.localStorage.setItem(
                scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
                JSON.stringify(serverSynced)
              );
            } catch {}
          }
          return {
            allowed: false,
            reason:
              data?.message ||
              data?.error ||
              localCheck.reason ||
              `Daily ${feature} limit reached.`,
            usage: data?.usage,
          };
        }
        if (data?.usage) {
          const incoming = ensureCurrentDayUsageState(
            data.usage,
            activeUserId
          );
          nextState = {
            ...nextState,
            ...incoming,
            notesUsed: Math.max(nextState.notesUsed || 0, incoming.notesUsed || 0),
            quizUsed: Math.max(nextState.quizUsed || 0, incoming.quizUsed || 0),
            flashcardsUsed: Math.max(
              nextState.flashcardsUsed || 0,
              incoming.flashcardsUsed || 0
            ),
            chatUsed: Math.max(nextState.chatUsed || 0, incoming.chatUsed || 0),
            searchGroundingUsed: Math.max(
              nextState.searchGroundingUsed || 0,
              incoming.searchGroundingUsed || 0
            ),
            paperUsed: Math.max(nextState.paperUsed || 0, incoming.paperUsed || 0),
            evaluatorUsed: Math.max(
              nextState.evaluatorUsed || 0,
              incoming.evaluatorUsed || 0
            ),
          };
        }
      } catch {
        // Offline or transient network error — keep local increment
      }
    }

    setDailyUsageState(nextState);
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
        JSON.stringify(nextState)
      );
    } catch {}
    if (currentUser?.id && currentUser.id !== 'unauthenticated') {
      saveDailyUsageToFirestore(currentUser.id, nextState).catch(() => {});
    }

    return { allowed: true, usage: nextState };
  };

  // Sync RPG profile, Saved Question Papers, Paper Attempts, Answer Evaluations & Study Data from server & Firestore
  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'unauthenticated' || !isOnline || isLoggingOutRef.current) return;
    let cancelled = false;

    const applyStudyDataSnapshot = (sd: Record<string, any>) => {
      if (Array.isArray(sd.bookmarkedChapterIds) && sd.bookmarkedChapterIds.length > 0) {
        setBookmarkedChapterIds((prev) => Array.from(new Set([...sd.bookmarkedChapterIds, ...prev])));
      }
      if (Array.isArray(sd.completedChapterIds) && sd.completedChapterIds.length > 0) {
        setCompletedChapterIds((prev) => Array.from(new Set([...sd.completedChapterIds, ...prev])));
      }
      if (Array.isArray(sd.readTopicIds) && sd.readTopicIds.length > 0) {
        setReadTopicIds((prev) => Array.from(new Set([...sd.readTopicIds, ...prev])));
      }
      if (Array.isArray(sd.quizAttempts) && sd.quizAttempts.length > 0) {
        setQuizAttempts((prev) => {
          const map = new Map<string, QuizAttempt>();
          for (const a of sd.quizAttempts) map.set(a.id, a);
          for (const a of prev) map.set(a.id, a);
          return Array.from(map.values());
        });
      }
      if (Array.isArray(sd.studyTasks) && sd.studyTasks.length > 0) {
        setStudyTasks((prev) => {
          const map = new Map<string, StudyTask>();
          for (const t of sd.studyTasks) map.set(t.id, t);
          for (const t of prev) map.set(t.id, t);
          return Array.from(map.values());
        });
      }
      if (sd.flashcardStatuses && typeof sd.flashcardStatuses === 'object' && Object.keys(sd.flashcardStatuses).length > 0) {
        setFlashcardStatuses((prev) => ({ ...sd.flashcardStatuses, ...prev }));
      }
      if (sd.flashcardSm2States && typeof sd.flashcardSm2States === 'object' && Object.keys(sd.flashcardSm2States).length > 0) {
        setFlashcardSm2States((prev) => ({ ...sd.flashcardSm2States, ...prev }));
      }
      if (Array.isArray(sd.timetableSlots) && sd.timetableSlots.length > 0) {
        setTimetableSlots(sd.timetableSlots);
      }
      if (typeof sd.dailyGoalMinutes === 'number') {
        setDailyGoalMinutes(sd.dailyGoalMinutes);
      }
      if (sd.examDate) {
        setExamDate(sd.examDate);
      }
      if (Array.isArray(sd.savedAiItems) && sd.savedAiItems.length > 0) {
        setSavedAiItems((prev) => {
          const map = new Map<string, AiGeneratedStudyItem>();
          for (const item of sd.savedAiItems) map.set(item.id, item);
          for (const item of prev) map.set(item.id, item);
          return Array.from(map.values());
        });
      }
      if (Array.isArray(sd.chatMessages) && sd.chatMessages.length > 0) {
        setChatMessages((prev) => (prev.length >= sd.chatMessages.length ? prev : sd.chatMessages));
      }
      if (Array.isArray(sd.customChapters) && sd.customChapters.length > 0) {
        setCustomChapters((prev) => {
          const map = new Map<string, ChapterData>();
          for (const ch of sd.customChapters) map.set(ch.id, ch);
          for (const ch of prev) map.set(ch.id, ch);
          return Array.from(map.values());
        });
      }
    };

    const mergeUsageStates = (prev: DailyUsageState, incomingRaw: any, uid: string): DailyUsageState => {
      const incoming = ensureCurrentDayUsageState(incomingRaw, uid);
      if (prev.dateKey !== incoming.dateKey) return incoming;
      return {
        ...prev,
        ...incoming,
        notesUsed: Math.max(prev.notesUsed || 0, incoming.notesUsed || 0),
        quizUsed: Math.max(prev.quizUsed || 0, incoming.quizUsed || 0),
        flashcardsUsed: Math.max(prev.flashcardsUsed || 0, incoming.flashcardsUsed || 0),
        chatUsed: Math.max(prev.chatUsed || 0, incoming.chatUsed || 0),
        searchGroundingUsed: Math.max(prev.searchGroundingUsed || 0, incoming.searchGroundingUsed || 0),
        paperUsed: Math.max(prev.paperUsed || 0, incoming.paperUsed || 0),
        evaluatorUsed: Math.max(prev.evaluatorUsed || 0, incoming.evaluatorUsed || 0),
        bonusNotesEarned: Math.max(prev.bonusNotesEarned || 0, incoming.bonusNotesEarned || 0),
        bonusQuizEarned: Math.max(prev.bonusQuizEarned || 0, incoming.bonusQuizEarned || 0),
        bonusFlashcardsEarned: Math.max(prev.bonusFlashcardsEarned || 0, incoming.bonusFlashcardsEarned || 0),
        rewardedAdWatchCountToday: Math.max(
          prev.rewardedAdWatchCountToday || 0,
          incoming.rewardedAdWatchCountToday || 0
        ),
      };
    };

    const syncFromBackend = async () => {
      const uid = currentUser.id;
      const token = await getAdminBearerToken();
      if (cancelled) return;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      const [
        studyDataRes,
        papersRes,
        evalsRes,
        firestoreTasks,
        firestoreProfile,
        firestoreStudyData,
        firestoreRpg,
        firestoreUsage,
      ] = await Promise.all([
        token ? fetch('/api/user/study-data', { headers }).catch(() => null) : Promise.resolve(null),
        token ? fetch('/api/papers', { headers }).catch(() => null) : Promise.resolve(null),
        token ? fetch('/api/evaluator/history', { headers }).catch(() => null) : Promise.resolve(null),
        auth.currentUser ? fetchStudyTasksFromFirestore(uid).catch(() => []) : Promise.resolve([]),
        auth.currentUser ? fetchFirestoreUserProfile(uid).catch(() => null) : Promise.resolve(null),
        auth.currentUser ? fetchStudyDataFromFirestore(uid).catch(() => null) : Promise.resolve(null),
        auth.currentUser ? fetchRpgProfileFromFirestore(uid).catch(() => null) : Promise.resolve(null),
        auth.currentUser ? fetchDailyUsageFromFirestore(uid).catch(() => null) : Promise.resolve(null),
      ]);

      if (cancelled) return;

      if (studyDataRes && studyDataRes.ok) {
        const data = await studyDataRes.json().catch(() => null);
        if (data?.studyData) {
          applyStudyDataSnapshot(data.studyData);
        }
        if (data?.rpgProfile) {
          setRpgProfile((prev) => {
            const incoming = ensureCurrentDailyMissions(data.rpgProfile);
            return incoming.totalXp >= prev.totalXp ? incoming : prev;
          });
        }
        if (data?.usage) {
          setDailyUsageState((prev) => mergeUsageStates(prev, data.usage, uid));
        }
      }

      if (firestoreStudyData) {
        applyStudyDataSnapshot(firestoreStudyData);
      }

      if (firestoreRpg && typeof firestoreRpg.totalXp === 'number') {
        setRpgProfile((prev) => {
          const incoming = ensureCurrentDailyMissions(firestoreRpg as any);
          return incoming.totalXp >= prev.totalXp ? incoming : prev;
        });
      }

      if (firestoreUsage) {
        setDailyUsageState((prev) => mergeUsageStates(prev, firestoreUsage, uid));
      }

      if (Array.isArray(firestoreTasks) && firestoreTasks.length > 0) {
        setStudyTasks((prev) => {
          const map = new Map<string, StudyTask>();
          for (const t of firestoreTasks) map.set(t.id, t);
          for (const t of prev) map.set(t.id, t);
          return Array.from(map.values());
        });
      }

      if (firestoreProfile) {
        if (firestoreProfile.preferredClass) {
          setSelectedClass(firestoreProfile.preferredClass);
        }
        setCurrentUser((prev) => {
          if (!prev || prev.id !== uid) return prev;
          return {
            ...prev,
            fullName: firestoreProfile.displayName || prev.fullName,
            preferredClass: firestoreProfile.preferredClass || prev.preferredClass,
            preferredStream: firestoreProfile.preferredStream ?? prev.preferredStream,
            targetExam: firestoreProfile.targetExam ?? prev.targetExam,
            schoolName: firestoreProfile.schoolName ?? prev.schoolName,
            bio: firestoreProfile.bio ?? prev.bio,
            learningGoals: firestoreProfile.learningGoals ?? prev.learningGoals,
            unlockedArgonCredits:
              typeof firestoreProfile.unlockedArgonCredits === 'number'
                ? firestoreProfile.unlockedArgonCredits
                : prev.unlockedArgonCredits,
          };
        });
        if (Array.isArray(firestoreProfile.bookmarkedChapterIds) && firestoreProfile.bookmarkedChapterIds.length > 0) {
          setBookmarkedChapterIds((prev) => Array.from(new Set([...firestoreProfile.bookmarkedChapterIds!, ...prev])));
        }
        if (Array.isArray(firestoreProfile.completedChapterIds) && firestoreProfile.completedChapterIds.length > 0) {
          setCompletedChapterIds((prev) => Array.from(new Set([...firestoreProfile.completedChapterIds!, ...prev])));
        }
        if (Array.isArray(firestoreProfile.readTopicIds) && firestoreProfile.readTopicIds.length > 0) {
          setReadTopicIds((prev) => Array.from(new Set([...firestoreProfile.readTopicIds!, ...prev])));
        }
      }

      if (papersRes && papersRes.ok) {
        const data = await papersRes.json().catch(() => null);
        if (Array.isArray(data?.papers) && data.papers.length > 0) {
          setSavedPapers(data.papers);
        }
        if (Array.isArray(data?.attempts) && data.attempts.length > 0) {
          setPaperAttempts(data.attempts);
        }
      }

      if (evalsRes && evalsRes.ok) {
        const data = await evalsRes.json().catch(() => null);
        if (Array.isArray(data?.evaluations) && data.evaluations.length > 0) {
          setAnswerEvaluations(data.evaluations);
        }
      }

      firestoreHydratedForUidRef.current = uid;
    };

    syncFromBackend();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, currentUser?.authToken, isOnline]);

  // Debounced persistence: synchronize user study progress, RPG, usage credits & planner to Cloud Firestore + backend store
  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      !currentUser?.id ||
      currentUser.id === 'unauthenticated' ||
      !isOnline ||
      firestoreHydratedForUidRef.current !== currentUser.id
    ) {
      return;
    }
    const uid = currentUser.id;
    const studyPayload = {
      bookmarkedChapterIds,
      completedChapterIds,
      readTopicIds,
      recentChapterIds,
      quizAttempts,
      recentQuizQuestionIds,
      customQuestions,
      customFlashcards,
      flashcardStatuses,
      flashcardSm2States,
      studyTasks,
      dailyGoalMinutes,
      examDate,
      timetableSlots,
      savedAiItems,
      chatMessages,
      customChapters,
    };

    const timer = setTimeout(async () => {
      if (isLoggingOutRef.current) return;
      saveStudyDataToFirestore(uid, studyPayload).catch(() => {});
      saveRpgProfileToFirestore(uid, rpgProfile).catch(() => {});
      saveDailyUsageToFirestore(uid, dailyUsageState).catch(() => {});

      try {
        const token = await getAdminBearerToken();
        if (!token) return;
        await fetch('/api/user/study-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(studyPayload),
        });
      } catch {}
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    currentUser?.id,
    bookmarkedChapterIds,
    completedChapterIds,
    readTopicIds,
    quizAttempts,
    studyTasks,
    flashcardStatuses,
    flashcardSm2States,
    timetableSlots,
    dailyGoalMinutes,
    examDate,
    savedAiItems,
    chatMessages,
    customChapters,
    rpgProfile,
    dailyUsageState,
  ]);

  // Fetch server-authoritative daily usage & subscription status without overwriting higher local/Firestore credits
  useEffect(() => {
    if (!activeUserId || activeUserId === 'unauthenticated' || !currentUser?.id) return;
    let cancelled = false;
    getAdminBearerToken().then((token) => {
      if (cancelled) return;
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      fetch(`/api/usage/${encodeURIComponent(activeUserId)}`, { headers })
      .then((res) => {
        if ((res.status === 401 || res.status === 403) && !auth.currentUser) {
          setCurrentUser(null);
          setIsPlanResolved(false);
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (cancelled || !data) return;
        if (data.usage) {
          setDailyUsageState((prev) => {
            const incoming = ensureCurrentDayUsageState(data.usage, activeUserId);
            if (prev.dateKey !== incoming.dateKey) return incoming;
            return {
              ...prev,
              ...incoming,
              notesUsed: Math.max(prev.notesUsed || 0, incoming.notesUsed || 0),
              quizUsed: Math.max(prev.quizUsed || 0, incoming.quizUsed || 0),
              flashcardsUsed: Math.max(prev.flashcardsUsed || 0, incoming.flashcardsUsed || 0),
              chatUsed: Math.max(prev.chatUsed || 0, incoming.chatUsed || 0),
              searchGroundingUsed: Math.max(prev.searchGroundingUsed || 0, incoming.searchGroundingUsed || 0),
              paperUsed: Math.max(prev.paperUsed || 0, incoming.paperUsed || 0),
              evaluatorUsed: Math.max(prev.evaluatorUsed || 0, incoming.evaluatorUsed || 0),
              bonusNotesEarned: Math.max(prev.bonusNotesEarned || 0, incoming.bonusNotesEarned || 0),
              bonusQuizEarned: Math.max(prev.bonusQuizEarned || 0, incoming.bonusQuizEarned || 0),
              bonusFlashcardsEarned: Math.max(prev.bonusFlashcardsEarned || 0, incoming.bonusFlashcardsEarned || 0),
              rewardedAdWatchCountToday: Math.max(
                prev.rewardedAdWatchCountToday || 0,
                incoming.rewardedAdWatchCountToday || 0
              ),
            };
          });
        }
        if (data.subscription && currentUser?.id) {
          setCurrentUser((prev) => {
            if (!prev || prev.id !== currentUser.id) return prev;
            const nextPlan =
              data.subscription.plan === 'premium' &&
              data.subscription.subscriptionStatus === 'active'
                ? 'premium'
                : 'free';
            const nextStatus = data.subscription.subscriptionStatus || 'inactive';
            if (
              prev.plan === nextPlan &&
              prev.subscriptionPlan === nextPlan &&
              prev.subscriptionStatus === nextStatus
            ) {
              return prev;
            }
            return {
              ...prev,
              plan: nextPlan,
              subscriptionPlan: nextPlan,
              subscriptionStatus: nextStatus,
            };
          });
          setIsPlanResolved(true);
        } else {
          setIsPlanResolved(true);
        }
      })
      .catch(() => {
        setIsPlanResolved(true);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [activeUserId, currentUser?.id, currentUser?.authToken, activeRoute]);

  // Sync user progress to Cloud Firestore when authenticated with Firebase (only after initial Firestore hydration)
  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      !currentUser?.id ||
      !auth.currentUser ||
      auth.currentUser.uid !== currentUser.id ||
      firestoreHydratedForUidRef.current !== currentUser.id
    ) {
      return;
    }
    const learnedFlashcardIds = Object.entries(flashcardStatuses)
      .filter(([, status]) => status === 'learned')
      .map(([id]) => id);

    syncUserProgressToFirestore({
      uid: currentUser.id,
      displayName: currentUser.fullName || 'Student',
      preferredClass: selectedClass,
      bookmarkedChapterIds,
      completedChapterIds,
      readTopicIds,
      learnedFlashcardIds,
    }).catch(() => {});
  }, [
    activeUserId,
    currentUser?.fullName,
    selectedClass,
    bookmarkedChapterIds,
    completedChapterIds,
    readTopicIds,
    flashcardStatuses,
  ]);

  // Background Web Notifications API Scheduler for Study Planner Tasks
  useEffect(() => {
    if (!currentUser) return;
    const checkDueTasks = () => {
      const now = new Date();
      const nowDateStr = now.toISOString().slice(0, 10);
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const nowTimeStr = `${hh}:${mm}`;

      const dueNow = findDueStudyTasksForNotification(
        studyTasks,
        nowDateStr,
        nowTimeStr,
        notifiedTaskIdsRef.current
      );

      if (dueNow.length > 0) {
        const firstDue = dueNow[0];
        notifiedTaskIdsRef.current.add(firstDue.id);
        const alertTitle = `Study Session Due: ${firstDue.title}`;
        const alertBody = `Class ${firstDue.classNum} · ${firstDue.durationMinutes} mins (${firstDue.priority} Priority) — Scheduled for ${firstDue.dueDate}${firstDue.dueTime ? ` at ${firstDue.dueTime}` : ''}.`;

        triggerBrowserStudyNotification(alertTitle, alertBody, `task-${firstDue.id}`);
        setActiveReminderAlert({
          title: alertTitle,
          body: alertBody,
          taskId: firstDue.id,
        });
      }
    };

    checkDueTasks();
    const timer = window.setInterval(checkDueTasks, 20000);
    return () => window.clearInterval(timer);
  }, [studyTasks, currentUser]);

  // Sync changes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.darkMode, JSON.stringify(darkMode));
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.selectedClass,
        JSON.stringify(selectedClass)
      );
    } catch {}
  }, [selectedClass]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.customChapters, activeUserId),
        JSON.stringify(customChapters)
      );
    } catch {}
  }, [customChapters, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.bookmarkedChapters, activeUserId),
        JSON.stringify(bookmarkedChapterIds)
      );
    } catch {}
  }, [bookmarkedChapterIds, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.completedChapters, activeUserId),
        JSON.stringify(completedChapterIds)
      );
    } catch {}
  }, [completedChapterIds, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.readTopics, activeUserId),
        JSON.stringify(readTopicIds)
      );
    } catch {}
  }, [readTopicIds, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.recentChapters, activeUserId),
        JSON.stringify(recentChapterIds)
      );
    } catch {}
  }, [recentChapterIds, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.quizAttempts, activeUserId),
        JSON.stringify(quizAttempts)
      );
    } catch {}
  }, [quizAttempts, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.recentQuizQuestionIds, activeUserId),
        JSON.stringify(recentQuizQuestionIds)
      );
    } catch {}
  }, [recentQuizQuestionIds, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.customQuestions, activeUserId),
        JSON.stringify(customQuestions)
      );
    } catch {}
  }, [customQuestions, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.customFlashcards, activeUserId),
        JSON.stringify(customFlashcards)
      );
    } catch {}
  }, [customFlashcards, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.flashcardStatuses, activeUserId),
        JSON.stringify(flashcardStatuses)
      );
    } catch {}
  }, [flashcardStatuses, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.flashcardSm2, activeUserId),
        JSON.stringify(flashcardSm2States)
      );
    } catch {}
  }, [flashcardSm2States, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.studyTasks, activeUserId),
        JSON.stringify(studyTasks)
      );
    } catch {}
  }, [studyTasks, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.dailyGoalMins, activeUserId),
        JSON.stringify(dailyGoalMinutes)
      );
    } catch {}
  }, [dailyGoalMinutes, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.examDate, activeUserId),
        JSON.stringify(examDate)
      );
    } catch {}
  }, [examDate, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.timetable, activeUserId),
        JSON.stringify(timetableSlots)
      );
    } catch {}
  }, [timetableSlots, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.aiStudyLibrary, activeUserId),
        JSON.stringify(savedAiItems)
      );
    } catch {}
  }, [savedAiItems, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.chatMessages, activeUserId),
        JSON.stringify(chatMessages)
      );
    } catch {}
  }, [chatMessages, activeUserId]);

  useEffect(() => {
    if (isLoggingOutRef.current) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.dailyUsage, activeUserId),
        JSON.stringify(dailyUsageState)
      );
    } catch {}
  }, [dailyUsageState, activeUserId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.errorReports,
        JSON.stringify(errorReports)
      );
    } catch {}
  }, [errorReports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.adConfig, JSON.stringify(adConfig));
    } catch {}
  }, [adConfig]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.rpgProfile, activeUserId),
        JSON.stringify(rpgProfile)
      );
    } catch {}
  }, [rpgProfile, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.savedPapers, activeUserId),
        JSON.stringify(savedPapers)
      );
    } catch {}
  }, [savedPapers, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.paperAttempts, activeUserId),
        JSON.stringify(paperAttempts)
      );
    } catch {}
  }, [paperAttempts, activeUserId]);

  useEffect(() => {
    if (
      isLoggingOutRef.current ||
      activeUserId === 'unauthenticated' ||
      loadedForUserIdRef.current !== activeUserId
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        scopedKey(STORAGE_KEYS.answerEvaluations, activeUserId),
        JSON.stringify(answerEvaluations)
      );
    } catch {}
  }, [answerEvaluations, activeUserId]);

  // Combined Chapters across all Classes 6–12 and all 16 Subjects
  const allChapters = useMemo(() => {
    const customMap = new Map(customChapters.map((c) => [c.id, c]));
    const mergedInitial = COMPLETE_BASE_CHAPTERS.map((initCh) =>
      customMap.has(initCh.id) ? customMap.get(initCh.id)! : initCh
    );
    const purelyCustom = customChapters.filter(
      (c) => !COMPLETE_BASE_CHAPTERS.some((ic) => ic.id === c.id)
    );
    return [...mergedInitial, ...purelyCustom];
  }, [customChapters]);

  const completeChaptersCount = useMemo(
    () => allChapters.filter((ch) => isChapterEligibleForAds(ch)).length,
    [allChapters]
  );

  // Ensure selectedSubjectId and selectedChapterId are valid whenever selectedClass or selectedSubjectId changes
  useEffect(() => {
    const validSubjects = SUBJECTS.filter((s) => s.classes.includes(selectedClass));
    const effectiveSubjectId =
      validSubjects.some((s) => s.id === selectedSubjectId) || !validSubjects[0]
        ? selectedSubjectId
        : validSubjects[0].id;
    if (effectiveSubjectId !== selectedSubjectId) {
      setSelectedSubjectId(effectiveSubjectId);
    }
    const matchingChapters = allChapters
      .filter((ch) => ch.classNum === selectedClass && ch.subjectId === effectiveSubjectId)
      .sort((a, b) => a.chapterNumber - b.chapterNumber);
    if (
      selectedChapterId &&
      !matchingChapters.some((ch) => ch.id === selectedChapterId)
    ) {
      setSelectedChapterId(matchingChapters[0]?.id || null);
    }
  }, [selectedClass, selectedSubjectId, selectedChapterId, allChapters]);

  // Deep Multi-Category Question Pool generated lazily for active class/subject/chapter (and cached per chapter)
  const allQuestions = useMemo(() => {
    const combinedExplicit = [...INITIAL_QUIZ_QUESTIONS, ...customQuestions];
    const generatedBank: QuizQuestion[] = [];

    // Filter strictly to chapters belonging to selectedClass and selectedSubjectId
    const targetChapters = allChapters.filter(
      (ch) => ch.classNum === selectedClass && ch.subjectId === selectedSubjectId
    );

    const grouped = new Map<string, ChapterData[]>();
    for (const ch of targetChapters) {
      const key = `${ch.classNum}:${ch.subjectId}`;
      let list = grouped.get(key);
      if (!list) {
        list = [];
        grouped.set(key, list);
      }
      list.push(ch);
    }

    for (const ch of targetChapters) {
      const key = `${ch.classNum}:${ch.subjectId}`;
      const siblings = (grouped.get(key) || []).filter((s) => s.id !== ch.id);
      const chBank = buildChapterQuestionBank(ch, combinedExplicit, siblings);
      generatedBank.push(...chBank);
    }

    return generatedBank;
  }, [allChapters, customQuestions, selectedClass, selectedSubjectId, selectedChapterId]);

  // Enriched Flashcards across all chapters
  const allFlashcards = useMemo(() => {
    const explicitCards = [...INITIAL_FLASHCARDS, ...customFlashcards];
    const existingChapterSet = new Set(explicitCards.map((fc) => fc.chapterId));
    const derivedCards: FlashcardItem[] = [];

    for (const ch of allChapters) {
      if (existingChapterSet.has(ch.id)) continue;
      if (ch.definitions[0]) {
        derivedCards.push({
          id: `fc-auto-def-${ch.id}`,
          classNum: ch.classNum,
          subjectId: ch.subjectId,
          chapterId: ch.id,
          front: `Define "${ch.definitions[0].term}" (${ch.title}).`,
          back: ch.definitions[0].meaning,
          category: 'Definition',
        });
      }
      if (ch.formulas[0]) {
        derivedCards.push({
          id: `fc-auto-form-${ch.id}`,
          classNum: ch.classNum,
          subjectId: ch.subjectId,
          chapterId: ch.id,
          front: `State the key rule or formula for "${ch.formulas[0].name}" in ${ch.title}.`,
          back: `${ch.formulas[0].expression} — ${ch.formulas[0].symbols}`,
          category: 'Formula',
        });
      }
    }

    return [...explicitCards, ...derivedCards];
  }, [allChapters, customFlashcards]);

  // =========================================================================
  // STUDY RPG, QUESTION PAPER, OFFLINE MODE & AI ANSWER EVALUATOR HANDLERS
  // =========================================================================
  const handleRecordRpgEvent = async (
    eventType: RpgEventType,
    referenceId: string,
    metadata?: { questionsCount?: number; scorePercent?: number; flashcardsCount?: number; description?: string }
  ) => {
    if (!currentUser?.id || currentUser.id === 'unauthenticated') return;

    setRpgProfile((prev) => {
      const { updatedProfile } = applyRpgActivityEvent(prev, {
        eventType,
        referenceId,
        metadata,
      });
      return updatedProfile;
    });

    if (isOnline) {
      try {
        const token = await getAdminBearerToken();
        if (token) {
          const res = await fetch('/api/rpg/event', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ eventType, referenceId, metadata }),
          });
          if (res.ok) {
            const data = await res.json().catch(() => null);
            if (data?.profile) {
              setRpgProfile(ensureCurrentDailyMissions(data.profile));
            }
          }
        }
      } catch {}
    } else if (
      eventType === 'chapter_completed' ||
      eventType === 'topic_read' ||
      eventType === 'flashcard_session_completed'
    ) {
      await enqueueOfflineSyncAction({
        uid: currentUser.id,
        actionType:
          eventType === 'flashcard_session_completed'
            ? 'flashcard_reviewed'
            : eventType,
        payload: { eventType, referenceId, metadata },
      });
      await refreshOfflineStorageState(currentUser.id);
    }
  };

  const handleSavePaperToAccount = async (paper: GeneratedQuestionPaper) => {
    setSavedPapers((prev) => [
      paper,
      ...prev.filter((p) => p.id !== paper.id),
    ]);
    if (isOnline && currentUser?.id) {
      try {
        const token = await getAdminBearerToken();
        if (token) {
          await fetch('/api/papers/save', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ paper }),
          });
        }
      } catch {}
    }
  };

  const handleDeleteSavedPaper = async (paperId: string) => {
    setSavedPapers((prev) => prev.filter((p) => p.id !== paperId));
    if (isOnline && currentUser?.id) {
      try {
        const token = await getAdminBearerToken();
        if (token) {
          await fetch(`/api/papers/${encodeURIComponent(paperId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch {}
    }
  };

  const handleSubmitPaperAttempt = async (attempt: QuestionPaperAttempt) => {
    setPaperAttempts((prev) => [attempt, ...prev]);
    await handleRecordRpgEvent('question_paper_completed', attempt.id, {
      scorePercent: attempt.accuracyPercent,
      description: `Completed ${attempt.paperTitle} (${attempt.totalScoreObtained}/${attempt.totalMarks})`,
    });
    if (isOnline && currentUser?.id) {
      try {
        const token = await getAdminBearerToken();
        if (token) {
          const res = await fetch('/api/papers/attempt', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ attempt }),
          });
          if (res.ok) {
            const data = await res.json().catch(() => null);
            if (data?.rpg?.profile) {
              setRpgProfile(ensureCurrentDailyMissions(data.rpg.profile));
            }
          }
        }
      } catch {}
    } else if (currentUser?.id) {
      await enqueueOfflineSyncAction({
        uid: currentUser.id,
        actionType: 'paper_attempt',
        payload: { attempt },
      });
      await refreshOfflineStorageState(currentUser.id);
    }
  };

  const handleEvaluateDescriptiveQuestions = async (
    paper: GeneratedQuestionPaper,
    studentAnswers: Record<string, string>
  ): Promise<Record<string, { marksAwarded: number; feedback: string }>> => {
    const token = await getAdminBearerToken();
    const descriptiveItems = paper.questions
      .filter(
        (q) =>
          q.type === 'short_answer' ||
          q.type === 'long_answer' ||
          q.type === 'numerical'
      )
      .map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        maxMarks: q.marks,
        expectedAnswer: q.expectedAnswer,
        studentAnswer: studentAnswers[q.id] || '',
      }));

    if (descriptiveItems.length === 0) return {};

    const res = await fetch('/api/papers/evaluate-descriptive', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        classNum: paper.classNum,
        subjectName: paper.subjectName,
        items: descriptiveItems,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data?.usage) {
        setDailyUsageState(ensureCurrentDayUsageState(data.usage, activeUserId));
      }
      throw new Error(data.error || 'Failed to evaluate descriptive questions.');
    }
    if (data?.usage) {
      setDailyUsageState(ensureCurrentDayUsageState(data.usage, activeUserId));
    }
    if (Array.isArray(data.evaluations)) {
      const mapped: Record<string, { marksAwarded: number; feedback: string }> = {};
      for (const ev of data.evaluations) {
        if (ev && ev.questionId) {
          mapped[ev.questionId] = {
            marksAwarded: Number(ev.marksAwarded) || 0,
            feedback: String(ev.feedback || ''),
          };
        }
      }
      return mapped;
    }
    return data.results || {};
  };

  // Offline Study Mode Handlers
  const handleSaveChapterOffline = async (chapter: ChapterData) => {
    if (!currentUser?.id) return;
    const subObj = SUBJECTS.find((s) => s.id === chapter.subjectId);
    const item = buildChapterOfflineItem({
      uid: currentUser.id,
      chapter,
      subjectName: subObj?.name || chapter.subjectId,
    });
    await saveOfflineMaterialForUser(item);
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleSaveFlashcardsOffline = async (
    chapter: ChapterData,
    cards: FlashcardItem[]
  ) => {
    if (!currentUser?.id) return;
    const subObj = SUBJECTS.find((s) => s.id === chapter.subjectId);
    const item = buildFlashcardsOfflineItem({
      uid: currentUser.id,
      classNum: chapter.classNum,
      subjectId: chapter.subjectId,
      subjectName: subObj?.name || chapter.subjectId,
      chapterId: chapter.id,
      deckTitle: `Ch ${chapter.chapterNumber}: ${chapter.title} Flashcards`,
      flashcards: cards,
    });
    await saveOfflineMaterialForUser(item);
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleSaveDeckOfflineDirect = async (
    cards: FlashcardItem[],
    deckTitle: string,
    chapterId?: string
  ) => {
    if (!currentUser?.id) return;
    const subObj = SUBJECTS.find((s) => s.id === selectedSubjectId);
    const item = buildFlashcardsOfflineItem({
      uid: currentUser.id,
      classNum: selectedClass,
      subjectId: selectedSubjectId,
      subjectName: subObj?.name || selectedSubjectId,
      chapterId,
      deckTitle,
      flashcards: cards,
    });
    await saveOfflineMaterialForUser(item);
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleSavePaperOffline = async (paper: GeneratedQuestionPaper) => {
    if (!currentUser?.id) return;
    const item = buildQuestionPaperOfflineItem({
      uid: currentUser.id,
      paper,
    });
    await saveOfflineMaterialForUser(item);
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleRemoveOfflineItem = async (itemId: string) => {
    if (!currentUser?.id) return;
    await removeOfflineMaterialForUser(currentUser.id, itemId);
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleClearAllOfflineItems = async () => {
    if (!currentUser?.id) return;
    for (const item of offlineItems) {
      await removeOfflineMaterialForUser(currentUser.id, item.id);
    }
    await refreshOfflineStorageState(currentUser.id);
  };

  const handleSyncPendingOfflineQueue = async () => {
    if (!currentUser?.id || !isOnline || isSyncingOfflineQueue) return;
    setIsSyncingOfflineQueue(true);
    try {
      const pending = await listPendingOfflineSyncActions(currentUser.id);
      const token = await getAdminBearerToken();
      for (const act of pending) {
        if (act.actionType === 'paper_attempt' && act.payload?.attempt && token) {
          await fetch('/api/papers/attempt', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ attempt: act.payload.attempt }),
          }).catch(() => {});
        } else if (act.payload?.eventType && act.payload?.referenceId && token) {
          await fetch('/api/rpg/event', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              eventType: act.payload.eventType,
              referenceId: act.payload.referenceId,
              metadata: act.payload.metadata,
            }),
          }).catch(() => {});
        }
        await removePendingOfflineSyncAction(act.id);
      }
      await refreshOfflineStorageState(currentUser.id);
    } finally {
      setIsSyncingOfflineQueue(false);
    }
  };

  // Automatically sync queued offline actions when connection returns
  useEffect(() => {
    if (isOnline && pendingSyncCount > 0 && currentUser?.id) {
      handleSyncPendingOfflineQueue();
    }
  }, [isOnline, pendingSyncCount, currentUser?.id]);

  // AI Answer Evaluator Handlers
  const handleEvaluateAnswer = async (payload: {
    classNum: ClassNumber;
    subjectId: string;
    subjectName: string;
    chapterId?: string;
    chapterTitle?: string;
    questionText: string;
    maxMarks: 2 | 3 | 5 | 10;
    studentAnswerText?: string;
    handwrittenImageBase64?: string;
    handwrittenImageMimeType?: string;
    modelAnswerOrRubric?: string;
  }): Promise<AnswerEvaluationRecord> => {
    const token = await getAdminBearerToken();
    const res = await fetch('/api/evaluator/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.error ||
          'Live AI Answer Evaluator is temporarily unavailable. No fabricated score was generated.'
      );
    }

    const evaluation: AnswerEvaluationRecord = data.evaluation;
    setAnswerEvaluations((prev) => [
      evaluation,
      ...prev.filter((e) => e.id !== evaluation.id),
    ]);
    if (data.usage) {
      setDailyUsageState(ensureCurrentDayUsageState(data.usage, activeUserId));
    }
    if (data.rpg?.profile) {
      setRpgProfile(ensureCurrentDailyMissions(data.rpg.profile));
    } else {
      await handleRecordRpgEvent('answer_evaluated', evaluation.id);
    }
    return evaluation;
  };

  const handleDeleteEvaluation = async (evalId: string) => {
    setAnswerEvaluations((prev) => prev.filter((e) => e.id !== evalId));
    if (isOnline && currentUser?.id) {
      try {
        const token = await getAdminBearerToken();
        if (token) {
          await fetch(`/api/evaluator/history/${encodeURIComponent(evalId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch {}
    }
  };

  // Handlers
  const handleLogout = async () => {
    isLoggingOutRef.current = true;
    try {
      const token = currentUser?.authToken;
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
      await signOutFirebaseAccount();
    } catch {}
    // Reset in-memory state for unauthenticated screen without writing to user's storage
    setBookmarkedChapterIds([]);
    setCompletedChapterIds([]);
    setReadTopicIds([]);
    setRecentChapterIds(['c6-math-ch1', 'c6-math-ch5', 'c10-sci-ch1']);
    setQuizAttempts([]);
    setStudyTasks([]);
    setFlashcardStatuses({});
    setFlashcardSm2States({});
    setSavedAiItems([]);
    setChatMessages([]);
    setCustomChapters([]);
    setSavedPapers([]);
    setPaperAttempts([]);
    setAnswerEvaluations([]);
    setCurrentUser(null);
    syncedFirebaseUidRef.current = null;
    firestoreHydratedForUidRef.current = null;
    setActiveRoute('home');
    setTimeout(() => {
      isLoggingOutRef.current = false;
    }, 150);
  };

  const handleSelectClass = (cls: ClassNumber) => {
    if (![6, 7, 8, 9, 10, 11, 12].includes(cls)) return;
    setSelectedClass(cls);
    try {
      window.localStorage.setItem(STORAGE_KEYS.selectedClass, JSON.stringify(cls));
    } catch {}
    if (currentUser) {
      const updatedUser: UserAccount = { ...currentUser, preferredClass: cls };
      setCurrentUser(updatedUser);
      try {
        window.localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(updatedUser));
      } catch {}
      saveUserProfileToFirestore(updatedUser).catch(() => {});
    }
  };

  const handleOpenChapter = (
    classNum: ClassNumber,
    subjectId: string,
    chapterId: string
  ) => {
    setSelectedClass(classNum);
    setSelectedSubjectId(subjectId);
    setSelectedChapterId(chapterId);
    setRecentChapterIds((prev) =>
      [chapterId, ...prev.filter((id) => id !== chapterId)].slice(0, 6)
    );
    setActiveRoute('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = (chId: string) => {
    setBookmarkedChapterIds((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]
    );
  };

  const handleToggleComplete = (chId: string) => {
    const isNowComplete = !completedChapterIds.includes(chId);
    setCompletedChapterIds((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]
    );
    if (isNowComplete) {
      handleRecordRpgEvent('chapter_completed', chId);
    }
  };

  const handleToggleReadTopic = (topicId: string) => {
    const isNowRead = !readTopicIds.includes(topicId);
    setReadTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
    if (isNowRead) {
      handleRecordRpgEvent('topic_read', topicId);
    }
  };

  const handleAddCustomChapter = (chapter: ChapterData) => {
    setCustomChapters((prev) => [...prev, chapter]);
    setRecentChapterIds((prev) =>
      [chapter.id, ...prev.filter((id) => id !== chapter.id)].slice(0, 6)
    );
  };

  const handleUpdateChapter = (updated: ChapterData) => {
    setCustomChapters((prev) => {
      const exists = prev.some((c) => c.id === updated.id);
      if (exists) {
        return prev.map((c) => (c.id === updated.id ? updated : c));
      }
      return [...prev, updated];
    });
  };

  const handleDeleteCustomChapter = (chId: string) => {
    setCustomChapters((prev) => prev.filter((c) => c.id !== chId));
    if (selectedChapterId === chId) {
      setSelectedChapterId(null);
    }
  };

  const handleStartChapterQuiz = (
    classNum: ClassNumber,
    subjectId: string,
    chapterId: string
  ) => {
    setSelectedClass(classNum);
    setSelectedSubjectId(subjectId);
    setSelectedChapterId(chapterId);
    setActiveRoute('quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordSeenQuizQuestions = (qIds: string[]) => {
    setRecentQuizQuestionIds((prev) => {
      const merged = [...qIds, ...prev.filter((id) => !qIds.includes(id))];
      return merged.slice(0, 250);
    });
  };

  const handleExportDataJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'SmartStudy Hub (Classes 6-12)',
      userAccount: currentUser,
      selectedClass,
      bookmarkedChapterIds,
      completedChapterIds,
      readTopicIds,
      customChapters,
      quizAttempts,
      customQuestions,
      customFlashcards,
      flashcardStatuses,
      studyTasks,
      savedAiItems,
      chatMessages,
      timetableSlots,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartstudy-hub-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAllLocalData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => {
      window.localStorage.removeItem(scopedKey(k, activeUserId));
    });
    setCustomChapters([]);
    setBookmarkedChapterIds([]);
    setCompletedChapterIds([]);
    setReadTopicIds([]);
    setQuizAttempts([]);
    setRecentQuizQuestionIds([]);
    setCustomQuestions([]);
    setCustomFlashcards([]);
    setFlashcardStatuses({});
    setStudyTasks([]);
    setSavedAiItems([]);
    setChatMessages([]);
    setDailyUsageState(createFreshDailyUsageState(activeUserId));
  };

  // Global search results across chapters, topics, subjects, note headings, and definitions
  const searchResults = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return allChapters.filter((ch) => {
      if (searchClassFilter !== 'ALL' && ch.classNum !== searchClassFilter) {
        return false;
      }
      if (searchSubjectFilter !== 'ALL' && ch.subjectId !== searchSubjectFilter) {
        return false;
      }
      const subjectObj = SUBJECTS.find((s) => s.id === ch.subjectId);
      const subjectName = subjectObj?.name.toLowerCase() || '';
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.overview.toLowerCase().includes(q) ||
        ch.bookTitle.toLowerCase().includes(q) ||
        subjectName.includes(q) ||
        `class ${ch.classNum}`.includes(q) ||
        ch.topics.some(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.explanation.some((p) => p.toLowerCase().includes(q)) ||
            t.keyPoints.some((k) => k.toLowerCase().includes(q))
        ) ||
        ch.definitions.some(
          (d) =>
            d.term.toLowerCase().includes(q) ||
            d.meaning.toLowerCase().includes(q)
        ) ||
        ch.formulas.some(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.expression.toLowerCase().includes(q)
        )
      );
    });
  }, [globalSearchQuery, searchClassFilter, searchSubjectFilter, allChapters]);

  const classSubjects = useMemo(
    () => SUBJECTS.filter((s) => s.classes.includes(selectedClass)),
    [selectedClass]
  );

  const classChapters = useMemo(
    () => allChapters.filter((c) => c.classNum === selectedClass),
    [allChapters, selectedClass]
  );

  const recentChaptersList = useMemo(
    () =>
      recentChapterIds
        .map((id) => allChapters.find((c) => c.id === id))
        .filter((c): c is ChapterData => Boolean(c)),
    [recentChapterIds, allChapters]
  );

  const pendingTasks = useMemo(
    () => studyTasks.filter((t) => !t.completed).slice(0, 4),
    [studyTasks]
  );

  const avgQuizScore = useMemo(() => {
    if (quizAttempts.length === 0) return null;
    const sum = quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0);
    return Math.round(sum / quizAttempts.length);
  }, [quizAttempts]);

  const userStudyContext = useMemo<UserStudyContextSummary>(() => {
    const completedTitles = completedChapterIds
      .map((id) => allChapters.find((c) => c.id === id))
      .filter((c): c is ChapterData => Boolean(c))
      .map((c) => `Class ${c.classNum} ${c.title}`);

    const bookmarkedTitles = bookmarkedChapterIds
      .map((id) => allChapters.find((c) => c.id === id))
      .filter((c): c is ChapterData => Boolean(c))
      .map((c) => `Class ${c.classNum} ${c.title}`);

    const masteredFc = Object.values(flashcardStatuses).filter(
      (s) => s === 'learned'
    ).length;

    return {
      fullName: currentUser?.fullName || 'Student',
      email: currentUser?.email || 'student@smartstudy.edu',
      preferredClass: currentUser?.preferredClass || selectedClass,
      preferredStream: currentUser?.preferredStream || 'Science (PCM / PCB)',
      targetExam:
        currentUser?.targetExam || 'Board Exams + Competitive Mastery',
      schoolName: currentUser?.schoolName || 'SmartStudy Hub Academy',
      bio:
        currentUser?.bio ||
        'Prefers clear definitions, formulas, and step-by-step explanations.',
      learningGoals:
        currentUser?.learningGoals ||
        'Master current class syllabus and explore higher-class concepts.',
      completedChapters: completedTitles,
      bookmarkedChapters: bookmarkedTitles,
      readTopicsCount: readTopicIds.length,
      recentQuizSummary: quizAttempts
        .slice(0, 5)
        .map((a) => `${a.chapterTitle}: ${a.scorePercent}%`),
      flashcardsMasteredCount: masteredFc,
      flashcardsDueCount: Math.max(0, allFlashcards.length - masteredFc),
      pendingStudyTasks: pendingTasks.map(
        (t) => `${t.title} (Due ${t.dueDate})`
      ),
    };
  }, [
    currentUser,
    selectedClass,
    completedChapterIds,
    bookmarkedChapterIds,
    allChapters,
    flashcardStatuses,
    readTopicIds,
    quizAttempts,
    allFlashcards.length,
    pendingTasks,
  ]);

  const isPublicLegalRoute =
    activeRoute === 'about' ||
    activeRoute === 'privacy' ||
    activeRoute === 'terms' ||
    activeRoute === 'contact' ||
    activeRoute === 'sources' ||
    activeRoute === 'faq' ||
    activeRoute === 'sitemap';

  const isPublicEducationalRoute =
    activeRoute === 'home' ||
    activeRoute === 'notes' ||
    activeRoute === 'tools' ||
    activeRoute === 'pricing' ||
    isPublicLegalRoute;

  const activeChapterForAds = useMemo(
    () =>
      selectedChapterId
        ? allChapters.find((c) => c.id === selectedChapterId) || null
        : null,
    [allChapters, selectedChapterId]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const win = window as any;
      win.adsbygoogle = win.adsbygoogle || [];
      const isAuthGateScreen =
        isAuthResolving ||
        (!currentUser && !isPublicEducationalRoute) ||
        (currentUser?.emailVerified === false && !isPublicEducationalRoute);
      const isEligibleStudyArticle =
        activeRoute === 'notes' &&
        Boolean(activeChapterForAds && isChapterEligibleForAds(activeChapterForAds));
      const shouldPauseAds =
        isUserPremium ||
        isAuthGateScreen ||
        isRestrictedAdRoute(activeRoute) ||
        activeRoute === 'home' ||
        (activeRoute === 'notes' && !isEligibleStudyArticle) ||
        !isPublicEducationalRoute;
      win.adsbygoogle.pauseAdRequests = shouldPauseAds ? 1 : 0;
    } catch {}
  }, [
    isAuthResolving,
    currentUser,
    isPublicEducationalRoute,
    activeRoute,
    isUserPremium,
    activeChapterForAds,
  ]);

  if (isAuthResolving) {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors ${
          darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 mb-4 animate-pulse">
          <Sparkles className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        <div className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2">SmartStudy Hub</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
          <span>Loading student session...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden flex flex-col transition-colors ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* =====================================================================
       * TOP HEADER (Follows Top Bar Contract: Brand | Nav Links | Primary Action)
       * ===================================================================== */}
      <header
        className={`no-print sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
          darkMode
            ? 'bg-slate-950/95 border-slate-800/80'
            : 'bg-white/95 border-slate-200/80 shadow-xs'
        }`}
      >
        <div className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => setActiveRoute('home')}
            className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-600 dark:from-indigo-400 dark:via-indigo-300 dark:to-teal-300 bg-clip-text text-transparent leading-none">
                SmartStudy Hub
              </span>
              <span className="hidden sm:inline text-[10px] font-medium text-slate-500 dark:text-slate-400 tracking-wide">
                CBSE &amp; NCERT Classes 6–12
              </span>
            </div>
          </button>

          {/* Zone 2: Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveRoute('rpg')}
              title={`Level ${rpgProfile?.level || 1} ${rpgProfile?.rankTitle || 'Novice'} • ${rpgProfile?.totalXp || 0} XP • ${rpgProfile?.currentStreakDays || 0}d Streak`}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>{rpgProfile?.totalXp || 0} XP</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveRoute('admin')}
                title="Admin Panel — View all accounts, set roles, and audit activities"
                className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer ${
                  activeRoute === 'admin'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[11px] sm:text-xs">Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={
                darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'
              }
              className={`p-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
                darkMode
                  ? 'border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {currentUser ? (
              <>
                {isPlanResolved &&
                  (isUserPremium ? (
                    <button
                      type="button"
                      onClick={() => setActiveRoute('pricing')}
                      data-testid="header-plan-badge"
                      title="Premium Plan Active"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold tracking-wider uppercase bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300 shadow-2xs shrink-0 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>PREMIUM</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveRoute('pricing')}
                      data-testid="header-plan-badge"
                      title="Free Plan — Click to view plans & quotas"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold tracking-wider uppercase border shrink-0 cursor-pointer ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      <span>FREE</span>
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={() => setActiveRoute('profile')}
                  title="Student Profile"
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xs:inline sm:inline">
                    {(currentUser.fullName || 'Student').split(' ')[0]}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className={`p-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
                    darkMode
                      ? 'border-slate-800 bg-slate-900 text-rose-400 hover:bg-rose-950/40'
                      : 'border-slate-200 bg-slate-100 text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setActiveRoute('profile')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer transition-colors"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>Student Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Swipeable Mode Bar (Always Accessible to All Visitors) */}
        <div className="w-full border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/80 dark:bg-slate-900/80 py-1.5 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-[1536px] mx-auto flex items-center gap-2">
            <nav
              aria-label="Swipeable Navigation Modes"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 px-0.5 touch-pan-x flex-1"
            >
              {(currentUser
                ? [
                    { id: 'home' as ActiveRoute, label: 'Home', icon: BookOpen },
                    { id: 'notes' as ActiveRoute, label: 'Notes', icon: FileText },
                    { id: 'quizzes' as ActiveRoute, label: 'Quizzes', icon: HelpCircle },
                    { id: 'papers' as ActiveRoute, label: 'Paper Creator', icon: FileText },
                    { id: 'evaluator' as ActiveRoute, label: 'Answer Evaluator', icon: FileCheck2 },
                    { id: 'rpg' as ActiveRoute, label: `RPG (Lv.${rpgProfile?.level || 1})`, icon: Flame },
                    { id: 'offline' as ActiveRoute, label: 'Offline', icon: WifiOff },
                    { id: 'chat' as ActiveRoute, label: 'AI Tutor', icon: MessageSquare },
                    { id: 'ai-study' as ActiveRoute, label: 'AI Study', icon: Sparkles },
                    { id: 'flashcards' as ActiveRoute, label: 'Flashcards', icon: Layers },
                    { id: 'planner' as ActiveRoute, label: 'Planner', icon: Calendar },
                    { id: 'pricing' as ActiveRoute, label: 'Plans & Premium', icon: Database },
                    { id: 'tools' as ActiveRoute, label: 'Tools & Calculators', icon: Calculator },
                    ...(isAdmin ? [{ id: 'admin' as ActiveRoute, label: 'Admin Panel', icon: Shield }] : []),
                  ]
                : [
                    { id: 'home' as ActiveRoute, label: 'Home', icon: BookOpen },
                    { id: 'notes' as ActiveRoute, label: 'Curriculum Notes', icon: FileText },
                    { id: 'tools' as ActiveRoute, label: 'Tools & Calculators', icon: Calculator },
                    { id: 'pricing' as ActiveRoute, label: 'Plans & Premium', icon: Database },
                    { id: 'about' as ActiveRoute, label: 'About', icon: Sparkles },
                    { id: 'profile' as ActiveRoute, label: 'Sign In / Register', icon: User },
                  ]
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`nav-link-${item.id}`}
                    onClick={() => setActiveRoute(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs ring-1 ring-indigo-500/30'
                        : darkMode
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/80'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 shrink-0 select-none pl-2 border-l border-slate-200 dark:border-slate-800">
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
       * MAIN VIEWPORT CONTENT
       * ===================================================================== */}
      <main className="flex-1 w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
        {/* PUBLIC GUEST WELCOME BANNER (when exploring curriculum without logging in) */}
        {!currentUser && (activeRoute === 'home' || activeRoute === 'notes' || activeRoute === 'tools' || activeRoute === 'pricing') && (
          <div className="no-print mb-6 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-50/90 via-teal-50/40 to-indigo-50/90 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>
                <strong>Welcome to SmartStudy Hub!</strong> You are exploring open CBSE &amp; NCERT curriculum study guides covering Classes 6–12. Create a free account anytime to take quizzes, chat with AI Tutor, track your study streak, and save notes.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveRoute('profile')}
                className="px-3.5 py-1.5 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors shadow-2xs"
              >
                Sign In / Join Free →
              </button>
            </div>
          </div>
        )}

        {/* GUEST ACCESS GATE FOR PROTECTED FEATURES (Rendered when an unauthenticated guest clicks an interactive student feature) */}
        {(!currentUser && !isPublicEducationalRoute && activeRoute !== 'profile') && (
          <div className="py-2">
            {!currentUser && (
              <div className="no-print mb-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-slate-900/70 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-700 dark:text-slate-300">
                  You selected an interactive student feature ({activeRoute}). Create your free student account or sign in to save your quiz scores, chat with AI Tutor, and track progress. All curriculum notes remain completely free to read!
                </span>
                <button
                  type="button"
                  onClick={() => setActiveRoute('notes')}
                  className="px-3 py-1 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  ← Read Free Notes
                </button>
              </div>
            )}
            <Suspense
              fallback={
                <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading account sign-in...
                </div>
              }
            >
              <ProfileAndAuthView
                currentUser={currentUser}
                onAuthSuccess={(acct) => {
                  setCurrentUser(acct);
                  setActiveRoute('home');
                }}
                onLogout={handleLogout}
                selectedClass={selectedClass}
                onSelectClass={handleSelectClass}
                usageState={dailyUsageState}
                completedChaptersCount={completedChapterIds.length}
                bookmarksCount={bookmarkedChapterIds.length}
                quizAttemptsCount={quizAttempts.length}
                studyTasksCount={studyTasks.length}
                savedAiItemsCount={savedAiItems.length}
                darkMode={darkMode}
                onOpenPricing={() => setActiveRoute('pricing')}
              />
            </Suspense>
          </div>
        )}

        {/* UNVERIFIED EMAIL PROTECTED FEATURE GATE */}
        {currentUser && currentUser.emailVerified === false && !isPublicEducationalRoute && activeRoute !== 'profile' && (
          <div className="py-8 max-w-xl mx-auto text-center">
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 sm:p-8 shadow-sm">
              <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Email Verification Required
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
                Please verify ownership of your email address (<strong>{currentUser.email}</strong>) to access {activeRoute === 'quizzes' ? 'practice quizzes' : activeRoute === 'chat' ? 'AI Tutor' : activeRoute === 'rpg' ? 'Study RPG' : 'this feature'}. You can still browse all curriculum notes, subjects, and study tools freely!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRoute('profile')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
                >
                  Verify / Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRoute('notes')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Browse Free Notes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* OFFLINE CONNECTIVITY BANNER */}
        {currentUser && currentUser.emailVerified !== false && (
          <OfflineConnectivityBanner
            isOnline={isOnline}
            savedCount={offlineItems.length}
            pendingSyncCount={pendingSyncCount}
            onOpenOfflineLibrary={() => setActiveRoute('offline')}
            activeRoute={activeRoute}
            darkMode={darkMode}
          />
        )}

        {/* Unverified Email Alert Banner (non-blocking when browsing open curriculum) */}
        {currentUser && currentUser.emailVerified === false && isPublicEducationalRoute && (
          <div className="no-print mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Your email (<strong>{currentUser.email}</strong>) is pending verification. Please check your inbox or resend the verification link to unlock AI Tutor, quiz scores sync, and cloud saving.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('profile')}
              className="px-3 py-1.5 rounded-lg font-bold bg-amber-600 hover:bg-amber-700 text-white shrink-0 cursor-pointer"
            >
              Verify / Resend Email
            </button>
          </div>
        )}

        {/* Global Due Study Session Reminder Alert Banner (Triggered by Web Notifications Scheduler) */}
        {activeReminderAlert && (
          <div className="no-print mb-6 rounded-xl border-2 border-teal-600 bg-teal-50 dark:bg-slate-900 p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <BellRing className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm text-teal-900 dark:text-teal-300">
                  {activeReminderAlert.title}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                  {activeReminderAlert.body}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeReminderAlert.taskId && (
                <button
                  type="button"
                  onClick={() => {
                    const tid = activeReminderAlert.taskId;
                    setStudyTasks((prev) =>
                      prev.map((t) =>
                        t.id === tid ? { ...t, completed: true } : t
                      )
                    );
                    if (tid) {
                      handleRecordRpgEvent('study_task_completed', tid);
                    }
                    setActiveReminderAlert(null);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveRoute('planner');
                  setActiveReminderAlert(null);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800"
              >
                Open Planner
              </button>
              <button
                type="button"
                onClick={() => setActiveReminderAlert(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* HOME DASHBOARD */}
        {activeRoute === 'home' && (
          <div className="space-y-8">
            {/* Hero Welcome & Global Search */}
            <section
              className={`rounded-3xl border p-6 sm:p-8 relative overflow-hidden transition-all shadow-xs ${
                darkMode
                  ? 'bg-gradient-to-br from-slate-900 via-slate-900/95 to-indigo-950/25 border-slate-800/90'
                  : 'bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/40 border-slate-200/90'
              }`}
            >
              {/* Subtle ambient decorative gradient background for premium finish */}
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/10 via-teal-400/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100/80 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 mb-3 border border-indigo-200/60 dark:border-indigo-800/60">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>CBSE &amp; NCERT Framework · Classes 6–12 · {completeChaptersCount} Full Study Guides · {allChapters.length} Syllabus Chapters</span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2.5 text-slate-900 dark:text-white">
                    Welcome back, {(currentUser?.fullName || 'Student').split(' ')[0]}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-5 max-w-2xl leading-relaxed">
                    Independent NCERT-aligned study notes, worked examples, formula sheets, practice tests, and AI tutoring for Classes 6–12 board and school preparation.
                  </p>

                  {/* Global Search Input + Class/Subject Filters */}
                  <div className="space-y-2.5 max-w-xl">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={globalSearchQuery}
                        onChange={(e) => setGlobalSearchQuery(e.target.value)}
                        placeholder="Search chapters, topics, definitions, formulas (e.g., Kaprekar, Ohm, Trigonometry, DNA)..."
                        aria-label="Search subjects, chapters, and topics"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-2xs ${
                          darkMode
                            ? 'bg-slate-800/90 border-slate-700 text-slate-100 placeholder:text-slate-400'
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <select
                        aria-label="Filter search by class"
                        value={searchClassFilter}
                        onChange={(e) =>
                          setSearchClassFilter(
                            e.target.value === 'ALL'
                              ? 'ALL'
                              : (Number(e.target.value) as ClassNumber)
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-200'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="ALL">All Classes (6–12)</option>
                        {CLASS_LIST.map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Filter search by subject"
                        value={searchSubjectFilter}
                        onChange={(e) => setSearchSubjectFilter(e.target.value)}
                        className={`px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-200'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="ALL">All Subjects (16)</option>
                        {SUBJECTS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Class Selector Panel */}
                <div
                  className={`lg:col-span-5 rounded-2xl border p-4 sm:p-5 shadow-xs backdrop-blur-xs transition-colors ${
                    darkMode
                      ? 'bg-slate-950/60 border-slate-800'
                      : 'bg-white/85 border-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center justify-between">
                    <span>Select Active Class</span>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">Class {selectedClass} Active</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
                    {CLASS_LIST.map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => {
                          handleSelectClass(cls);
                          setSelectedChapterId(null);
                        }}
                        className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                          selectedClass === cls
                            ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xs ring-2 ring-indigo-500/20 scale-[1.02]'
                            : darkMode
                            ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                            : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-indigo-50/40 hover:border-indigo-300'
                        }`}
                      >
                        Class {cls}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1">
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">
                        {classSubjects.length} subjects
                      </strong>{' '}
                      ·{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {classChapters.length} chapters
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(null);
                        setActiveRoute('notes');
                      }}
                      className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Browse Notes →
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Global Search Results Dropdown/Panel */}
              {globalSearchQuery.trim() !== '' && (
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold">
                      Search Results for "{globalSearchQuery}" ({searchResults.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setGlobalSearchQuery('')}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Clear Search
                    </button>
                  </div>
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No matching chapters or topics found. Try searching for "Patterns", "Prime", "Fractions", "Symmetry", "Electrostatics", or use AI Study Mode to study any custom topic!
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                      {searchResults.slice(0, 24).map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => {
                            setGlobalSearchQuery('');
                            handleOpenChapter(ch.classNum, ch.subjectId, ch.id);
                          }}
                          className={`text-left p-3.5 rounded-xl border transition-colors ${
                            darkMode
                              ? 'bg-slate-800/70 border-slate-700 hover:border-teal-500'
                              : 'bg-slate-50 border-slate-200 hover:border-teal-600'
                          }`}
                        >
                          <div className="text-xs text-teal-700 dark:text-teal-400 font-semibold">
                            Class {ch.classNum} · Ch {ch.chapterNumber} · {ch.bookTitle}
                          </div>
                          <div className="font-bold text-sm mt-0.5">{ch.title}</div>
                          <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {ch.overview}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Quick Modes & All Features Navigation Grid on Home Page */}
            <section aria-label="Quick Modes & Study Tools" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">Explore All SmartStudy Hub Modes</h2>
                  <p className="text-xs text-slate-500">Access notes, AI study tools, test generators, RPG gamification, and admin tools instantly.</p>
                </div>
                {isPlanResolved &&
                  (isUserPremium ? (
                    <span
                      data-testid="home-premium-active-badge"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-300 shadow-2xs"
                    >
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>Premium Active</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid="home-upgrade-button"
                      onClick={() => setActiveRoute('pricing')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs hover:from-amber-600 hover:to-amber-700 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Upgrade to Premium (₹99/mo)</span>
                    </button>
                  ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { id: 'notes', label: 'Notes Reader', desc: 'NCERT Chapter notes', icon: BookOpen, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10' },
                  { id: 'quizzes', label: 'Interactive Quizzes', desc: 'Chapter MCQ practice', icon: HelpCircle, color: 'text-teal-600 dark:text-teal-400 bg-teal-500/10' },
                  { id: 'papers', label: 'Paper Creator', desc: 'Custom exam papers', icon: FileText, color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10' },
                  { id: 'evaluator', label: 'Answer Evaluator', desc: 'AI exam grading', icon: FileCheck2, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' },
                  { id: 'rpg', label: `Study RPG (Lv.${rpgProfile.level})`, desc: 'XP, quests & streaks', icon: Flame, color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10' },
                  { id: 'offline', label: 'Offline Mode', desc: 'Study without internet', icon: WifiOff, color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10' },
                  { id: 'chat', label: 'AI Study Tutor', desc: 'Ask any doubt 24/7', icon: MessageSquare, color: 'text-rose-600 dark:text-rose-400 bg-rose-500/10' },
                  { id: 'ai-study', label: 'AI Study Mode', desc: 'Custom topic generator', icon: Sparkles, color: 'text-pink-600 dark:text-pink-400 bg-pink-500/10' },
                  { id: 'flashcards', label: 'Flashcards', desc: 'SM-2 spaced repetition', icon: Layers, color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10' },
                  { id: 'planner', label: 'Study Planner', desc: 'Tasks & timetable', icon: Calendar, color: 'text-orange-600 dark:text-orange-400 bg-orange-500/10' },
                  { id: 'tools', label: 'Tools & Calculators', desc: '8 Educational tools', icon: Calculator, color: 'text-teal-600 dark:text-teal-400 bg-teal-500/10' },
                  { id: 'pricing', label: 'Plans & Premium', desc: 'Free vs Premium quotas', icon: Database, color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10' },
                  ...(isAdmin ? [{ id: 'admin' as const, label: 'Admin Panel', desc: 'User & activity audit', icon: Shield, color: 'text-red-600 dark:text-red-400 bg-red-500/10' }] : []),
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveRoute(m.id as ActiveRoute)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                        darkMode
                          ? 'bg-slate-900/90 border-slate-800 hover:border-indigo-500 hover:bg-slate-800/90'
                          : 'bg-white border-slate-200 hover:border-indigo-500 hover:shadow-sm'
                      }`}
                    >
                      <div>
                        <div className={`w-9 h-9 rounded-xl ${m.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">{m.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{m.desc}</div>
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-3 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        <span>Open Mode</span>
                        <span>→</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. SELECTED CLASS'S SUBJECTS & CHAPTERS (IMMEDIATELY BELOW SELECTOR) */}
            <section aria-label={`Class ${selectedClass} Subjects & Chapters`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Class {selectedClass} Subjects &amp; Chapters
                  </h2>
                  <p className="text-xs text-slate-500">
                    {classSubjects.length} subjects · {classChapters.length} verified chapters for Class {selectedClass}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={homeActiveSubjectTab}
                    onChange={(e) => setHomeActiveSubjectTab(e.target.value)}
                    aria-label="Filter chapters by subject"
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700 text-slate-200'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="ALL">All Subjects ({classSubjects.length})</option>
                    {classSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(null);
                      setActiveRoute('notes');
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Browse in Notes Reader →
                  </button>
                </div>
              </div>

              {/* Subject Badges / Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-5">
                {classSubjects.map((sub) => {
                  const isSelected = homeActiveSubjectTab === sub.id;
                  const count = allChapters.filter(
                    (c) => c.classNum === selectedClass && c.subjectId === sub.id
                  ).length;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        setHomeActiveSubjectTab((prev) =>
                          prev === sub.id ? 'ALL' : sub.id
                        )
                      }
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100 shadow-xs ring-1 ring-indigo-500/30'
                          : darkMode
                          ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          : 'bg-white border-slate-200/90 text-slate-700 hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
                        {sub.category}
                      </div>
                      <div className="font-bold text-xs sm:text-sm mt-0.5 line-clamp-1 text-slate-900 dark:text-white">
                        {sub.name}
                      </div>
                      <div className="text-[11px] font-mono-tabular font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                        {count} chapter(s)
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Chapter Cards */}
              <div className="space-y-3">
                {(() => {
                  const filteredChapters = classChapters.filter((ch) =>
                    homeActiveSubjectTab === 'ALL'
                      ? true
                      : ch.subjectId === homeActiveSubjectTab
                  );

                  if (filteredChapters.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                        No chapters found for this filter.
                      </div>
                    );
                  }

                  return filteredChapters.map((ch) => (
                    <React.Fragment key={ch.id}>
                      <div
                        className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                          darkMode
                            ? 'bg-slate-900 border-slate-800/90 hover:border-indigo-900/60 hover:bg-slate-850'
                            : 'bg-white border-slate-200/90 hover:border-indigo-200 hover:shadow-sm'
                        }`}
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            Class {ch.classNum} · Ch {ch.chapterNumber} · {ch.bookTitle}
                          </div>
                          <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {ch.title}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {ch.overview}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 pt-1 sm:pt-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleStartChapterQuiz(
                                ch.classNum,
                                ch.subjectId,
                                ch.id
                              )
                            }
                            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer min-h-[38px] flex items-center justify-center"
                          >
                            Quiz
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenChapter(
                                ch.classNum,
                                ch.subjectId,
                                ch.id
                              )
                            }
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors cursor-pointer min-h-[38px] flex items-center justify-center"
                          >
                            Read Notes
                          </button>
                        </div>
                      </div>
                    </React.Fragment>
                  ));
                })()}
              </div>
            </section>

            {/* 3. SUMMARY SECTION (BELOW CHAPTER LIST) */}
            <section aria-label="Your Real Study Activity">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Your Study Activity Summary
                </h2>
                <span className="text-xs text-slate-500">
                  Real student metrics ({(currentUser?.fullName || 'Student').split(' ')[0]})
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                <div
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-xs ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2.5">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mb-0.5">
                    Completed Chapters
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {completedChapterIds.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {bookmarkedChapterIds.length} bookmarked · {readTopicIds.length} read
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-xs ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2.5">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mb-0.5">
                    Quiz Performance
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {quizAttempts.length === 0
                      ? '0 quizzes taken yet'
                      : `Across ${quizAttempts.length} attempt(s)`}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-xs ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-2.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mb-0.5">
                    Flashcards Learned
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {
                      Object.values(flashcardStatuses).filter(
                        (s) => s === 'learned'
                      ).length
                    }
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Out of {allFlashcards.length} available cards
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-xs ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mb-0.5">
                    Study Planner Tasks
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {studyTasks.filter((t) => t.completed).length} /{' '}
                    {studyTasks.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Daily goal: {dailyGoalMinutes} mins/day
                  </div>
                </div>
              </div>
            </section>

            {/* 4. QUICK ACCESS MATERIALS (BELOW SUMMARY) */}
            <section aria-label="Quick Access Materials">
              <h2 className="text-lg font-bold tracking-tight mb-3 text-slate-900 dark:text-white">
                Quick Access Study Modules
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
                {(
                  [
                    {
                      route: 'notes' as ActiveRoute,
                      title: 'Chapter Notes',
                      sub: 'Structured & Formulas',
                      icon: BookOpen,
                      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
                    },
                    {
                      route: 'quizzes' as ActiveRoute,
                      title: 'Practice Quizzes',
                      sub: 'Instant Scoring MCQs',
                      icon: HelpCircle,
                      color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60',
                    },
                    {
                      route: 'papers' as ActiveRoute,
                      title: 'Question Paper Creator',
                      sub: 'Custom CBSE Papers & PDF',
                      icon: FileText,
                      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
                    },
                    {
                      route: 'evaluator' as ActiveRoute,
                      title: 'AI Answer Evaluator',
                      sub: 'Written & Photo Grading',
                      icon: FileCheck2,
                      color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60',
                    },
                    {
                      route: 'rpg' as ActiveRoute,
                      title: 'Study RPG Hub',
                      sub: `Level ${rpgProfile.level} • ${rpgProfile.totalXp} XP`,
                      icon: Trophy,
                      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
                    },
                    {
                      route: 'offline' as ActiveRoute,
                      title: 'Offline Study Mode',
                      sub: `${offlineItems.length} Saved Materials`,
                      icon: WifiOff,
                      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
                    },
                    {
                      route: 'chat' as ActiveRoute,
                      title: 'AI Tutor',
                      sub: '24/7 Step-by-Step Help',
                      icon: MessageSquare,
                      color: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60',
                    },
                    {
                      route: 'ai-study' as ActiveRoute,
                      title: 'AI Study Mode',
                      sub: 'Master Any Concept',
                      icon: Sparkles,
                      color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60',
                    },
                    {
                      route: 'flashcards' as ActiveRoute,
                      title: 'Flashcards',
                      sub: 'SM-2 Active Recall',
                      icon: Layers,
                      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
                    },
                    {
                      route: 'planner' as ActiveRoute,
                      title: 'Study Planner',
                      sub: 'Exam Timetable & Reminders',
                      icon: Calendar,
                      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
                    },
                    {
                      route: 'tools' as ActiveRoute,
                      title: 'Calculators',
                      sub: '8 Educational Tools',
                      icon: Calculator,
                      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
                    },
                    {
                      route: 'profile' as ActiveRoute,
                      title: 'Student Account',
                      sub: (currentUser?.fullName || 'Student').split(' ')[0],
                      icon: User,
                      color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60',
                    },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.route}
                      type="button"
                      onClick={() => setActiveRoute(m.route)}
                      className={`text-left rounded-2xl border p-4 transition-all cursor-pointer group shadow-2xs hover:-translate-y-0.5 hover:shadow-sm ${
                        darkMode
                          ? 'bg-slate-900 border-slate-800 hover:border-indigo-800'
                          : 'bg-white border-slate-200/90 hover:border-indigo-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 ${m.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1">{m.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{m.sub}</div>
                    </button>
                  );
                })}
              </div>

              {/* Continue Studying (Recently Opened Chapters) & Upcoming Study Tasks */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <div
                    className={`rounded-2xl border p-5 h-full shadow-xs transition-colors ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200/90'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Continue Studying &amp; Featured Chapters
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(null);
                          setActiveRoute('notes');
                        }}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        All Class {selectedClass} Chapters →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {recentChaptersList.map((ch) => (
                        <div
                          key={ch.id}
                          className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                            darkMode
                              ? 'bg-slate-850/60 border-slate-800 hover:border-slate-700'
                              : 'bg-slate-50/70 border-slate-200/80 hover:border-indigo-200 hover:bg-indigo-50/20'
                          }`}
                        >
                          <div>
                            <div className="text-xs text-slate-500">
                              Class {ch.classNum} · Ch {ch.chapterNumber} ·{' '}
                              {ch.bookTitle}
                            </div>
                            <div className="font-bold text-sm text-slate-900 dark:text-white">{ch.title}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleStartChapterQuiz(
                                  ch.classNum,
                                  ch.subjectId,
                                  ch.id
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-600"
                            >
                              Quiz
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenChapter(
                                  ch.classNum,
                                  ch.subjectId,
                                  ch.id
                                )
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white"
                            >
                              Read Notes
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div
                    className={`rounded-xl border p-5 h-full flex flex-col justify-between ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-bold">
                          Upcoming Study Tasks &amp; Alerts
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveRoute('planner')}
                          className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                        >
                          Open Planner →
                        </button>
                      </div>

                      {pendingTasks.length === 0 ? (
                        <div className="py-6 text-center">
                          <Clock className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                          <p className="text-xs text-slate-500 mb-3">
                            You have no pending study tasks scheduled yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveRoute('planner')}
                            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white"
                          >
                            + Schedule Task with Reminder
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {pendingTasks.map((t) => (
                            <div
                              key={t.id}
                              className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                                darkMode
                                  ? 'bg-slate-800/50 border-slate-700'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div>
                                <div className="font-semibold text-xs sm:text-sm">
                                  {t.title}
                                </div>
                                <div className="text-[11px] font-mono-tabular text-slate-500">
                                  Due: {t.dueDate}
                                  {t.dueTime ? ` at ${t.dueTime}` : ''} ·{' '}
                                  {t.durationMinutes}m · {t.priority}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = { ...t, completed: true };
                                  setStudyTasks((prev) =>
                                    prev.map((item) =>
                                      item.id === t.id ? updated : item
                                    )
                                  );
                                  if (currentUser?.id) {
                                    saveStudyTaskToFirestore(currentUser.id, updated).catch(
                                      () => {}
                                    );
                                  }
                                }}
                                className="px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600 text-white"
                              >
                                Done
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
                      <span>Daily Goal: {dailyGoalMinutes} mins</span>
                      <button
                        type="button"
                        onClick={() => setActiveRoute('tools')}
                        className="text-teal-700 dark:text-teal-400 font-semibold hover:underline"
                      >
                        Start Focus Timer →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* NOTES MODULE */}
        {activeRoute === 'notes' && (
          <NotesView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            selectedChapterId={selectedChapterId}
            onSelectChapterId={(id) => {
              setSelectedChapterId(id);
              if (id) {
                setRecentChapterIds((prev) =>
                  [id, ...prev.filter((x) => x !== id)].slice(0, 6)
                );
              }
            }}
            subjects={SUBJECTS}
            chapters={allChapters}
            questions={allQuestions}
            bookmarkedChapterIds={bookmarkedChapterIds}
            completedChapterIds={completedChapterIds}
            readTopicIds={readTopicIds}
            onToggleReadTopic={handleToggleReadTopic}
            onToggleBookmark={handleToggleBookmark}
            onToggleComplete={handleToggleComplete}
            onAddCustomChapter={handleAddCustomChapter}
            onUpdateChapter={handleUpdateChapter}
            onDeleteCustomChapter={handleDeleteCustomChapter}
            onStartChapterQuiz={handleStartChapterQuiz}
            adConfig={adConfig}
            onOpenAdConfig={() => setActiveRoute('admin')}
            darkMode={darkMode}
            onNavigateRoute={(r) => setActiveRoute(r as ActiveRoute)}
            onSaveChapterOffline={handleSaveChapterOffline}
            usageState={dailyUsageState}
            isPremium={isUserPremium}
            onOpenPricing={() => setActiveRoute('pricing')}
            onWatchAdReward={handleWatchAdReward}
            onConsumeQuota={handleConsumeQuota}
            cookieConsent={cookieConsent}
          />
        )}

        {/* SECONDARY & LAZY-LOADED ROUTE MODULES */}
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading study module...
            </div>
          }
        >
        {/* QUIZZES MODULE */}
        {activeRoute === 'quizzes' && (
          <QuizView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            selectedChapterId={selectedChapterId}
            onSelectChapterId={setSelectedChapterId}
            subjects={SUBJECTS}
            chapters={allChapters}
            questions={allQuestions}
            quizAttempts={quizAttempts}
            recentQuestionIds={recentQuizQuestionIds}
            onRecordSeenQuestions={handleRecordSeenQuizQuestions}
            onRecordAttempt={(attempt) => {
              setQuizAttempts((prev) => [attempt, ...prev]);
              handleRecordRpgEvent('quiz_completed', attempt.id, {
                questionsCount: attempt.totalQuestions,
                scorePercent: attempt.scorePercent,
              });
            }}
            onAddCustomQuestion={(q) =>
              setCustomQuestions((prev) => [...prev, q])
            }
            darkMode={darkMode}
            onNavigateRoute={(r) => setActiveRoute(r as ActiveRoute)}
            usageState={dailyUsageState}
            isPremium={isUserPremium}
            onOpenPricing={() => setActiveRoute('pricing')}
            onWatchAdReward={handleWatchAdReward}
            onConsumeQuota={handleConsumeQuota}
            onUpdateUsage={setDailyUsageState}
            userId={activeUserId}
            authToken={currentUser?.authToken}
          />
        )}

        {/* MULTI-TURN GEMINI STUDY TUTOR & GOOGLE SEARCH GROUNDING */}
        {activeRoute === 'chat' && (
          <GeminiChatbotView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            subjects={SUBJECTS}
            chapters={allChapters}
            messages={chatMessages}
            onAppendMessage={(msg) => {
              setChatMessages((prev) => [...prev, msg]);
              if (currentUser?.id) {
                saveChatMessageToFirestore(currentUser.id, msg).catch(() => {});
              }
            }}
            onUpdateLastModelMessage={(text, modelUsed) => {
              setChatMessages((prev) => {
                if (prev.length === 0) return prev;
                const lastIdx = prev.length - 1;
                const updated = [...prev];
                updated[lastIdx] = {
                  ...updated[lastIdx],
                  text,
                  modelUsed: (modelUsed as any) || updated[lastIdx].modelUsed,
                };
                return updated;
              });
            }}
            onClearMessages={() => setChatMessages([])}
            userContext={userStudyContext}
            userId={activeUserId}
            authToken={currentUser?.authToken}
            usageState={dailyUsageState}
            onUpdateUsageState={setDailyUsageState}
            onOpenProfile={() => setActiveRoute('profile')}
            onNavigateRoute={(route) => setActiveRoute(route as ActiveRoute)}
            darkMode={darkMode}
            cookieConsent={cookieConsent}
            isPremium={isUserPremium}
            onWatchAdReward={handleWatchAdReward}
          />
        )}

        {/* AI STUDY MODE ("STUDY ANY TOPIC") */}
        {activeRoute === 'ai-study' && (
          <AiStudyModeView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            subjects={SUBJECTS}
            userId={activeUserId}
            authToken={currentUser?.authToken}
            usageState={dailyUsageState}
            onUpdateUsageState={setDailyUsageState}
            savedAiItems={savedAiItems}
            onSaveAiItem={(item) =>
              setSavedAiItems((prev) => [item, ...prev])
            }
            onDeleteAiItem={(id) =>
              setSavedAiItems((prev) => prev.filter((x) => x.id !== id))
            }
            onSaveNotesToChapters={handleAddCustomChapter}
            onSaveFlashcardsToDeck={(cards) =>
              setCustomFlashcards((prev) => [...cards, ...prev])
            }
            onRecordQuizAttempt={(attempt) => {
              setQuizAttempts((prev) => [attempt, ...prev]);
              handleRecordRpgEvent('quiz_completed', attempt.id, {
                questionsCount: attempt.totalQuestions,
                scorePercent: attempt.scorePercent,
              });
            }}
            adConfig={adConfig}
            onOpenAdConfig={() => setActiveRoute('admin')}
            onOpenPricing={() => setActiveRoute('pricing')}
            darkMode={darkMode}
            isPremium={isUserPremium}
            onWatchAdReward={handleWatchAdReward}
          />
        )}

        {/* FLASHCARDS MODULE (SM-2 SPACED REPETITION) */}
        {activeRoute === 'flashcards' && (
          <FlashcardsView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            subjects={SUBJECTS}
            chapters={allChapters}
            flashcards={allFlashcards}
            flashcardStatuses={flashcardStatuses}
            onUpdateStatus={(cardId, status) => {
              setFlashcardStatuses((prev) => ({ ...prev, [cardId]: status }));
              if (status === 'learned') {
                handleRecordRpgEvent(
                  'flashcard_session_completed',
                  `fc_${cardId}_${new Date().toISOString().slice(0, 10)}`
                );
              }
            }}
            flashcardSm2States={flashcardSm2States}
            onUpdateSm2State={(cardId, nextSm2) =>
              setFlashcardSm2States((prev) => ({ ...prev, [cardId]: nextSm2 }))
            }
            onAddCustomFlashcard={(card) =>
              setCustomFlashcards((prev) => [...prev, card])
            }
            onDeleteCustomFlashcard={(cardId) =>
              setCustomFlashcards((prev) => prev.filter((c) => c.id !== cardId))
            }
            bookmarkedChapterIds={bookmarkedChapterIds}
            darkMode={darkMode}
            onNavigateRoute={(r) => setActiveRoute(r as ActiveRoute)}
            onSaveDeckOffline={handleSaveDeckOfflineDirect}
            usageState={dailyUsageState}
            isPremium={isUserPremium}
            onOpenPricing={() => setActiveRoute('pricing')}
            onWatchAdReward={handleWatchAdReward}
            onConsumeQuota={handleConsumeQuota}
            onUpdateUsage={setDailyUsageState}
            userId={activeUserId}
            authToken={currentUser?.authToken}
          />
        )}

        {/* STUDY PLANNER MODULE */}
        {activeRoute === 'planner' && (
          <PlannerView
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            subjects={SUBJECTS}
            chapters={allChapters}
            tasks={studyTasks}
            onAddTask={(task) => {
              setStudyTasks((prev) => [task, ...prev]);
              if (currentUser?.id) {
                saveStudyTaskToFirestore(currentUser.id, task).catch(() => {});
              }
            }}
            onUpdateTask={(updated) => {
              setStudyTasks((prev) =>
                prev.map((t) => (t.id === updated.id ? updated : t))
              );
              if (currentUser?.id) {
                saveStudyTaskToFirestore(currentUser.id, updated).catch(() => {});
              }
            }}
            onToggleTask={(taskId) => {
              setStudyTasks((prev) =>
                prev.map((t) => {
                  if (t.id === taskId) {
                    const updated = { ...t, completed: !t.completed };
                    if (updated.completed) {
                      handleRecordRpgEvent('study_task_completed', taskId);
                    }
                    if (currentUser?.id) {
                      saveStudyTaskToFirestore(currentUser.id, updated).catch(
                        () => {}
                      );
                    }
                    return updated;
                  }
                  return t;
                })
              );
            }}
            onDeleteTask={(taskId) => {
              setStudyTasks((prev) => prev.filter((t) => t.id !== taskId));
              if (currentUser?.id) {
                deleteStudyTaskFromFirestore(currentUser.id, taskId).catch(
                  () => {}
                );
              }
            }}
            dailyGoalMinutes={dailyGoalMinutes}
            onUpdateDailyGoal={setDailyGoalMinutes}
            examDate={examDate}
            onUpdateExamDate={setExamDate}
            onTriggerInAppAlert={(title, body) =>
              setActiveReminderAlert({ title, body })
            }
            darkMode={darkMode}
          />
        )}

        {/* FEATURE 1: STUDY RPG GAMIFICATION HUB */}
        {activeRoute === 'rpg' && (
          <StudyRpgView
            rpgProfile={rpgProfile}
            onNavigateRoute={setActiveRoute}
            darkMode={darkMode}
          />
        )}

        {/* FEATURE 2: QUESTION PAPER CREATOR & TIMED EXAM SIMULATOR */}
        {activeRoute === 'papers' && (
          <QuestionPaperCreatorView
            uid={activeUserId}
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            subjects={SUBJECTS}
            chapters={allChapters}
            questions={allQuestions}
            savedPapers={savedPapers}
            paperAttempts={paperAttempts}
            onSavePaperToAccount={handleSavePaperToAccount}
            onDeleteSavedPaper={handleDeleteSavedPaper}
            onSubmitPaperAttempt={handleSubmitPaperAttempt}
            onEvaluateDescriptiveQuestions={handleEvaluateDescriptiveQuestions}
            onSavePaperOffline={handleSavePaperOffline}
            isOnline={isOnline}
            usageState={dailyUsageState}
            isPremium={isUserPremium}
            onOpenPricing={() => setActiveRoute('pricing')}
            onWatchAdReward={handleWatchAdReward}
            onConsumeQuota={handleConsumeQuota}
            darkMode={darkMode}
          />
        )}

        {/* FEATURE 3: OFFLINE STUDY LIBRARY & PWA HUB */}
        {activeRoute === 'offline' && (
          <OfflineStudyView
            isOnline={isOnline}
            offlineItems={offlineItems}
            totalBytesUsed={offlineItems.reduce((sum, i) => sum + (i.sizeBytes || 0), 0)}
            pendingSyncCount={pendingSyncCount}
            isSyncingOfflineQueue={isSyncingOfflineQueue}
            onRemoveOfflineItem={handleRemoveOfflineItem}
            onClearAllOfflineItems={handleClearAllOfflineItems}
            onSyncPendingQueue={handleSyncPendingOfflineQueue}
            selectedClass={selectedClass}
            selectedSubjectName={
              SUBJECTS.find((s) => s.id === selectedSubjectId)?.name || 'Subject'
            }
            currentChapters={allChapters.filter(
              (c) => c.classNum === selectedClass && c.subjectId === selectedSubjectId
            )}
            currentFlashcards={allFlashcards.filter(
              (f) => f.classNum === selectedClass && f.subjectId === selectedSubjectId
            )}
            onSaveChapterOffline={handleSaveChapterOffline}
            onSaveFlashcardsOffline={handleSaveFlashcardsOffline}
            onRecordOfflineStudyActivity={async (item) => {
              if (item.type === 'chapter_notes' && item.chapterId) {
                await handleRecordRpgEvent('topic_read', `offline_${item.chapterId}`);
              } else if (item.type === 'flashcard_deck') {
                await handleRecordRpgEvent('flashcard_session_completed', `offline_${item.id}`);
              }
            }}
          />
        )}

        {/* FEATURE 4: AI ANSWER WRITING EVALUATOR */}
        {activeRoute === 'evaluator' && (
          <AnswerEvaluatorView
            uid={activeUserId}
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            selectedSubjectId={selectedSubjectId}
            onSelectSubjectId={setSelectedSubjectId}
            subjects={SUBJECTS}
            chapters={allChapters}
            evaluations={answerEvaluations}
            onEvaluateAnswer={handleEvaluateAnswer}
            onDeleteEvaluation={handleDeleteEvaluation}
            isOnline={isOnline}
            usageState={dailyUsageState}
            isPremium={isUserPremium}
            onOpenPricing={() => setActiveRoute('pricing')}
            onWatchAdReward={handleWatchAdReward}
          />
        )}

        {/* PROGRESS & BOOKMARKS MODULE */}
        {activeRoute === 'progress' && (
          <ProgressView
            chapters={allChapters}
            subjects={SUBJECTS}
            completedChapterIds={completedChapterIds}
            bookmarkedChapterIds={bookmarkedChapterIds}
            quizAttempts={quizAttempts}
            flashcardStatuses={flashcardStatuses}
            tasks={studyTasks}
            onOpenChapter={handleOpenChapter}
            onRemoveBookmark={handleToggleBookmark}
            onExportDataJson={handleExportDataJson}
            onResetAllLocalData={handleResetAllLocalData}
            darkMode={darkMode}
          />
        )}

        {/* EDUCATIONAL TOOLS MODULE */}
        {activeRoute === 'tools' && (
          <ToolsView
            timetableSlots={timetableSlots}
            onAddTimetableSlot={(slot) =>
              setTimetableSlots((prev) => [...prev, slot])
            }
            onDeleteTimetableSlot={(id) =>
              setTimetableSlots((prev) => prev.filter((s) => s.id !== id))
            }
            darkMode={darkMode}
          />
        )}

        {/* STUDENT ACCOUNT, PROFILE & AUTHENTICATION MODULE */}
        {activeRoute === 'profile' && (
          <ProfileAndAuthView
            currentUser={currentUser}
            onAuthSuccess={(acct) => setCurrentUser(acct)}
            onLogout={handleLogout}
            selectedClass={selectedClass}
            onSelectClass={handleSelectClass}
            usageState={dailyUsageState}
            completedChaptersCount={completedChapterIds.length}
            bookmarksCount={bookmarkedChapterIds.length}
            quizAttemptsCount={quizAttempts.length}
            studyTasksCount={studyTasks.length}
            savedAiItemsCount={savedAiItems.length}
            darkMode={darkMode}
            onOpenAdminPanel={() => setActiveRoute('admin')}
            onOpenPricing={() => setActiveRoute('pricing')}
          />
        )}

        {/* FREE VS PREMIUM (₹99/MONTH — COMING SOON) PLANS & LIVE QUOTA VIEW */}
        {activeRoute === 'pricing' && (
          <PricingAndPlansView
            currentUser={currentUser}
            usageState={dailyUsageState}
            onNavigateRoute={setActiveRoute}
            darkMode={darkMode}
          />
        )}

        {/* ADMIN CONTROL PANEL: REAL REGISTERED USERS & APP ACTIVITY AUDIT */}
        {activeRoute === 'admin' && (
          <AdminPanelView
            currentUser={currentUser}
            allAccounts={allAccounts}
            isLoadingUsers={isLoadingAdminUsers}
            usersError={adminUsersError}
            onUpdateUserRole={handleUpdateUserRole}
            onUpdateUserPlan={handleUpdateUserPlan}
            activities={appActivities}
            onLogActivity={handleLogActivity}
            onRefreshData={refreshAdminDirectory}
            onNavigateHome={() => setActiveRoute('home')}
            darkMode={darkMode}
          />
        )}

        {/* LEGAL, SUPPORT, SOURCES & SITEMAP PAGES */}
        {(activeRoute === 'about' ||
          activeRoute === 'privacy' ||
          activeRoute === 'terms' ||
          activeRoute === 'contact' ||
          activeRoute === 'sources' ||
          activeRoute === 'faq' ||
          activeRoute === 'sitemap') && (
          <LegalAndSupportView
            activePage={activeRoute}
            onNavigate={(r) => {
              setActiveRoute(r);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            errorReports={errorReports}
            onAddErrorReport={(rep) =>
              setErrorReports((prev) => [rep, ...prev])
            }
            darkMode={darkMode}
            onOpenCookieSettings={() => setShowCookieModal(true)}
            selectedClass={selectedClass}
          />
        )}
        </Suspense>
      </main>

      {/* =====================================================================
       * GLOBAL FOOTER (With Working Links to All Required Pages)
       * ===================================================================== */}
      <footer
        className={`no-print border-t py-8 px-4 sm:px-6 text-xs ${
          darkMode
            ? 'bg-slate-950 border-slate-900 text-slate-400'
            : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="w-full max-w-[1536px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-bold text-slate-900 dark:text-white text-sm mb-1">
              SmartStudy Hub — Free Classes 6–12 Educational Platform
            </div>
            <p className="text-xs text-slate-500 max-w-xl">
              © {new Date().getFullYear()} SmartStudy Hub. SmartStudy Hub is not affiliated with or endorsed by CBSE/NCERT. All original educational notes and explanations aligned with prescribed curriculum frameworks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-medium">
            <button
              type="button"
              onClick={() => setActiveRoute('about')}
              className="hover:underline"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('sources')}
              className="hover:underline"
            >
              Content Sources
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('faq')}
              className="hover:underline"
            >
              Help / FAQ
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('contact')}
              className="hover:underline"
            >
              Contact / Report Error
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('privacy')}
              className="hover:underline"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setShowCookieModal(true)}
              className="hover:underline text-teal-700 dark:text-teal-400 font-semibold"
            >
              Cookie &amp; Ad Settings
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('terms')}
              className="hover:underline"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('sitemap')}
              className="hover:underline"
            >
              Sitemap
            </button>
          </div>
        </div>
      </footer>

      {/* Cookie Consent Notice (Initial Prompt) */}
      {!cookieConsent && (
        <aside
          aria-label="Cookie & Privacy Consent Notice"
          className={`no-print fixed bottom-16 md:bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 p-4 rounded-2xl border shadow-2xl ${
            darkMode
              ? 'bg-slate-900 border-slate-700 text-slate-100'
              : 'bg-white border-slate-300 text-slate-900'
          }`}
        >
          <div className="text-xs font-bold text-teal-700 dark:text-teal-400 mb-1 flex items-center justify-between">
            <span>Cookie &amp; Advertising Preferences</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
            SmartStudy Hub uses cookies and local storage to preserve study progress and display non-intrusive educational promotions. <em>SmartStudy Hub is not affiliated with or endorsed by CBSE/NCERT.</em>
          </p>
          <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowCookieModal(true)}
              className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
            >
              Preferences
            </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.setItem('ssh_cookie_consent_v1', JSON.stringify('declined'));
                  } catch {}
                  setCookieConsent('declined');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.setItem('ssh_cookie_consent_v1', JSON.stringify('accepted'));
                  } catch {}
                  setCookieConsent('accepted');
                }}
                className="px-3.5 py-1.5 rounded-lg font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors"
              >
                Accept All
              </button>
          </div>
        </aside>
      )}

      {/* Cookie & Advertising Settings Modal */}
      {showCookieModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
        >
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl my-8 space-y-4 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
              <h2 id="cookie-settings-title" className="text-base font-bold text-slate-900 dark:text-white">
                Cookie &amp; Advertising Preferences
              </h2>
              <button
                type="button"
                onClick={() => setShowCookieModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              We respect your privacy. All core study modules (notes, quizzes, flashcards, calculators) remain 100% free and accessible regardless of your choices. Choose how advertising and analytics cookies operate:
            </p>

            <div className="space-y-3 text-xs">
              {/* Essential Cookies */}
              <div className="p-3.5 rounded-xl border border-teal-500/30 bg-teal-500/10 space-y-1">
                <div className="flex items-center justify-between font-bold text-teal-800 dark:text-teal-300">
                  <span>1. Essential Study Storage (Always Active)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-teal-600/20 uppercase font-mono">Required</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  Stores your active class, chapter bookmarks, custom notes, SM-2 flashcard intervals, and study planner tasks locally in your browser so you don&apos;t lose progress.
                </p>
              </div>

              {/* Personalized vs Non-Personalized Ads */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">
                  2. Advertising &amp; Third-Party Cookies
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  - <strong>Accept All:</strong> Enables Google AdSense to serve relevant educational advertisements based on browsing activity.
                  <br />
                  - <strong>Essential Only:</strong> Signals <code>requestNonPersonalizedAds = 1</code> to Google AdSense. Ads will only be contextual (based on the subject page being viewed) without user profiling.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Current Setting:</span>
              <span className="font-bold text-teal-700 dark:text-teal-400">
                {cookieConsent === 'accepted'
                  ? 'Accept All (Personalized & Non-Personalized)'
                  : cookieConsent === 'declined'
                  ? 'Essential Only (Non-Personalized Ads)'
                  : 'Not Configured (Default)'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  window.localStorage.setItem('ssh_cookie_consent_v1', JSON.stringify('declined'));
                  setCookieConsent('declined');
                  setShowCookieModal(false);
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Set to Essential Only
              </button>
              <button
                type="button"
                onClick={() => {
                  window.localStorage.setItem('ssh_cookie_consent_v1', JSON.stringify('accepted'));
                  setCookieConsent('accepted');
                  setShowCookieModal(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Fixed for Mobile Screens) */}
      {currentUser && (
        <nav aria-label="Mobile Bottom Navigation" className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around shadow-lg border-slate-200 dark:border-slate-800">
          {[
            { id: 'home', label: 'Home', icon: Compass },
            { id: 'notes', label: 'Notes', icon: BookOpen },
            { id: 'quizzes', label: 'Quizzes', icon: HelpCircle },
            { id: 'papers', label: 'Papers', icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRoute(item.id as ActiveRoute)}
                className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowMobileMoreModal(true)}
            className="flex flex-col items-center py-1 px-3 rounded-xl text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </nav>
      )}

      {/* Mobile More Modes Drawer Modal */}
      {currentUser && showMobileMoreModal && (
        <div className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
          <div className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-4 ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>All SmartStudy Modes &amp; Tools</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowMobileMoreModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'home', label: 'Home Dashboard', icon: Compass },
                { id: 'notes', label: 'Notes Reader', icon: BookOpen },
                { id: 'quizzes', label: 'Quizzes', icon: HelpCircle },
                { id: 'papers', label: 'Paper Creator', icon: FileText },
                { id: 'evaluator', label: 'Answer Evaluator', icon: FileCheck2 },
                { id: 'rpg', label: 'Study RPG', icon: Flame },
                { id: 'offline', label: 'Offline Mode', icon: WifiOff },
                { id: 'chat', label: 'AI Study Tutor', icon: MessageSquare },
                { id: 'ai-study', label: 'AI Study Generator', icon: Sparkles },
                { id: 'flashcards', label: 'Flashcards', icon: Layers },
                { id: 'planner', label: 'Study Planner', icon: Calendar },
                { id: 'pricing', label: 'Plans & Premium', icon: Database },
                { id: 'profile', label: 'Student Profile', icon: User },
                ...(isAdmin ? [{ id: 'admin' as const, label: 'Admin Panel', icon: Shield }] : []),
              ].map((m) => {
                const Icon = m.icon;
                const isActive = activeRoute === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setShowMobileMoreModal(false);
                      setActiveRoute(m.id as ActiveRoute);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : darkMode
                        ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="line-clamp-1">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
