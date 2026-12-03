export type ClassNumber = 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type ContentStatus =
  | 'Verified'
  | 'Fully reviewed'
  | 'Notes complete'
  | 'Notes partially complete'
  | 'Chapter list verified'
  | 'Not Yet Added'
  | 'Custom';

export type CompletenessStatus =
  | 'Missing'
  | 'Chapter list verified'
  | 'Notes partially complete'
  | 'Notes complete'
  | 'Quiz bank incomplete'
  | 'Quiz bank ready'
  | 'Fully reviewed';

export type NotesCompletenessStatus =
  | 'Missing'
  | 'Notes partially complete'
  | 'Notes complete';

export type QuizCompletenessStatus =
  | 'Quiz bank incomplete'
  | 'Quiz bank ready';

export type QuestionCategory =
  | 'Concept'
  | 'Application'
  | 'Reasoning'
  | 'Numerical'
  | 'Exam-Style';

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Challenging';

export interface DefinitionItem {
  term: string;
  meaning: string;
}

export interface FormulaItem {
  name: string;
  expression: string;
  symbols: string;
  usageNote?: string;
}

export interface WorkedExample {
  id: string;
  difficulty: 'Easy' | 'Medium' | 'Challenging' | 'Hard';
  question: string;
  steps: string[];
  finalAnswer: string;
}

export interface TopicSection {
  id: string;
  title: string;
  explanation: string[];
  keyPoints: string[];
  examples?: WorkedExample[];
}

export interface StudyTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface DiagramDescription {
  title: string;
  description: string;
  keyLabels?: string[];
}

export interface DistinctionItem {
  title: string;
  items: string[];
}

export interface PracticeQuestionItem {
  id: string;
  question: string;
  answer: string;
  explanation: string;
}

export interface ChapterData {
  id: string;
  classNum: ClassNumber;
  subjectId: string;
  bookTitle: string;
  chapterNumber: number;
  title: string;
  edition: string;
  sourceUrl?: string;
  verificationDate?: string;
  status: ContentStatus;
  isCustom?: boolean;
  overview: string;
  learningObjectives: string[];
  topicChecklist?: string[];
  topics: TopicSection[];
  definitions: DefinitionItem[];
  importantFacts?: string[];
  formulas: FormulaItem[];
  diagramsExplained?: DiagramDescription[];
  distinctions?: DistinctionItem[];
  commonMistakes: string[];
  tables?: StudyTable[];
  summary: string;
  quickRevision: string[];
  practiceQuestions: PracticeQuestionItem[];
}

export interface SubjectInfo {
  id: string;
  name: string;
  classes: ClassNumber[];
  bookTitles: Partial<Record<ClassNumber, string>>;
  booksByClass?: Partial<Record<ClassNumber, string[]>>;
  category: 'Core' | 'Science' | 'Commerce' | 'Humanities' | 'Language' | 'Elective';
  description: string;
}

export interface QuizQuestion {
  id: string;
  classNum: ClassNumber;
  subjectId: string;
  chapterId: string;
  difficulty: 'Easy' | 'Medium' | 'Challenging' | 'Hard';
  category?: QuestionCategory;
  sourceType?: 'Curriculum-Derived' | 'AI-Generated' | 'Custom-User';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  timestamp: string;
  classNum: ClassNumber;
  subjectId: string;
  chapterId: string;
  chapterTitle: string;
  difficultySelected?: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  answers: {
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }[];
}

export interface FlashcardItem {
  id: string;
  classNum: ClassNumber;
  subjectId: string;
  chapterId: string;
  front: string;
  back: string;
  category?: string;
  isCustom?: boolean;
}

export type FlashcardReviewStatus = 'unseen' | 'learned' | 'needs_revision';

export type FlashcardConfidenceLevel = 0 | 2 | 3 | 4 | 5;

export interface FlashcardSm2State {
  cardId: string;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: string; // ISO timestamp
  lastReviewedAt: string; // ISO timestamp
  lastConfidence: FlashcardConfidenceLevel;
  status: FlashcardReviewStatus;
}

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  classNum: ClassNumber;
  subjectId: string;
  chapterId?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM (24-hour format for Web Notifications API)
  reminderEnabled?: boolean;
  notifiedAt?: string;
  durationMinutes: number;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
  createdAt: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  subject: string;
  topicOrGoal: string;
}

export interface ErrorReportItem {
  id: string;
  createdAt: string;
  category: 'Content Correction' | 'Technical Bug' | 'General Feedback' | 'Question Suggestion';
  classNum?: ClassNumber;
  subject?: string;
  chapterTitle?: string;
  description: string;
  status: 'Saved Locally';
}

export interface AdConfiguration {
  enabled: boolean;
  providerName: string;
  publisherId: string;
  homeBannerUnitId: string;
  notesFooterUnitId: string;
  rewardedAdUnitId?: string;
  rewardedAdsEnabled?: boolean;
  childDirectedTreatment: boolean;
}

export type AiStudyGenerationMode =
  | 'notes'
  | 'quiz'
  | 'notes_and_quiz'
  | 'flashcards'
  | 'revision_sheet';

export type StudyLanguage = 'English' | 'Hindi' | 'Hinglish';

export interface GroundingSource {
  uri: string;
  title: string;
}

export type GeminiModelTier =
  | 'gemini-3.1-flash-lite'
  | 'gemini-3-flash-preview'
  | 'gemini-3.8-flash';

export type TutorPersonaRole =
  | 'general_ai'
  | 'clean_notes'
  | 'exam_examiner'
  | 'math_solver'
  | 'socratic_coach';

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelUsed: string;
  tutorRole: TutorPersonaRole;
  groundingSources?: GroundingSource[];
}

export interface AiGeneratedStudyItem {
  id: string;
  createdAt: string;
  userId: string;
  topic: string;
  chapterTitle: string;
  subject: string;
  classNum: ClassNumber;
  language: StudyLanguage;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  depth: 'Standard' | 'Deep Textbook' | 'Quick Exam Revision';
  mode: AiStudyGenerationMode;
  generationSource: 'Live Gemini AI' | 'Structured Curriculum Engine (Free Local Mode)';
  groundingSources?: GroundingSource[];
  notes?: ChapterData;
  quizQuestions?: QuizQuestion[];
  flashcards?: FlashcardItem[];
  revisionSheet?: {
    title: string;
    keyConcepts: string[];
    importantFormulasAndRules: string[];
    examTips: string[];
    quickSummary: string;
  };
}

export type SubscriptionPlan = 'free' | 'premium';
export type SubscriptionStatus = 'inactive' | 'active' | 'expired' | 'cancelled';

export interface UserSubscriptionRecord {
  uid?: string;
  plan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartAt: string | null;
  subscriptionEndAt: string | null;
  subscriptionProvider: string | null;
  subscriptionReference: string | null;
  updatedAt?: string;
}

export interface DailyUsageLimitsConfig {
  notesLimitPerDay: number;
  quizLimitPerDay: number;
  flashcardsLimitPerDay: number;
  chatLimitPerDay: number;
  searchGroundingLimitPerDay: number;
  paperLimitPerDay?: number;
  evaluatorLimitPerDay?: number;
  rewardBonusNotes: number;
  rewardBonusQuiz: number;
  rewardBonusFlashcards: number;
}

export interface DailyUsageState {
  dateKey: string; // YYYY-MM-DD (UTC)
  userId: string;
  notesUsed: number;
  quizUsed: number;
  flashcardsUsed: number;
  chatUsed: number;
  searchGroundingUsed: number;
  paperUsed?: number;
  evaluatorUsed?: number;
  bonusNotesEarned: number;
  bonusQuizEarned: number;
  bonusFlashcardsEarned: number;
  rewardedAdWatchCountToday: number;
}

export type UserRole = 'admin' | 'user';

export type ActivityCategory =
  | 'Auth'
  | 'Study'
  | 'Quiz'
  | 'Flashcard'
  | 'Planner'
  | 'AI Tutor'
  | 'Admin Action';

export interface AppActivityItem {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole?: UserRole;
  category: ActivityCategory;
  action: string;
  details: string;
  timestamp: string;
}

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  emailVerified?: boolean;
  role?: UserRole;
  plan?: SubscriptionPlan;
  subscriptionPlan?: SubscriptionPlan;
  subscriptionStatus?: SubscriptionStatus;
  subscriptionStartAt?: string | null;
  subscriptionEndAt?: string | null;
  subscriptionProvider?: string | null;
  subscriptionReference?: string | null;
  preferredClass: ClassNumber;
  preferredStream?: string;
  targetExam?: string;
  schoolName?: string;
  bio?: string;
  learningGoals?: string;
  unlockedArgonCredits?: number;
  photoURL?: string;
  createdAt: string;
  lastActiveAt?: string;
  authToken?: string;
  authProvider:
    | 'SmartStudy Server + Local Encrypted Auth'
    | 'Google Sign-In (Firebase Auth & Firestore)'
    | 'Email/Password'
    | 'Google'
    | 'Server Session';
}

export interface UserStudyContextSummary {
  fullName: string;
  email: string;
  preferredClass: ClassNumber;
  preferredStream: string;
  targetExam: string;
  schoolName: string;
  bio: string;
  learningGoals: string;
  completedChapters: string[];
  bookmarkedChapters: string[];
  readTopicsCount: number;
  recentQuizSummary: string[];
  flashcardsMasteredCount: number;
  flashcardsDueCount: number;
  pendingStudyTasks: string[];
}

export type RpgEventType =
  | 'chapter_completed'
  | 'topic_read'
  | 'quiz_completed'
  | 'question_paper_completed'
  | 'study_task_completed'
  | 'flashcard_session_completed'
  | 'answer_evaluated';

export interface RpgMissionItem {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  xpReward: number;
  completed: boolean;
  completedAt?: string;
  actionRoute: ActiveRoute;
}

export interface RpgBadgeItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category: 'Streak' | 'Mastery' | 'Quiz' | 'Exam' | 'Consistency';
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
}

export interface RpgXpLogEntry {
  id: string;
  eventType: RpgEventType;
  referenceId: string;
  xpAwarded: number;
  description: string;
  timestamp: string;
}

export interface UserRpgStats {
  chaptersCompleted: number;
  topicsRead: number;
  quizzesCompleted: number;
  totalQuizQuestionsAnswered: number;
  highAccuracyQuizzes: number;
  questionPapersCompleted: number;
  studyTasksCompleted: number;
  flashcardsReviewed: number;
  answersEvaluated: number;
}

export interface UserRpgProfile {
  uid: string;
  totalXp: number;
  level: number;
  rankTitle: string;
  currentLevelXp: number;
  nextLevelXpRequired: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastActiveDateKey: string | null;
  activeDateKeys: string[];
  dailyMissionsDateKey: string;
  dailyMissions: RpgMissionItem[];
  badges: RpgBadgeItem[];
  xpHistory: RpgXpLogEntry[];
  awardedEventKeys: string[];
  stats: UserRpgStats;
  updatedAt: string;
}

export type PaperQuestionType =
  | 'mcq'
  | 'fill_blank'
  | 'true_false'
  | 'short_answer'
  | 'long_answer'
  | 'numerical';

export type PaperDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Mixed';

export interface PaperQuestionItem {
  id: string;
  questionNumber: number;
  sectionId: string;
  sectionTitle: string;
  type: PaperQuestionType;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  chapterId: string;
  chapterTitle: string;
  topicTag: string;
  prompt: string;
  options?: [string, string, string, string] | [string, string];
  correctOptionIndex?: 0 | 1 | 2 | 3;
  expectedAnswer: string;
  explanation: string;
  markingSchemePoints: string[];
  sourceLabel: 'Curriculum-Aligned Bank' | 'AI-Generated Practice Question';
}

export interface PaperSection {
  id: string;
  title: string;
  instructions: string;
  questionType: PaperQuestionType;
  marksPerQuestion: number;
  totalSectionMarks: number;
  questions: PaperQuestionItem[];
}

export interface GeneratedQuestionPaper {
  id: string;
  uid: string;
  title: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapterIds: string[];
  chapterTitles: string[];
  totalMarks: number;
  durationMinutes: number;
  difficulty: PaperDifficulty;
  includeAnswerKey: boolean;
  includeExplanations: boolean;
  generationSource:
    | 'Curriculum-Aligned Generator'
    | 'Live Gemini AI + Curriculum Validator';
  sections: PaperSection[];
  questions: PaperQuestionItem[];
  createdAt: string;
}

export interface QuestionPaperQuestionResult {
  questionId: string;
  questionNumber: number;
  type: PaperQuestionType;
  maxMarks: number;
  studentAnswer: string;
  selectedOptionIndex?: number | null;
  isObjective: boolean;
  isCorrect?: boolean;
  marksAwarded: number;
  feedback: string;
  evaluationSource:
    | 'Auto-Graded Objective'
    | 'AI-Estimated Descriptive'
    | 'Self-Check Rubric';
  topicTag: string;
  chapterTitle: string;
}

export interface QuestionPaperAttempt {
  id: string;
  paperId: string;
  uid: string;
  paperTitle: string;
  classNum: ClassNumber;
  subjectName: string;
  startedAt: string;
  submittedAt: string;
  timeTakenSeconds: number;
  totalMarks: number;
  objectiveMarksPossible: number;
  objectiveMarksScored: number;
  descriptiveMarksPossible: number;
  descriptiveMarksEstimated: number;
  totalScoreObtained: number;
  accuracyPercent: number;
  questionResults: QuestionPaperQuestionResult[];
  weakTopicsToRevise: string[];
}

export type OfflineMaterialType =
  | 'chapter_notes'
  | 'flashcard_deck'
  | 'question_paper';

export interface OfflineSavedItem {
  id: string;
  uid: string;
  type: OfflineMaterialType;
  title: string;
  subtitle: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapterId?: string;
  savedAt: string;
  updatedAt: string;
  sizeBytes: number;
  payload: {
    chapter?: ChapterData;
    flashcards?: FlashcardItem[];
    paper?: GeneratedQuestionPaper;
  };
}

export interface OfflinePendingSyncAction {
  id: string;
  uid: string;
  actionType:
    | 'chapter_completed'
    | 'topic_read'
    | 'flashcard_reviewed'
    | 'paper_attempt';
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface AnswerEvaluationRecord {
  id: string;
  uid: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapterId?: string;
  chapterTitle?: string;
  questionText: string;
  maxMarks: 2 | 3 | 5 | 10;
  studentAnswerText: string;
  hasHandwrittenImage: boolean;
  imageMimeType?: string;
  modelAnswerOrRubric?: string;
  estimatedScore: number;
  scoreLabel: string;
  isEstimateWithoutRubric: boolean;
  keyPointsCovered: string[];
  missingPoints: string[];
  mistakesIdentified: string[];
  improvementSuggestions: string[];
  sampleModelAnswer: string;
  conciseRevisionTip: string;
  evaluatorModel: string;
  createdAt: string;
}

export type ActiveRoute =
  | 'home'
  | 'notes'
  | 'quizzes'
  | 'ai-study'
  | 'chat'
  | 'flashcards'
  | 'planner'
  | 'progress'
  | 'tools'
  | 'rpg'
  | 'papers'
  | 'offline'
  | 'evaluator'
  | 'pricing'
  | 'profile'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'sources'
  | 'faq'
  | 'sitemap'
  | 'admin';

