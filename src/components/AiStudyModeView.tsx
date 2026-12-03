import React, { useState, useMemo, useEffect } from 'react';
import {
  AdConfiguration,
  AiGeneratedStudyItem,
  AiStudyGenerationMode,
  ChapterData,
  ClassNumber,
  DailyUsageLimitsConfig,
  DailyUsageState,
  FlashcardItem,
  QuizAttempt,
  StudyLanguage,
  SubjectInfo,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  evaluateDailyQuota,
  generateStructuredStudyMaterialFallback,
  recordAiGenerationUsage,
} from '../utils/aiStudyEngine';
import { exportChapterNotesToPdf } from '../utils/pdfExporter';
import { evaluateQuizSubmission } from '../utils/calculators';
import { MarkdownMessage } from './MarkdownMessage';
import { QuotaIndicator } from './QuotaIndicator';
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  Layers,
  FileText,
  Download,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  AlertCircle,
  BookmarkPlus,
} from 'lucide-react';

interface AiStudyModeViewProps {
  selectedClass: ClassNumber;
  subjects: SubjectInfo[];
  userId: string;
  authToken?: string;
  usageState: DailyUsageState;
  onUpdateUsageState: (next: DailyUsageState) => void;
  savedAiItems: AiGeneratedStudyItem[];
  onSaveAiItem: (item: AiGeneratedStudyItem) => void;
  onDeleteAiItem: (id: string) => void;
  onSaveNotesToChapters: (chapter: ChapterData) => void;
  onSaveFlashcardsToDeck: (cards: FlashcardItem[]) => void;
  onRecordQuizAttempt: (attempt: QuizAttempt) => void;
  adConfig: AdConfiguration;
  onOpenAdConfig: () => void;
  onOpenPricing?: () => void;
  darkMode: boolean;
  isPremium?: boolean;
  onWatchAdReward?: () => void;
  onSelectClass?: (cls: ClassNumber) => void;
}

export const AiStudyModeView: React.FC<AiStudyModeViewProps> = ({
  selectedClass,
  subjects,
  userId,
  authToken,
  usageState,
  onUpdateUsageState,
  savedAiItems,
  onSaveAiItem,
  onDeleteAiItem,
  onSaveNotesToChapters,
  onSaveFlashcardsToDeck,
  onRecordQuizAttempt,
  adConfig,
  onOpenAdConfig,
  onOpenPricing,
  darkMode,
  isPremium = false,
  onWatchAdReward,
  onSelectClass,
}) => {
  const [topic, setTopic] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [studyClass, setStudyClass] = useState<ClassNumber>(selectedClass);

  useEffect(() => {
    setStudyClass(selectedClass);
  }, [selectedClass]);

  const [subjectName, setSubjectName] = useState('Science');
  const [language, setLanguage] = useState<StudyLanguage>('English');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Mixed'>('Mixed');
  const [depth, setDepth] = useState<'Standard' | 'Deep Textbook' | 'Quick Exam Revision'>('Deep Textbook');
  const [mode, setMode] = useState<AiStudyGenerationMode>('notes_and_quiz');
  const [quizCount, setQuizCount] = useState<number>(10);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const [activeItem, setActiveItem] = useState<AiGeneratedStudyItem | null>(
    () => savedAiItems[0] || null
  );
  const [activeTabInItem, setActiveTabInItem] = useState<
    'notes' | 'quiz' | 'flashcards' | 'revision'
  >('notes');

  // Interactive Quiz Runner inside AI Study Mode
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const limits: DailyUsageLimitsConfig = isPremium
    ? PLANNED_PREMIUM_DAILY_USAGE_LIMITS
    : DEFAULT_DAILY_USAGE_LIMITS;
  const quota = useMemo(
    () => evaluateDailyQuota(usageState, limits, mode),
    [usageState, limits, mode]
  );

  const handleGenerateStudyMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setErrorMsg('Please enter a custom topic or chapter concept to study.');
      return;
    }

    if (!quota.allowed) {
      setErrorMsg(
        quota.reason ||
          'You have reached your daily free limit for this generation type.'
      );
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai-study/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          topic: trimmedTopic,
          chapterTitle: chapterTitle.trim() || trimmedTopic,
          subject: subjectName,
          classNum: studyClass,
          language,
          difficulty,
          depth,
          mode,
          quizQuestionCount: quizCount,
          userId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const generated: AiGeneratedStudyItem = data.item;
        onSaveAiItem(generated);
        if (data.usage) {
          onUpdateUsageState(data.usage);
        } else {
          onUpdateUsageState(recordAiGenerationUsage(usageState, mode));
        }
        setActiveItem(generated);
        setQuizAnswers({});
        setQuizSubmitted(false);
        if (mode === 'quiz') setActiveTabInItem('quiz');
        else if (mode === 'flashcards') setActiveTabInItem('flashcards');
        else if (mode === 'revision_sheet') setActiveTabInItem('revision');
        else setActiveTabInItem('notes');
      } else {
        const errData = await response.json().catch(() => ({}));
        if (errData?.usage) {
          onUpdateUsageState(errData.usage);
        }
        // Strict Quota Enforcement: Never bypass 429 limit_reached or 400/401/403 with client-side fallback
        if (
          response.status === 429 ||
          response.status === 400 ||
          response.status === 401 ||
          response.status === 403 ||
          errData?.code === 'limit_reached'
        ) {
          setErrorMsg(
            errData?.error ||
              'You have reached your daily Free-tier limit for this generation type. Your quota resets at 00:00 UTC. Premium (₹99/month) is Coming Soon.'
          );
          return;
        }
        setErrorMsg(
          errData?.error ||
            'Unable to generate study material right now. Please try again.'
        );
      }
    } catch {
      if (!quota.allowed) {
        setErrorMsg(
          quota.reason ||
            'You have reached your daily Free-tier limit. Your quota resets at 00:00 UTC.'
        );
        return;
      }
      setErrorMsg(
        'Network error while contacting the SmartStudy Hub generation server. Please check your connection and try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitCustomQuiz = () => {
    if (!activeItem?.quizQuestions) return;
    setQuizSubmitted(true);
    const evalRes = evaluateQuizSubmission(activeItem.quizQuestions, quizAnswers);
    const attempt: QuizAttempt = {
      id: `ai-quiz-att-${Date.now()}`,
      timestamp: new Date().toISOString(),
      classNum: activeItem.classNum,
      subjectId: activeItem.subject.toLowerCase().replace(/\s+/g, '-'),
      chapterId: activeItem.id,
      chapterTitle: `[AI/Custom] ${activeItem.topic} (${activeItem.chapterTitle})`,
      difficultySelected: activeItem.difficulty,
      totalQuestions: evalRes.totalQuestions,
      correctCount: evalRes.correctCount,
      scorePercent: evalRes.scorePercent,
      answers: evalRes.details,
    };
    onRecordQuizAttempt(attempt);
  };

  return (
    <div className="w-full space-y-6">
      <QuotaIndicator
        featureName="AI Custom Topic Study"
        used={
          mode === 'quiz'
            ? usageState.quizUsed
            : mode === 'flashcards'
            ? usageState.flashcardsUsed
            : usageState.notesUsed
        }
        max={
          mode === 'quiz'
            ? limits.quizLimitPerDay + (usageState.bonusQuizEarned || 0)
            : mode === 'flashcards'
            ? limits.flashcardsLimitPerDay + (usageState.bonusFlashcardsEarned || 0)
            : limits.notesLimitPerDay + (usageState.bonusNotesEarned || 0)
        }
        isPremium={isPremium}
        onOpenPricing={onOpenPricing}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>AI Study Mode · Study Any Topic (Classes 6–12)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Study Any Custom Topic — Notes, Quizzes, Flashcards &amp; Revision Sheets
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Enter any chapter topic, concept, or question in English, Hindi, or Hinglish. All generated material is clearly labeled as AI / Custom Study Material and saved to your personal library so reopening or downloading PDFs never consumes daily credits.
          </p>
        </div>
      </div>

      {/* Daily Free Quota & Rewarded Ad Status Dashboard */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200/90'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Free Plan Daily AI Quota ({usageState.dateKey} UTC) — Resets Daily at 00:00 UTC
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Reopening or downloading saved material uses <strong className="text-indigo-600 dark:text-indigo-400">0 credits</strong>
            </span>
            {onOpenPricing && (
              <button
                type="button"
                onClick={onOpenPricing}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer"
              >
                Free vs Premium (₹99/mo · Coming Soon) →
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div
            className={`rounded-2xl border p-4 transition-all ${
              darkMode
                ? 'bg-slate-800/60 border-slate-700'
                : 'bg-indigo-50/50 border-indigo-100'
            }`}
          >
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              AI Detailed Notes / Revision Sheets
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
              {quota.notesRemaining} left today{' '}
              <span className="text-xs font-normal text-slate-500">
                ({usageState.notesUsed} / {quota.notesMax} used)
              </span>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 transition-all ${
              darkMode
                ? 'bg-slate-800/60 border-slate-700'
                : 'bg-teal-50/50 border-teal-100'
            }`}
          >
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              AI Custom Quiz Sessions
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
              {quota.quizRemaining} left today{' '}
              <span className="text-xs font-normal text-slate-500">
                ({usageState.quizUsed} / {quota.quizMax} used)
              </span>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 transition-all ${
              darkMode
                ? 'bg-slate-800/60 border-slate-700'
                : 'bg-violet-50/50 border-violet-100'
            }`}
          >
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              AI Flashcard Decks
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
              {quota.flashcardsRemaining} left today{' '}
              <span className="text-xs font-normal text-slate-500">
                ({usageState.flashcardsUsed} / {quota.flashcardsMax} used)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Generator Form & Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Topic Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <div
            className={`rounded-xl border p-5 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-lg font-bold mb-4">
              Configure Custom Topic Study Session
            </h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleGenerateStudyMaterial} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  1. Topic or Concept to Study *
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Snell's Law of Refraction, Photosynthesis, Quadratic Formula, GST..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  2. Chapter / Unit Context (optional)
                </label>
                <input
                  type="text"
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  placeholder="e.g., Light — Reflection and Refraction"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    3. Class Level
                  </label>
                  <select
                    value={studyClass}
                    onChange={(e) => {
                      const nextClass = Number(e.target.value) as ClassNumber;
                      setStudyClass(nextClass);
                      onSelectClass?.(nextClass);
                    }}
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    {CLASS_LIST.map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    4. Subject
                  </label>
                  <select
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    5. Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as StudyLanguage)}
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="English">English</option>
                    <option value="Hinglish">Hinglish</option>
                    <option value="Hindi">Hindi (हिंदी)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    6. Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(
                        e.target.value as 'Easy' | 'Medium' | 'Hard' | 'Mixed'
                      )
                    }
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="Mixed">Mixed</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    7. Depth
                  </label>
                  <select
                    value={depth}
                    onChange={(e) =>
                      setDepth(
                        e.target.value as
                          | 'Standard'
                          | 'Deep Textbook'
                          | 'Quick Exam Revision'
                      )
                    }
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="Deep Textbook">Deep Textbook</option>
                    <option value="Standard">Standard</option>
                    <option value="Quick Exam Revision">Quick Revision</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  8. Generation Mode
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      {
                        id: 'notes_and_quiz',
                        label: 'Mode C: Generate Detailed Notes + Practice Quiz',
                      },
                      {
                        id: 'notes',
                        label: 'Mode A: Generate Detailed Notes Only',
                      },
                      {
                        id: 'quiz',
                        label: 'Mode B: Generate Topic Practice Quiz Only',
                      },
                      {
                        id: 'flashcards',
                        label: 'Mode D: Generate Active-Recall Flashcards',
                      },
                      {
                        id: 'revision_sheet',
                        label: 'Mode E: Generate Short Exam Revision Sheet',
                      },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        mode === m.id
                          ? 'border-teal-600 bg-teal-500/10 text-teal-800 dark:text-teal-300'
                          : darkMode
                          ? 'border-slate-800 bg-slate-800/50 text-slate-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {(mode === 'quiz' || mode === 'notes_and_quiz') && (
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Number of Quiz Questions
                  </label>
                  <select
                    value={quizCount}
                    onChange={(e) => setQuizCount(Number(e.target.value))}
                    className={`w-full px-3 py-2 rounded-lg border text-xs ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value={5}>5 Questions</option>
                    <option value={10}>10 Questions</option>
                    <option value={15}>15 Questions</option>
                    <option value={20}>20 Questions</option>
                    <option value={30}>30 Questions</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white disabled:opacity-50 transition-all shadow-md hover:shadow-lg min-h-[46px] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 fill-white" />
                {isGenerating
                  ? 'Generating Structured Study Material...'
                  : 'Generate Custom Study Material'}
              </button>
            </form>
          </div>

          {/* Saved AI Study Library (Zero Credits to Reopen) */}
          <div
            className={`rounded-xl border p-5 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-base font-bold mb-1">
              Your Saved AI / Custom Study Library ({savedAiItems.length})
            </h2>
            <p className="text-xs text-slate-500 mb-3">
              Click any item below to reopen its notes, quiz, or flashcards at zero credit cost.
            </p>
            {savedAiItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No custom topics generated yet. Enter any topic above to build your first study pack!
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {savedAiItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                      activeItem?.id === item.id
                        ? 'border-teal-600 bg-teal-500/10'
                        : darkMode
                        ? 'border-slate-800 bg-slate-800/40'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveItem(item);
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                        if (item.mode === 'quiz') setActiveTabInItem('quiz');
                        else if (item.mode === 'flashcards')
                          setActiveTabInItem('flashcards');
                        else if (item.mode === 'revision_sheet')
                          setActiveTabInItem('revision');
                        else setActiveTabInItem('notes');
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                        Class {item.classNum} · {item.subject} · {item.language}
                      </div>
                      <div className="font-bold text-xs sm:text-sm truncate">
                        {item.topic}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteAiItem(item.id);
                        if (activeItem?.id === item.id) {
                          setActiveItem(null);
                        }
                      }}
                      aria-label={`Delete ${item.topic}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Generated Study Material Viewer */}
        <div className="lg:col-span-7">
          {!activeItem ? (
            <div
              className={`rounded-2xl border p-8 text-center h-full flex flex-col items-center justify-center ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Sparkles className="w-10 h-10 text-teal-600 mb-3" />
              <h2 className="text-lg font-bold mb-1">
                Ready to Study Any Topic
              </h2>
              <p className="text-sm text-slate-500 max-w-md">
                Enter any topic on the left (e.g. "Ohm's Law &amp; Resistivity", "Photosynthesis Light Reaction", "Trigonometric Identities", or "Panchayati Raj") and choose Notes, Quiz, Flashcards, or Revision Sheet.
              </p>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              {actionBanner && (
                <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                  <span>✓ {actionBanner}</span>
                  <button
                    type="button"
                    onClick={() => setActionBanner(null)}
                    className="underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                  <span>
                    <strong>AI / Custom Study Material</strong> · Class{' '}
                    {activeItem.classNum} {activeItem.subject} ·{' '}
                    {activeItem.language}
                  </span>
                  <span className="font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
                    Source: {activeItem.generationSource}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  {activeItem.topic}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chapter / Context: {activeItem.chapterTitle} · Depth:{' '}
                  {activeItem.depth} · Difficulty: {activeItem.difficulty}
                </p>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {activeItem.notes && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTabInItem('notes')
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          activeTabInItem === 'notes'
                            ? 'bg-teal-700 text-white'
                            : darkMode
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Detailed Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeItem.notes) return;
                          const fn = exportChapterNotesToPdf(
                            activeItem.notes,
                            activeItem.subject
                          );
                          setActionBanner(`Downloaded PDF: ${fn} (0 credits used)`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeItem.notes) return;
                          onSaveNotesToChapters(activeItem.notes);
                          setActionBanner(
                            `Saved "${activeItem.topic}" to your Custom Chapters in Notes!`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-600 text-teal-700 dark:text-teal-400"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Add to Notes Catalogue
                      </button>
                    </>
                  )}
                  {activeItem.quizQuestions &&
                    activeItem.quizQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTabInItem('quiz')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          activeTabInItem === 'quiz'
                            ? 'bg-teal-700 text-white'
                            : darkMode
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        Topic Quiz ({activeItem.quizQuestions.length} Qs)
                      </button>
                    )}
                  {activeItem.flashcards && activeItem.flashcards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTabInItem('flashcards')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        activeTabInItem === 'flashcards'
                          ? 'bg-teal-700 text-white'
                          : darkMode
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Flashcards ({activeItem.flashcards.length})
                    </button>
                  )}
                  {activeItem.revisionSheet && (
                    <button
                      type="button"
                      onClick={() => setActiveTabInItem('revision')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        activeTabInItem === 'revision'
                          ? 'bg-teal-700 text-white'
                          : darkMode
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Short Revision Sheet
                    </button>
                  )}
                </div>
              </div>

              {/* TAB 1: DETAILED NOTES */}
              {activeTabInItem === 'notes' && activeItem.notes && (
                <div className="space-y-6 text-sm leading-relaxed">
                  <MarkdownMessage content={activeItem.notes.overview} darkMode={darkMode} />

                  {activeItem.notes.topics.map((t) => (
                    <section
                      key={t.id}
                      className="pt-4 border-t border-slate-200 dark:border-slate-800"
                    >
                      <h3 className="text-base sm:text-lg font-bold mb-2">
                        {t.title}
                      </h3>
                      <div className="space-y-2 text-slate-700 dark:text-slate-300">
                        {t.explanation.map((p, i) => (
                          <MarkdownMessage key={i} content={p} darkMode={darkMode} />
                        ))}
                      </div>
                      {t.keyPoints.length > 0 && (
                        <ul className="mt-3 list-disc list-inside space-y-1 text-xs sm:text-sm text-teal-800 dark:text-teal-300">
                          {t.keyPoints.map((kp, kIdx) => (
                            <li key={kIdx}>
                              <MarkdownMessage content={kp} darkMode={darkMode} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}

                  {activeItem.notes.formulas && activeItem.notes.formulas.length > 0 && (
                    <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
                      <h3 className="text-base font-bold text-teal-700 dark:text-teal-400 mb-2">
                        Key Formulas &amp; Equations
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeItem.notes.formulas.map((f, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-lg border ${
                              darkMode
                                ? 'bg-slate-800/40 border-slate-700'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="font-bold text-xs text-slate-500 mb-1">
                              {f.name}
                            </div>
                            <MarkdownMessage content={`$$${f.expression}$$`} darkMode={darkMode} />
                            {f.symbols && (
                              <div className="text-xs text-slate-500 mt-1">
                                <MarkdownMessage content={f.symbols} darkMode={darkMode} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {activeItem.notes.definitions.length > 0 && (
                    <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
                      <h3 className="text-base font-bold mb-2">
                        Key Definitions
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeItem.notes.definitions.map((d, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-lg border ${
                              darkMode
                                ? 'bg-slate-800/40 border-slate-700'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="font-bold text-teal-700 dark:text-teal-400">
                              {d.term}
                            </div>
                            <div className="text-xs mt-1">
                              <MarkdownMessage content={d.meaning} darkMode={darkMode} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {activeItem.notes.commonMistakes.length > 0 && (
                    <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
                      <h3 className="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">
                        Common Mistakes to Avoid
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
                        {activeItem.notes.commonMistakes.map((cm, i) => (
                          <li key={i}>
                            <MarkdownMessage content={cm} darkMode={darkMode} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}

              {/* TAB 2: TOPIC QUIZ */}
              {activeTabInItem === 'quiz' && activeItem.quizQuestions && (
                <div className="space-y-5">
                  {quizSubmitted && (
                    <div className="p-4 rounded-xl border border-teal-500/40 bg-teal-500/10 text-sm">
                      <strong>Quiz Submitted!</strong> Score:{' '}
                      {
                        evaluateQuizSubmission(
                          activeItem.quizQuestions,
                          quizAnswers
                        ).correctCount
                      }{' '}
                      / {activeItem.quizQuestions.length} (
                      {
                        evaluateQuizSubmission(
                          activeItem.quizQuestions,
                          quizAnswers
                        ).scorePercent
                      }
                      %)
                    </div>
                  )}

                  {activeItem.quizQuestions.map((q, qIdx) => {
                    const sel = quizAnswers[q.id] ?? null;
                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-xl border ${
                          darkMode
                            ? 'bg-slate-800/40 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="text-xs text-slate-500 mb-1">
                          Q{qIdx + 1} · {q.category || 'Concept'} ·{' '}
                          {q.difficulty}
                        </div>
                        <p className="font-bold text-sm mb-3 whitespace-pre-line">
                          {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isPicked = sel === oIdx;
                            const isRight = q.correctIndex === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => {
                                  if (!quizSubmitted) {
                                    setQuizAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: oIdx,
                                    }));
                                  }
                                }}
                                className={`w-full text-left p-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between ${
                                  quizSubmitted
                                    ? isRight
                                      ? 'border-emerald-600 bg-emerald-500/10 font-semibold'
                                      : isPicked
                                      ? 'border-rose-600 bg-rose-500/10'
                                      : 'border-slate-200 dark:border-slate-700'
                                    : isPicked
                                    ? 'border-teal-600 bg-teal-500/10 font-semibold'
                                    : 'border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span>
                                  {String.fromCharCode(65 + oIdx)}. {opt}
                                </span>
                                {quizSubmitted && isRight && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                {quizSubmitted && isPicked && !isRight && (
                                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                            <strong>Explanation:</strong>{' '}
                            <MarkdownMessage content={q.explanation} darkMode={darkMode} />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex items-center gap-3">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitCustomQuiz}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
                      >
                        Submit Custom Topic Quiz
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold border border-teal-600 text-teal-700 dark:text-teal-300"
                      >
                        Retry This Topic Quiz
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: FLASHCARDS */}
              {activeTabInItem === 'flashcards' && activeItem.flashcards && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold">
                      Generated Active-Recall Flashcards
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeItem.flashcards) return;
                        onSaveFlashcardsToDeck(activeItem.flashcards);
                        setActionBanner(
                          `Added ${activeItem.flashcards.length} flashcards to your main Flashcards deck!`
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white"
                    >
                      + Save All to Flashcards Tab
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeItem.flashcards.map((fc) => (
                      <div
                        key={fc.id}
                        className={`p-4 rounded-xl border ${
                          darkMode
                            ? 'bg-slate-800/50 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-bold text-teal-700 dark:text-teal-400 mb-1">
                          <MarkdownMessage content={`Prompt: ${fc.front}`} darkMode={darkMode} />
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-700">
                          <strong>Answer:</strong>{' '}
                          <MarkdownMessage content={fc.back} darkMode={darkMode} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: SHORT REVISION SHEET */}
              {activeTabInItem === 'revision' && activeItem.revisionSheet && (
                <div className="space-y-4 text-sm">
                  <h3 className="text-lg font-bold">
                    {activeItem.revisionSheet.title}
                  </h3>
                  <div className="text-slate-600 dark:text-slate-300">
                    <MarkdownMessage content={activeItem.revisionSheet.quickSummary} darkMode={darkMode} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
                      Key Concepts at a Glance
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {activeItem.revisionSheet.keyConcepts.map((kc, i) => (
                        <li key={i}>
                          <MarkdownMessage content={kc} darkMode={darkMode} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
                      Formulas &amp; Governing Rules
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {activeItem.revisionSheet.importantFormulasAndRules.map(
                        (r, i) => (
                          <li key={i}>
                            <MarkdownMessage content={r} darkMode={darkMode} />
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
                      High-Scoring Exam Tips
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {activeItem.revisionSheet.examTips.map((t, i) => (
                        <li key={i}>
                          <MarkdownMessage content={t} darkMode={darkMode} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
