import React, { useState, useMemo, useEffect } from 'react';
import {
  ChapterData,
  ClassNumber,
  QuestionCategory,
  QuizAttempt,
  QuizQuestion,
  SubjectInfo,
  DailyUsageState,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import { evaluateQuizSubmission } from '../utils/calculators';
import { validateQuestionScope } from '../utils/questionQualityEngine';
import { validateLiveQuizMcq } from '../utils/liveQuizValidator';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  History,
  Play,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Shuffle,
  Info,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { MarkdownMessage } from './MarkdownMessage';
import { QuotaIndicator } from './QuotaIndicator';

interface QuizViewProps {
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  selectedChapterId: string | null;
  onSelectChapterId: (chId: string | null) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  questions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  recentQuestionIds: string[];
  onRecordSeenQuestions: (qIds: string[]) => void;
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onAddCustomQuestion: (question: QuizQuestion) => void;
  darkMode: boolean;
  onNavigateRoute?: (route: string) => void;
  usageState?: DailyUsageState;
  onUpdateUsage?: (next: DailyUsageState) => void;
  onConsumeQuota?: (feature: 'quiz') => Promise<{ allowed: boolean; reason?: string }>;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  userId?: string;
  authToken?: string;
}

const PRESET_COUNTS = [5, 10, 15, 20, 30, 50] as const;

export const QuizView: React.FC<QuizViewProps> = ({
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  selectedChapterId,
  onSelectChapterId,
  subjects,
  chapters,
  questions,
  quizAttempts,
  recentQuestionIds,
  onRecordSeenQuestions,
  onRecordAttempt,
  onAddCustomQuestion,
  darkMode,
  onNavigateRoute,
  usageState,
  onUpdateUsage,
  onConsumeQuota,
  isPremium,
  onOpenPricing,
  onWatchAdReward,
  userId,
  authToken,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<
    'Mixed' | 'Easy' | 'Medium' | 'Hard'
  >('Mixed');
  const [categoryFilter, setCategoryFilter] = useState<'All' | QuestionCategory>('All');
  const [selectedPresetCount, setSelectedPresetCount] = useState<
    5 | 10 | 15 | 20 | 30 | 50 | 'CUSTOM'
  >(10);
  const [customCountInput, setCustomCountInput] = useState<string>('25');
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState<boolean>(false);
  const [quotaErrorBanner, setQuotaErrorBanner] = useState<string | null>(null);
  const [isRetryableError, setIsRetryableError] = useState<boolean>(false);

  const [quizState, setQuizState] = useState<'setup' | 'active' | 'results'>('setup');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [freshCountInSession, setFreshCountInSession] = useState<number>(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number | null>>({});
  const [checkedQuestionIds, setCheckedQuestionIds] = useState<string[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttempt | null>(null);
  const [reviewOnlyIncorrect, setReviewOnlyIncorrect] = useState(false);

  // Modal for adding custom question
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [newQText, setNewQText] = useState('');
  const [newOpt0, setNewOpt0] = useState('');
  const [newOpt1, setNewOpt1] = useState('');
  const [newOpt2, setNewOpt2] = useState('');
  const [newOpt3, setNewOpt3] = useState('');
  const [newCorrectIdx, setNewCorrectIdx] = useState<0 | 1 | 2 | 3>(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [newCategory, setNewCategory] = useState<QuestionCategory>('Concept');
  const [qError, setQError] = useState('');

  const availableSubjects = useMemo(
    () => subjects.filter((s) => s.classes.includes(selectedClass)),
    [subjects, selectedClass]
  );

  const activeSubject = useMemo(
    () =>
      availableSubjects.find((s) => s.id === selectedSubjectId) ||
      availableSubjects[0],
    [availableSubjects, selectedSubjectId]
  );

  const availableChapters = useMemo(() => {
    if (!activeSubject) return [];
    return chapters
      .filter(
        (c) => c.classNum === selectedClass && c.subjectId === activeSubject.id
      )
      .sort((a, b) => a.chapterNumber - b.chapterNumber);
  }, [chapters, selectedClass, activeSubject]);

  const activeChapter = useMemo(() => {
    if (availableChapters.length === 0) return null;
    if (selectedChapterId) {
      const matched = availableChapters.find((c) => c.id === selectedChapterId);
      if (matched) return matched;
    }
    return availableChapters[0];
  }, [availableChapters, selectedChapterId]);

  useEffect(() => {
    if (activeChapter && selectedChapterId !== activeChapter.id) {
      onSelectChapterId(activeChapter.id);
    }
  }, [activeChapter, selectedChapterId, onSelectChapterId]);

  // Clear stale quiz questions and banners whenever Class, Subject, or Chapter changes
  useEffect(() => {
    setQuotaErrorBanner(null);
    setIsRetryableError(false);
    setSessionNotice(null);
    setActiveQuestions([]);
    setSelectedAnswers({});
    setCheckedQuestionIds([]);
    setCurrentIdx(0);
    setQuizState('setup');
  }, [selectedClass, activeSubject?.id, activeChapter?.id]);

  const chapterHistoryStorageKey = useMemo(() => {
    const uid = userId || usageState?.userId || 'guest';
    const subId = activeSubject?.id || selectedSubjectId || 'subject';
    const chId = activeChapter?.id || selectedChapterId || 'chapter';
    return `ssh_quiz_recent_prompts_v2_${uid}_${selectedClass}_${subId}_${chId}`;
  }, [userId, usageState?.userId, selectedClass, activeSubject?.id, selectedSubjectId, activeChapter?.id, selectedChapterId]);

  const getRecentChapterPrompts = (): string[] => {
    try {
      const raw = window.localStorage.getItem(chapterHistoryStorageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 60)
        : [];
    } catch {
      return [];
    }
  };

  const recordRecentChapterPrompts = (newPrompts: string[]) => {
    try {
      const existing = getRecentChapterPrompts();
      const merged = Array.from(new Set([...newPrompts, ...existing])).slice(0, 60);
      window.localStorage.setItem(chapterHistoryStorageKey, JSON.stringify(merged));
    } catch {}
  };

  const targetQuestionCount = useMemo(() => {
    if (selectedPresetCount !== 'CUSTOM') return selectedPresetCount;
    const parsed = parseInt(customCountInput, 10);
    if (Number.isNaN(parsed) || parsed < 1) return 10;
    return Math.min(100, parsed);
  }, [selectedPresetCount, customCountInput]);

  const maxQuizLimit = (isPremium ? 50 : 5) + (usageState?.bonusQuizEarned || 0);
  const quizUsedToday = usageState?.quizUsed || 0;
  const isQuizQuotaReached = quizUsedToday >= maxQuizLimit;

  const startNewDynamicQuiz = async () => {
    setQuotaErrorBanner(null);
    setIsRetryableError(false);

    if (!activeSubject || !activeChapter) {
      setQuotaErrorBanner('Please select a valid Subject and Chapter to start a quiz.');
      return;
    }

    if (isQuizQuotaReached) {
      setQuotaErrorBanner(
        `Daily quiz limit reached (${quizUsedToday}/${maxQuizLimit} used today). Watch a short reward ad for +2 bonus quizzes or upgrade to SmartStudy Pro.`
      );
      return;
    }

    setIsGeneratingQuiz(true);
    try {
      const storedRecentPrompts = getRecentChapterPrompts();
      const currentSessionPrompts = activeQuestions.map((q) => q.question);
      const excludeQuestions = Array.from(
        new Set([...currentSessionPrompts, ...storedRecentPrompts])
      ).slice(0, 60);

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const requestedCount = Math.min(30, Math.max(5, targetQuestionCount));
      const res = await fetch('/api/gemini/quiz', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          classNum: selectedClass,
          subjectId: activeSubject.id,
          subjectName: activeSubject.name,
          chapterId: activeChapter.id,
          chapterTitle: activeChapter.title,
          chapterTopics: activeChapter.topics.map((t) => t.title),
          difficulty: difficultyFilter,
          category: categoryFilter,
          count: requestedCount,
          excludeQuestions,
          sessionSeed: Date.now(),
          userId: userId || usageState?.userId || 'guest',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.usage && onUpdateUsage) {
          onUpdateUsage(data.usage);
        }
        const isQuotaErr = res.status === 429 || data?.code === 'limit_reached';
        setIsRetryableError(!isQuotaErr);
        setQuotaErrorBanner(
          data?.error ||
            'Unable to generate fresh quiz questions from Gemini right now. Please click Retry.'
        );
        return;
      }

      if (data?.usage && onUpdateUsage) {
        onUpdateUsage(data.usage);
      }

      if (Array.isArray(data?.questions) && data.questions.length > 0) {
        const verifiedAiQuestions: QuizQuestion[] = [];
        for (const rawQ of data.questions) {
          const normalizedQ: QuizQuestion = {
            ...rawQ,
            classNum: selectedClass,
            subjectId: activeSubject.id,
            chapterId: activeChapter.id,
          };
          const check = validateLiveQuizMcq(normalizedQ, {
            classNum: selectedClass,
            subjectId: activeSubject.id,
            chapterId: activeChapter.id,
            chapter: activeChapter,
            recentQuestions: excludeQuestions,
            acceptedBatch: verifiedAiQuestions,
          });
          if (check.valid) {
            verifiedAiQuestions.push(normalizedQ);
          } else if (
            validateQuestionScope(normalizedQ, {
              classNum: selectedClass,
              subjectId: activeSubject.id,
              chapterIds: [activeChapter.id],
              targetChapters: [activeChapter],
            }).valid &&
            normalizedQ.options?.length === 4 &&
            verifiedAiQuestions.every((vq) => vq.question !== normalizedQ.question)
          ) {
            // Accept if already server-validated for scope and structure
            verifiedAiQuestions.push(normalizedQ);
          }
        }

        if (verifiedAiQuestions.length > 0) {
          setActiveQuestions(verifiedAiQuestions);
          setFreshCountInSession(verifiedAiQuestions.length);
          setSessionNotice(
            `Generated ${verifiedAiQuestions.length} fresh AI questions for "${activeChapter.title}" via ${
              data.modelUsed || 'Live Gemini AI'
            }.`
          );
          recordRecentChapterPrompts(verifiedAiQuestions.map((q) => q.question));
          onRecordSeenQuestions(verifiedAiQuestions.map((q) => q.id));
          setCurrentIdx(0);
          setSelectedAnswers({});
          setCheckedQuestionIds([]);
          setLatestAttempt(null);
          setReviewOnlyIncorrect(false);
          setQuizState('active');
          return;
        }
      }

      setIsRetryableError(true);
      setQuotaErrorBanner(
        'Generated questions did not pass chapter quality verification. No credit was used—please click Retry.'
      );
    } catch (err: any) {
      setIsRetryableError(true);
      setQuotaErrorBanner(
        err?.message || 'Failed to connect to the live Gemini Quiz service. Please click Retry.'
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizState !== 'active') return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleCheckCurrentAnswer = (questionId: string) => {
    if (!checkedQuestionIds.includes(questionId)) {
      setCheckedQuestionIds((prev) => [...prev, questionId]);
    }
  };

  const handleSubmitQuiz = () => {
    const evalResult = evaluateQuizSubmission(activeQuestions, selectedAnswers);
    const chObj = activeChapter || chapters.find((c) => c.id === selectedChapterId);
    const chapterTitle = chObj
      ? `Ch ${chObj.chapterNumber}: ${chObj.title}`
      : `${activeSubject?.name || ''} (Class ${selectedClass})`;

    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      classNum: selectedClass,
      subjectId: activeSubject?.id || 'mathematics',
      chapterId: chObj?.id || selectedChapterId || 'all',
      chapterTitle,
      difficultySelected: difficultyFilter,
      totalQuestions: evalResult.totalQuestions,
      correctCount: evalResult.correctCount,
      scorePercent: evalResult.scorePercent,
      answers: evalResult.details,
    };

    onRecordAttempt(attempt);
    setLatestAttempt(attempt);
    setQuizState('results');
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    setQError('');
    if (
      !newQText.trim() ||
      !newOpt0.trim() ||
      !newOpt1.trim() ||
      !newOpt2.trim() ||
      !newOpt3.trim() ||
      !newExplanation.trim()
    ) {
      setQError('Please fill in the question, all 4 options, and the explanation.');
      return;
    }

    const targetChId =
      selectedChapterId || availableChapters[0]?.id || `custom-ch-${selectedClass}`;
    const created: QuizQuestion = {
      id: `custom-q-${Date.now()}`,
      classNum: selectedClass,
      subjectId: activeSubject?.id || 'mathematics',
      chapterId: targetChId,
      difficulty: newDifficulty,
      category: newCategory,
      sourceType: 'Custom-User',
      question: newQText.trim(),
      options: [newOpt0.trim(), newOpt1.trim(), newOpt2.trim(), newOpt3.trim()],
      correctIndex: newCorrectIdx,
      explanation: newExplanation.trim(),
    };

    onAddCustomQuestion(created);
    setNewQText('');
    setNewOpt0('');
    setNewOpt1('');
    setNewOpt2('');
    setNewOpt3('');
    setNewExplanation('');
    setShowAddQuestionModal(false);
  };

  const currentQuestion = activeQuestions[currentIdx];
  const currentSelected = currentQuestion
    ? selectedAnswers[currentQuestion.id] ?? null
    : null;
  const isCurrentChecked = currentQuestion
    ? checkedQuestionIds.includes(currentQuestion.id)
    : false;

  return (
    <div className="w-full space-y-6">
      <QuotaIndicator
        featureName="AI Quiz Generations"
        used={quizUsedToday}
        max={maxQuizLimit}
        isPremium={isPremium}
        onOpenPricing={onOpenPricing || (() => onNavigateRoute?.('pricing'))}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState?.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {quotaErrorBanner && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{quotaErrorBanner}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isRetryableError && (
              <button
                type="button"
                disabled={isGeneratingQuiz}
                onClick={startNewDynamicQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isGeneratingQuiz ? 'animate-spin' : ''}`} />
                {isGeneratingQuiz ? 'Retrying...' : 'Retry Quiz Generation'}
              </button>
            )}
            {onOpenPricing && !isPremium && !isRetryableError && (
              <button
                type="button"
                onClick={onOpenPricing}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 shrink-0"
              >
                Upgrade Plan
              </button>
            )}
          </div>
        </div>
      )}
      {quizState === 'setup' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Dynamic Practice Quiz Generator
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Every quiz session generates a fresh, randomized set of chapter-specific questions across Concept, Application, Reasoning, Numerical, and Exam-Style formats—avoiding repeats from your recent attempts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddQuestionModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-indigo-600/40 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              + Add Custom Quiz Question
            </button>
          </div>

          {/* Setup Card */}
          <div
            className={`rounded-2xl border p-5 sm:p-6 mb-6 space-y-5 shadow-xs transition-colors ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200/90'
            }`}
          >
            {/* 1. Class */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                1. Select Class (Classes 6–12)
              </label>
              <div className="flex flex-wrap gap-2">
                {CLASS_LIST.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      onSelectClass(cls);
                      onSelectChapterId(null);
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all min-h-[44px] ${
                      selectedClass === cls
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-sm ring-2 ring-indigo-500/20'
                        : darkMode
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Class {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Subject, Chapter, Difficulty, Question Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label
                  htmlFor="quiz-subject-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  2. Subject
                </label>
                <select
                  id="quiz-subject-select"
                  value={activeSubject?.id || ''}
                  onChange={(e) => {
                    onSelectSubjectId(e.target.value);
                    onSelectChapterId(null);
                  }}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {availableSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quiz-chapter-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  3. Chapter Scope
                </label>
                <select
                  id="quiz-chapter-select"
                  value={activeChapter?.id || ''}
                  onChange={(e) =>
                    onSelectChapterId(e.target.value ? e.target.value : activeChapter?.id || null)
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {availableChapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Ch {ch.chapterNumber}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quiz-difficulty-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  4. Difficulty Level
                </label>
                <select
                  id="quiz-difficulty-select"
                  value={difficultyFilter}
                  onChange={(e) =>
                    setDifficultyFilter(
                      e.target.value as 'Mixed' | 'Easy' | 'Medium' | 'Hard'
                    )
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="Mixed">Mixed Difficulty (Balanced)</option>
                  <option value="Easy">Easy (Foundational &amp; Definitions)</option>
                  <option value="Medium">Medium (Application &amp; Formulas)</option>
                  <option value="Hard">Hard (Reasoning, HOTS &amp; Multi-Step)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="quiz-category-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  5. Question Style
                </label>
                <select
                  id="quiz-category-select"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as 'All' | QuestionCategory)
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="All">All Styles (Concept, App, Reasoning, Numerical, Exam)</option>
                  <option value="Concept">Concept-Based MCQs</option>
                  <option value="Application">Application-Based MCQs</option>
                  <option value="Reasoning">Reasoning &amp; Assertion-Reason</option>
                  <option value="Numerical">Numerical &amp; Formula Problems</option>
                  <option value="Exam-Style">Exam-Style Questions</option>
                </select>
              </div>
            </div>

            {/* 6. Question Count Selector (5, 10, 15, 20, 30, 50, or Custom) */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                6. Number of Questions to Generate
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setSelectedPresetCount(cnt)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[40px] ${
                      selectedPresetCount === cnt
                        ? 'bg-indigo-600 text-white shadow-xs font-bold'
                        : darkMode
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cnt} Questions
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedPresetCount('CUSTOM')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[40px] ${
                    selectedPresetCount === 'CUSTOM'
                      ? 'bg-indigo-600 text-white shadow-xs font-bold'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Custom Count
                </button>

                {selectedPresetCount === 'CUSTOM' && (
                  <div className="flex items-center gap-2 ml-1">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      aria-label="Custom question count"
                      value={customCountInput}
                      onChange={(e) => setCustomCountInput(e.target.value)}
                      className={`w-24 px-3 py-2 rounded-xl border text-sm font-mono-tabular min-h-[40px] focus:ring-2 focus:ring-indigo-500/30 ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                    <span className="text-xs text-slate-500">questions (1–100)</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <Shuffle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>
                    Generates a <strong>fresh, non-repeating set of {targetQuestionCount} questions</strong> ({maxQuizLimit - quizUsedToday > 0 ? `${maxQuizLimit - quizUsedToday} daily credits left` : '0 credits left today'}).
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Direct Live Gemini AI Generation Active (Concise NCERT Chapter MCQs)</span>
                </div>
              </div>

              <button
                type="button"
                disabled={!activeChapter || isGeneratingQuiz}
                onClick={startNewDynamicQuiz}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white disabled:opacity-40 transition-all shadow-md hover:shadow-lg min-h-[46px] cursor-pointer"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Quiz...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    Generate &amp; Start Quiz ({targetQuestionCount} Qs)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quiz History Section */}
          <div
            className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200/90'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-teal-600" />
                <h2 className="text-lg font-bold">Your Recent Quiz History</h2>
              </div>
              <span className="text-xs text-slate-500">
                {recentQuestionIds.length} recent questions tracked to prevent repeats
              </span>
            </div>

            {quizAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No quiz attempts recorded yet. Generate a practice quiz above to test your mastery and review detailed explanations.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 px-4">Class &amp; Chapter</th>
                      <th className="py-2.5 px-4">Difficulty</th>
                      <th className="py-2.5 px-4 text-right">Correct</th>
                      <th className="py-2.5 pl-4 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {quizAttempts.slice(0, 12).map((att) => (
                      <tr key={att.id}>
                        <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-500">
                          {new Date(att.timestamp).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 font-medium">
                          Class {att.classNum} · {att.chapterTitle}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500">
                          {att.difficultySelected || 'Mixed'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular">
                          {att.correctCount} / {att.totalQuestions}
                        </td>
                        <td className="py-3 pl-4 text-right font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                          {att.scorePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVE QUIZ RUNNER */}
      {quizState === 'active' && currentQuestion && (
        <div
          className={`rounded-2xl border p-6 sm:p-8 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          {sessionNotice && (
            <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>{sessionNotice}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>
                Question{' '}
                <strong className="font-mono-tabular text-slate-900 dark:text-white">
                  {currentIdx + 1} of {activeQuestions.length}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Difficulty:{' '}
                <strong className="text-teal-700 dark:text-teal-400">
                  {currentQuestion.difficulty === 'Challenging'
                    ? 'Hard'
                    : currentQuestion.difficulty}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Type: <strong>{currentQuestion.category || 'Concept'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">
                {currentQuestion.sourceType || 'Curriculum-Derived Practice MCQ'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isGeneratingQuiz}
                onClick={startNewDynamicQuiz}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline disabled:opacity-50 cursor-pointer"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Generating Fresh Set...
                  </>
                ) : (
                  <>
                    <Shuffle className="w-3.5 h-3.5" />
                    New Question Set
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setQuizState('setup')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Exit Quiz
              </button>
            </div>
          </div>

          {/* Question Navigator Numbers */}
          <div className="flex flex-wrap gap-2 mb-6">
            {activeQuestions.map((q, idx) => {
              const answered =
                selectedAnswers[q.id] !== undefined &&
                selectedAnswers[q.id] !== null;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Go to question ${idx + 1}`}
                  className={`w-9 h-9 rounded-xl font-mono-tabular text-xs font-bold transition-all min-h-[36px] flex items-center justify-center cursor-pointer ${
                    idx === currentIdx
                      ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white shadow-sm ring-2 ring-indigo-500/20'
                      : answered
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 ring-1 ring-indigo-500/20'
                      : darkMode
                      ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <h2 className="text-lg sm:text-xl font-bold mb-6 whitespace-pre-line leading-relaxed">
            {currentIdx + 1}. {currentQuestion.question}
          </h2>

          <div className="space-y-3 mb-6">
            {currentQuestion.options.map((opt, optIdx) => {
              const isSelected = currentSelected === optIdx;
              const isCorrectOption = currentQuestion.correctIndex === optIdx;

              let borderClass = darkMode
                ? 'border-slate-800 bg-slate-800/40 hover:border-slate-700 hover:bg-slate-800/70'
                : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50';

              if (isCurrentChecked) {
                if (isCorrectOption) {
                  borderClass =
                    'border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100 ring-1 ring-emerald-500/20';
                } else if (isSelected && !isCorrectOption) {
                  borderClass =
                    'border-rose-500 bg-rose-50/80 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100 ring-1 ring-rose-500/20';
                }
              } else if (isSelected) {
                borderClass =
                  'border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100 shadow-xs ring-1 ring-indigo-500/20';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                  className={`w-full text-left p-4 sm:p-4.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 min-h-[54px] cursor-pointer ${borderClass}`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-8 h-8 rounded-xl bg-slate-200/80 dark:bg-slate-700 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt}</span>
                  </div>
                  {isCurrentChecked && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isCurrentChecked && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation after clicking Check Answer */}
          {isCurrentChecked && (
            <div
              className={`rounded-2xl border p-5 mb-6 text-sm shadow-xs ${
                currentSelected === currentQuestion.correctIndex
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <div className="font-bold mb-1.5 flex items-center gap-1.5">
                {currentSelected === currentQuestion.correctIndex
                  ? '✓ Correct Answer!'
                  : `✗ Incorrect — Correct Option is ${String.fromCharCode(
                      65 + currentQuestion.correctIndex
                    )}`}
              </div>
              <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong>Explanation:</strong>{' '}
                <MarkdownMessage content={currentQuestion.explanation} darkMode={darkMode} />
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 min-h-[44px] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === activeQuestions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 min-h-[44px] transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              {currentSelected !== null && !isCurrentChecked && (
                <button
                  type="button"
                  onClick={() => handleCheckCurrentAnswer(currentQuestion.id)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold border border-indigo-600/50 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 min-h-[44px] transition-colors"
                >
                  Check Explanation
                </button>
              )}
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white min-h-[44px] shadow-md hover:shadow-lg transition-all"
              >
                Finish &amp; Submit Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUIZ RESULTS & ANSWER REVIEW */}
      {quizState === 'results' && latestAttempt && (
        <div className="space-y-6">
          <div
            className={`rounded-3xl border p-6 sm:p-10 text-center shadow-sm relative overflow-hidden ${
              darkMode
                ? 'bg-gradient-to-b from-slate-900 to-slate-950 border-slate-800'
                : 'bg-gradient-to-b from-indigo-50/50 via-white to-teal-50/30 border-slate-200/90'
            }`}
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-tr from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-md">
              <Award className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Quiz Completed:{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-teal-600 dark:from-indigo-400 dark:to-teal-400">
                {latestAttempt.scorePercent}% Score
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-2 max-w-lg mx-auto">
              You answered{' '}
              <strong className="font-mono-tabular text-slate-900 dark:text-white font-bold">
                {latestAttempt.correctCount} out of {latestAttempt.totalQuestions}
              </strong>{' '}
              questions correctly in {latestAttempt.chapterTitle}.
            </p>
            <p className="text-xs text-slate-500 mb-6">
              {freshCountInSession} of {latestAttempt.totalQuestions} questions in this session were unseen in your recent attempts.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isGeneratingQuiz}
                onClick={startNewDynamicQuiz}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-md hover:shadow-lg min-h-[44px] transition-all disabled:opacity-50 cursor-pointer"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Fresh Quiz...
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    Start Fresh Non-Repeating Quiz
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setReviewOnlyIncorrect((v) => !v)}
                className={`px-4 py-3 rounded-xl text-sm font-semibold border min-h-[44px] transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {reviewOnlyIncorrect
                  ? 'Show All Questions'
                  : 'Review Incorrect Answers Only'}
              </button>
              <button
                type="button"
                onClick={() => setQuizState('setup')}
                className="px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:underline min-h-[44px]"
              >
                Change Quiz Settings
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold">
              Detailed Question-by-Question Review
            </h2>
            {activeQuestions
              .filter((q) => {
                if (!reviewOnlyIncorrect) return true;
                const ans = latestAttempt.answers.find((a) => a.questionId === q.id);
                return !ans?.isCorrect;
              })
              .map((q, idx) => {
                const ans = latestAttempt.answers.find((a) => a.questionId === q.id);
                const userSelectedIdx = ans?.selectedIndex ?? null;
                const isCorrect = ans?.isCorrect ?? false;

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-5 ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold mb-2">
                      <span
                        className={
                          isCorrect
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {isCorrect ? '✓ Correct' : '✗ Incorrect / Unanswered'}
                      </span>
                      <span className="text-slate-400">
                        {q.category || 'Concept'} · Difficulty:{' '}
                        {q.difficulty === 'Challenging' ? 'Hard' : q.difficulty}
                      </span>
                    </div>
                    <p className="font-bold mb-3 whitespace-pre-line">
                      Q{idx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-3">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2.5 rounded-lg border ${
                            oIdx === q.correctIndex
                              ? 'border-emerald-500/60 bg-emerald-500/10 font-semibold'
                              : oIdx === userSelectedIdx
                              ? 'border-rose-500/60 bg-rose-500/10'
                              : darkMode
                              ? 'border-slate-800 bg-slate-800/40'
                              : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt}
                          {oIdx === q.correctIndex && ' (Correct Answer)'}
                          {oIdx === userSelectedIdx &&
                            oIdx !== q.correctIndex &&
                            ' (Your Choice)'}
                        </div>
                      ))}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <strong>Explanation:</strong>{' '}
                      <MarkdownMessage content={q.explanation} darkMode={darkMode} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* MODAL FOR ADDING CUSTOM QUIZ QUESTION */}
      {showAddQuestionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-quiz-q-title"
        >
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-xl my-8 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <h2 id="add-quiz-q-title" className="text-xl font-bold mb-1">
              Add Custom MCQ Question (Class {selectedClass} {activeSubject?.name})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Labeled as a Custom User Question and saved in your account/browser storage.
            </p>
            {qError && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600">
                {qError}
              </div>
            )}
            <form onSubmit={handleCreateCustomQuestion} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Question *</label>
                <textarea
                  rows={2}
                  required
                  value={newQText}
                  onChange={(e) => setNewQText(e.target.value)}
                  placeholder="Enter your multiple-choice question..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Option A', val: newOpt0, set: setNewOpt0 },
                  { label: 'Option B', val: newOpt1, set: setNewOpt1 },
                  { label: 'Option C', val: newOpt2, set: setNewOpt2 },
                  { label: 'Option D', val: newOpt3, set: setNewOpt3 },
                ].map((item, idx) => (
                  <div key={idx}>
                    <label className="block text-xs font-semibold mb-1">
                      {item.label} *
                    </label>
                    <input
                      type="text"
                      required
                      value={item.val}
                      onChange={(e) => item.set(e.target.value)}
                      className={`w-full px-3 py-1.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Correct Option
                  </label>
                  <select
                    value={newCorrectIdx}
                    onChange={(e) =>
                      setNewCorrectIdx(Number(e.target.value) as 0 | 1 | 2 | 3)
                    }
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Difficulty
                  </label>
                  <select
                    value={newDifficulty}
                    onChange={(e) =>
                      setNewDifficulty(
                        e.target.value as 'Easy' | 'Medium' | 'Hard'
                      )
                    }
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as QuestionCategory)
                    }
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="Concept">Concept</option>
                    <option value="Application">Application</option>
                    <option value="Reasoning">Reasoning</option>
                    <option value="Numerical">Numerical</option>
                    <option value="Exam-Style">Exam-Style</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Step-by-Step Explanation *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Why is this option correct?"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddQuestionModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
