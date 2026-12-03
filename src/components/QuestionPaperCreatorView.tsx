import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Download,
  Printer,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Trash2,
  Bookmark,
  AlertTriangle,
  Award,
  Eye,
  EyeOff,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react';
import {
  ClassNumber,
  SubjectInfo,
  ChapterData,
  QuizQuestion,
  GeneratedQuestionPaper,
  PaperDifficulty,
  PaperQuestionType,
  QuestionPaperAttempt,
  DailyUsageState,
} from '../types/study';
import {
  generateCurriculumQuestionPaper,
  gradeQuestionPaperSubmission,
  PaperSubmissionAnswerInput,
} from '../utils/questionPaperEngine';
import { exportQuestionPaperToPdf } from '../utils/pdfExporter';
import { CLASS_LIST } from '../data/curriculumData';
import { QuotaIndicator } from './QuotaIndicator';

interface QuestionPaperCreatorViewProps {
  uid: string;
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  questions: QuizQuestion[];
  savedPapers: GeneratedQuestionPaper[];
  paperAttempts: QuestionPaperAttempt[];
  onSavePaperToAccount: (paper: GeneratedQuestionPaper) => Promise<void>;
  onDeleteSavedPaper: (paperId: string) => Promise<void>;
  onSubmitPaperAttempt: (attempt: QuestionPaperAttempt) => Promise<void>;
  onEvaluateDescriptiveQuestions?: (
    paper: GeneratedQuestionPaper,
    studentAnswers: Record<string, string>
  ) => Promise<Record<string, { marksAwarded: number; feedback: string }>>;
  onSavePaperOffline: (paper: GeneratedQuestionPaper) => Promise<void>;
  isOnline: boolean;
  usageState?: DailyUsageState;
  onConsumeQuota?: (feature: 'paper') => Promise<{ allowed: boolean; reason?: string }>;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  darkMode?: boolean;
}

const QUESTION_TYPE_LABELS: Record<PaperQuestionType, string> = {
  mcq: 'Multiple Choice (1M)',
  true_false: 'True / False (1M)',
  fill_blank: 'Fill in the Blanks (1M)',
  short_answer: 'Short Answer (2M)',
  numerical: 'Numerical / Case-Based (3M)',
  long_answer: 'Long Answer (5M)',
};

export const QuestionPaperCreatorView: React.FC<QuestionPaperCreatorViewProps> = ({
  uid,
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  subjects,
  chapters,
  questions,
  savedPapers,
  paperAttempts,
  onSavePaperToAccount,
  onDeleteSavedPaper,
  onSubmitPaperAttempt,
  onEvaluateDescriptiveQuestions,
  onSavePaperOffline,
  isOnline,
  usageState,
  onConsumeQuota,
  isPremium,
  onOpenPricing,
  onWatchAdReward,
  darkMode = false,
}) => {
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

  const subjectChapters = useMemo(
    () =>
      chapters
        .filter(
          (c) =>
            c.classNum === selectedClass &&
            c.subjectId === (activeSubject?.id || selectedSubjectId)
        )
        .sort((a, b) => a.chapterNumber - b.chapterNumber),
    [chapters, selectedClass, activeSubject, selectedSubjectId]
  );

  // Configuration state
  const [chapterSelectionMode, setChapterSelectionMode] = useState<'all' | 'custom'>('all');
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>([]);
  const [marksPreset, setMarksPreset] = useState<number | 'custom'>(40);
  const [customMarks, setCustomMarks] = useState<number>(50);
  const [difficulty, setDifficulty] = useState<PaperDifficulty>('Mixed');
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<PaperQuestionType[]>([
    'mcq',
    'true_false',
    'fill_blank',
    'short_answer',
    'numerical',
    'long_answer',
  ]);
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(true);
  const [includeExplanations, setIncludeExplanations] = useState<boolean>(true);

  // Active Paper & Mode state
  const [activePaper, setActivePaper] = useState<GeneratedQuestionPaper | null>(null);
  const [viewMode, setViewMode] = useState<'builder' | 'preview' | 'attempt' | 'result'>('builder');
  const [showAnswerKeyInPreview, setShowAnswerKeyInPreview] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Exam Attempt State
  const [studentTextAnswers, setStudentTextAnswers] = useState<Record<string, string>>({});
  const [studentOptionIndices, setStudentOptionIndices] = useState<Record<string, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [attemptStartedAtIso, setAttemptStartedAtIso] = useState<string>('');
  const [attemptStartedAtMs, setAttemptStartedAtMs] = useState<number>(0);
  const [activeAttemptResult, setActiveAttemptResult] = useState<QuestionPaperAttempt | null>(null);
  const [isAiGradingDescriptive, setIsAiGradingDescriptive] = useState<boolean>(false);

  // Sync default chapter selection when subjectChapters change
  useEffect(() => {
    setSelectedChapterIds(subjectChapters.map((c) => c.id));
  }, [subjectChapters]);

  // Countdown timer during attempt mode
  useEffect(() => {
    if (viewMode !== 'attempt' || remainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [viewMode, remainingSeconds]);

  const toggleQuestionType = (qType: PaperQuestionType) => {
    setSelectedQuestionTypes((prev) =>
      prev.includes(qType)
        ? prev.length > 1
          ? prev.filter((t) => t !== qType)
          : prev
        : [...prev, qType]
    );
  };

  const toggleChapterSelection = (chId: string) => {
    setSelectedChapterIds((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]
    );
  };

  const maxPaperLimit = isPremium ? 50 : 5;
  const paperUsedToday = usageState?.paperUsed || 0;

  const handleGeneratePaper = async () => {
    setErrorMessage(null);
    setStatusMessage(null);

    if (paperUsedToday >= maxPaperLimit) {
      setErrorMessage(
        `Daily Question Paper limit reached (${paperUsedToday}/${maxPaperLimit} used today). Upgrade to SmartStudy Pro for up to 50 papers/day.`
      );
      return;
    }

    const targetChapters =
      chapterSelectionMode === 'all'
        ? subjectChapters
        : subjectChapters.filter((c) => selectedChapterIds.includes(c.id));

    if (targetChapters.length === 0) {
      setErrorMessage('Please select at least one chapter to generate a question paper.');
      return;
    }

    if (onConsumeQuota) {
      const outcome = await onConsumeQuota('paper');
      if (!outcome.allowed) {
        setErrorMessage(
          outcome.reason ||
            `Daily Question Paper limit reached (${maxPaperLimit}/${maxPaperLimit}). Upgrade to SmartStudy Pro for higher limits.`
        );
        return;
      }
    }

    const finalMarks =
      marksPreset === 'custom'
        ? Math.max(10, Math.min(100, Number(customMarks) || 40))
        : marksPreset;

    const effectiveSubjectId = activeSubject?.id || selectedSubjectId;
    const subjectQuizPool = questions.filter(
      (q) =>
        q.classNum === selectedClass &&
        q.subjectId === effectiveSubjectId &&
        targetChapters.some((ch) => ch.id === q.chapterId)
    );

    const generated = generateCurriculumQuestionPaper({
      uid,
      classNum: selectedClass,
      subjectId: effectiveSubjectId,
      subjectName: activeSubject?.name || 'Subject',
      chapters: targetChapters,
      quizPool: subjectQuizPool,
      totalMarks: finalMarks,
      durationMinutes: Math.max(15, Math.min(240, Number(durationMinutes) || 90)),
      difficulty,
      selectedTypes: selectedQuestionTypes,
      includeAnswerKey,
      includeExplanations,
      variationSeed: Date.now() % 1000,
    });

    setActivePaper(generated);
    setShowAnswerKeyInPreview(false);
    setViewMode('preview');
  };

  const handleStartOnlineAttempt = (paper: GeneratedQuestionPaper) => {
    setActivePaper(paper);
    setStudentTextAnswers({});
    setStudentOptionIndices({});
    setAttemptStartedAtIso(new Date().toISOString());
    setAttemptStartedAtMs(Date.now());
    setRemainingSeconds(paper.durationMinutes * 60);
    setActiveAttemptResult(null);
    setViewMode('attempt');
  };

  const handleSubmitAttempt = async (withAiDescriptiveEvaluation: boolean) => {
    if (!activePaper) return;
    setErrorMessage(null);

    let aiDescriptiveScores:
      | Record<string, { marksAwarded: number; feedback: string }>
      | undefined;

    if (withAiDescriptiveEvaluation && onEvaluateDescriptiveQuestions && isOnline) {
      setIsAiGradingDescriptive(true);
      try {
        aiDescriptiveScores = await onEvaluateDescriptiveQuestions(
          activePaper,
          studentTextAnswers
        );
      } catch (err: any) {
        setErrorMessage(
          err?.message ||
            'AI descriptive grading could not be completed. Graded objective sections and rubric checkpoints.'
        );
      } finally {
        setIsAiGradingDescriptive(false);
      }
    }

    const timeSpentSec = Math.max(1, Math.round((Date.now() - attemptStartedAtMs) / 1000));
    const structuredAnswers: Record<string, PaperSubmissionAnswerInput> = {};

    for (const q of activePaper.questions) {
      structuredAnswers[q.id] = {
        questionId: q.id,
        selectedOptionIndex:
          studentOptionIndices[q.id] !== undefined
            ? studentOptionIndices[q.id]
            : null,
        textAnswer: studentTextAnswers[q.id] || '',
        aiDescriptiveResult: aiDescriptiveScores?.[q.id],
      };
    }

    const attemptResult = gradeQuestionPaperSubmission({
      paper: activePaper,
      uid,
      startedAt: attemptStartedAtIso || new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      timeTakenSeconds: timeSpentSec,
      answers: structuredAnswers,
    });

    setActiveAttemptResult(attemptResult);
    setViewMode('result');
    await onSubmitPaperAttempt(attemptResult);
  };

  const handleExportPdf = (paper: GeneratedQuestionPaper, withKey: boolean) => {
    exportQuestionPaperToPdf(paper, withKey);
    setStatusMessage(
      withKey
        ? 'Downloaded Question Paper + Answer Key PDF.'
        : 'Downloaded Question Paper PDF.'
    );
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSaveOfflineClick = async (paper: GeneratedQuestionPaper) => {
    await onSavePaperOffline(paper);
    setStatusMessage(`Saved "${paper.title}" to Offline Library.`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSaveAccountClick = async (paper: GeneratedQuestionPaper) => {
    await onSavePaperToAccount(paper);
    setStatusMessage(`Saved "${paper.title}" to your SmartStudy account.`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remSec = sec % 60;
    return `${mins}:${remSec < 10 ? '0' : ''}${remSec}`;
  };

  return (
    <div className="space-y-6">
      <QuotaIndicator
        featureName="Question Paper Creator"
        used={paperUsedToday}
        max={maxPaperLimit}
        isPremium={isPremium}
        onOpenPricing={onOpenPricing}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState?.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-2">
            <FileText className="w-3.5 h-3.5" /> CBSE / NCERT Examination Blueprint Engine
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Question Paper Creator &amp; Exam Simulator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Generate structured Class 6–12 question papers with exact mark distributions, answer keys, PDF export, and timed practice attempts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode !== 'builder' && (
            <button
              type="button"
              onClick={() => setViewMode('builder')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Configure New Paper
            </button>
          )}
          {activePaper && viewMode === 'builder' && (
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> View Active Paper
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300 text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* BUILDER MODE */}
      {viewMode === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Paper Generator Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              1. Configure Examination Parameters
            </h2>

            {/* Class & Subject Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Class Level (6–12)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {CLASS_LIST.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => onSelectClass(cls)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        selectedClass === cls
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      Class {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Subject
                </label>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                  {availableSubjects.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => onSelectSubjectId(sub.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-left truncate transition-all cursor-pointer ${
                        activeSubject?.id === sub.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Chapter Scope */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Syllabus Coverage ({subjectChapters.length} NCERT Chapters Available)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setChapterSelectionMode('all');
                      setSelectedChapterIds(subjectChapters.map((c) => c.id));
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      chapterSelectionMode === 'all'
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                  >
                    Full Syllabus
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapterSelectionMode('custom')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      chapterSelectionMode === 'custom'
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                  >
                    Select Chapters ({selectedChapterIds.length})
                  </button>
                </div>
              </div>

              {chapterSelectionMode === 'custom' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                  {subjectChapters.map((ch) => {
                    const checked = selectedChapterIds.includes(ch.id);
                    return (
                      <label
                        key={ch.id}
                        className={`flex items-center gap-2.5 p-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          checked
                            ? 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-semibold'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChapterSelection(ch.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="truncate">
                          Ch {ch.chapterNumber}: {ch.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Total Marks, Difficulty & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Total Marks
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {([20, 40, 60, 80, 'custom'] as const).map((preset) => (
                    <button
                      key={String(preset)}
                      type="button"
                      onClick={() => setMarksPreset(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        marksPreset === preset
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {preset === 'custom' ? 'Custom' : `${preset}M`}
                    </button>
                  ))}
                </div>
                {marksPreset === 'custom' && (
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={customMarks}
                    onChange={(e) => setCustomMarks(Number(e.target.value))}
                    className="mt-2 w-full px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                    placeholder="Enter marks (10–100)"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Easy', 'Medium', 'Hard', 'Mixed'] as PaperDifficulty[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        difficulty === diff
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Exam Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  step={15}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Question Types */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Included Question Formats
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {(Object.keys(QUESTION_TYPE_LABELS) as PaperQuestionType[]).map((qType) => {
                  const active = selectedQuestionTypes.includes(qType);
                  return (
                    <button
                      key={qType}
                      type="button"
                      onClick={() => toggleQuestionType(qType)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      <span>{QUESTION_TYPE_LABELS[qType]}</span>
                      <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'opacity-100' : 'opacity-20'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Answer Key & Explanation Options */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAnswerKey}
                    onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  Include Official Answer Key
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeExplanations}
                    onChange={(e) => setIncludeExplanations(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  Include Marking Scheme &amp; Step Explanations
                </label>
              </div>

              <button
                type="button"
                onClick={handleGeneratePaper}
                data-testid="generate-question-paper-btn"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Generate Question Paper
              </button>
            </div>
          </div>

          {/* Right Column: Saved Question Papers & Past Attempts */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center justify-between">
                <span>Saved Question Papers ({savedPapers.length})</span>
                <Bookmark className="w-4 h-4 text-indigo-500" />
              </h3>

              {savedPapers.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                  No saved papers yet. Generate a paper and save it to access anytime.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {savedPapers.map((paper) => (
                    <div
                      key={paper.id}
                      className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {paper.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {paper.totalMarks} Marks • {paper.durationMinutes} mins • {paper.difficulty}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteSavedPaper(paper.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                          title="Delete saved paper"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActivePaper(paper);
                            setViewMode('preview');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold hover:bg-indigo-100 cursor-pointer"
                        >
                          Open Paper
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartOnlineAttempt(paper)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-100 cursor-pointer"
                        >
                          Attempt Online
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {paperAttempts.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center justify-between">
                  <span>Recent Exam Attempts ({paperAttempts.length})</span>
                  <Award className="w-4 h-4 text-amber-500" />
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {paperAttempts.slice(0, 6).map((att) => (
                    <div
                      key={att.id}
                      className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div className="truncate pr-2">
                        <div className="font-bold text-slate-800 dark:text-slate-200 truncate">
                          {att.paperTitle}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {new Date(att.submittedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 shrink-0">
                        {att.totalScoreObtained}/{att.totalMarks}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREVIEW MODE */}
      {viewMode === 'preview' && activePaper && (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className="no-print bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartOnlineAttempt(activePaper)}
                data-testid="start-paper-attempt-btn"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Start Timed Exam Attempt
              </button>
              <button
                type="button"
                onClick={() => handleExportPdf(activePaper, false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download Paper PDF
              </button>
              {activePaper.includeAnswerKey && (
                <button
                  type="button"
                  onClick={() => handleExportPdf(activePaper, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PDF with Answer Key
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSaveAccountClick(activePaper)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" /> Save to Account
              </button>
              <button
                type="button"
                onClick={() => handleSaveOfflineClick(activePaper)}
                data-testid="save-paper-offline-btn"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
              >
                <WifiOff className="w-3.5 h-3.5" /> Save Offline
              </button>
              {activePaper.includeAnswerKey && (
                <button
                  type="button"
                  onClick={() => setShowAnswerKeyInPreview((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-bold cursor-pointer"
                >
                  {showAnswerKeyInPreview ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  {showAnswerKeyInPreview ? 'Hide Answer Key' : 'Show Answer Key'}
                </button>
              )}
            </div>
          </div>

          {/* Printable Question Paper Sheet */}
          <div
            data-testid="generated-question-paper-sheet"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-8"
          >
            {/* Exam Header */}
            <div className="text-center border-b-2 border-slate-900 dark:border-slate-200 pb-6 space-y-2">
              <div className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                SMARTSTUDY HUB EXAMINATION SERIES (NCERT / CBSE ALIGNED)
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {activePaper.title}
              </h2>
              <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 pt-3 max-w-2xl mx-auto">
                <span>Class: {activePaper.classNum}</span>
                <span>Subject: {activePaper.subjectName}</span>
                <span>Time Allowed: {activePaper.durationMinutes} Mins</span>
                <span data-testid="paper-total-marks-badge">
                  Maximum Marks: {activePaper.totalMarks}
                </span>
              </div>
            </div>

            {/* General Instructions */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200/70 dark:border-slate-800">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2">
                General Instructions:
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>All questions are compulsory. Marks for each question are indicated on the right.</li>
                <li>Read each question carefully before attempting. Maintain neatness and step-by-step working.</li>
                <li>Chapters Covered: {activePaper.chapterTitles.join(', ')}.</li>
              </ul>
            </div>

            {/* Sections */}
            <div className="space-y-8">
              {activePaper.sections.map((section) => (
                <div key={section.id} className="space-y-4">
                  <div className="border-b border-slate-200 dark:border-slate-800 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        {section.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {section.instructions}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      {section.totalSectionMarks} Marks
                    </span>
                  </div>

                  <div className="space-y-4">
                    {section.questions.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-slate-50/60 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/80 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                            <span className="font-black mr-2">Q{q.questionNumber}.</span>
                            {q.prompt}
                          </div>
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold shrink-0">
                            [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                          </span>
                        </div>

                        {q.options && q.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 pl-6">
                            {q.options.map((opt, idx) => (
                              <div
                                key={idx}
                                className="text-xs text-slate-700 dark:text-slate-300 font-medium"
                              >
                                <span className="font-bold mr-1.5">
                                  ({String.fromCharCode(65 + idx)})
                                </span>
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-1 pl-6 text-[11px] text-slate-400">
                          <span>Chapter: {q.chapterTitle}</span>
                          <span>•</span>
                          <span>Difficulty: {q.difficulty}</span>
                        </div>

                        {showAnswerKeyInPreview && activePaper.includeAnswerKey && (
                          <div className="mt-3 p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-xs space-y-1">
                            <div className="font-bold text-emerald-900 dark:text-emerald-300">
                              Answer Key: {q.expectedAnswer}
                            </div>
                            {activePaper.includeExplanations && (
                              <div className="text-emerald-800 dark:text-emerald-400">
                                <span className="font-semibold">Marking Scheme / Explanation: </span>
                                {q.explanation}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONLINE TIMED ATTEMPT MODE */}
      {viewMode === 'attempt' && activePaper && (
        <div className="space-y-6">
          {/* Sticky Timer Header */}
          <div className="sticky top-16 z-20 bg-slate-900 text-white rounded-2xl p-4 shadow-md flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm sm:text-base font-bold">{activePaper.title}</h2>
              <p className="text-xs text-slate-300">
                Answer all questions carefully. Objective questions are auto-graded immediately.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 text-amber-400 font-mono text-sm font-black">
                <Clock className="w-4 h-4" />
                <span>{formatTimer(remainingSeconds)}</span>
              </div>
              <button
                type="button"
                onClick={() => handleSubmitAttempt(false)}
                data-testid="submit-paper-attempt-btn"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                Submit Exam
              </button>
              {isOnline && onEvaluateDescriptiveQuestions && (
                <button
                  type="button"
                  onClick={() => handleSubmitAttempt(true)}
                  disabled={isAiGradingDescriptive}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {isAiGradingDescriptive ? 'AI Grading...' : 'Submit + AI Grade Descriptive'}
                </button>
              )}
            </div>
          </div>

          {/* Questions Form */}
          <div className="space-y-6">
            {activePaper.sections.map((sec) => (
              <div
                key={sec.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  {sec.title} ({sec.totalSectionMarks} Marks)
                </h3>

                {sec.questions.map((q) => (
                  <div
                    key={q.id}
                    className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800/60 last:border-none"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        <span className="font-black mr-2">Q{q.questionNumber}.</span>
                        {q.prompt}
                      </p>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                        {q.marks}M
                      </span>
                    </div>

                    {q.options && q.options.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, idx) => {
                          const selected = studentOptionIndices[q.id] === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setStudentOptionIndices((prev) => ({ ...prev, [q.id]: idx }));
                                setStudentTextAnswers((prev) => ({ ...prev, [q.id]: opt }));
                              }}
                              className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                                selected
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              ({String.fromCharCode(65 + idx)}) {opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <textarea
                        rows={q.marks >= 3 ? 4 : 2}
                        value={studentTextAnswers[q.id] || ''}
                        onChange={(e) =>
                          setStudentTextAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Write your complete answer here..."
                        className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESULT SUMMARY MODE */}
      {viewMode === 'result' && activePaper && activeAttemptResult && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Exam Attempt Graded &amp; Saved (+XP Awarded)
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {activeAttemptResult.paperTitle} — Performance Report
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  {activeAttemptResult.totalScoreObtained} / {activeAttemptResult.totalMarks}
                </div>
                <div className="text-xs text-slate-500">
                  Objective: {activeAttemptResult.objectiveMarksScored}/{activeAttemptResult.objectiveMarksPossible} • Descriptive: {activeAttemptResult.descriptiveMarksEstimated}/{activeAttemptResult.descriptiveMarksPossible}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Back to Paper
              </button>
            </div>
          </div>

          {activeAttemptResult.weakTopicsToRevise.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-300 mb-1">
                Recommended Chapters &amp; Topics for Revision:
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-400 font-semibold">
                {activeAttemptResult.weakTopicsToRevise.join(' • ')}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Question-by-Question Evaluation
            </h3>
            {activeAttemptResult.questionResults.map((res) => {
              const q = activePaper.questions.find((item) => item.id === res.questionId);
              return (
                <div
                  key={res.questionId}
                  className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20 space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Q{res.questionNumber}. {q?.prompt}
                    </span>
                    <span className="font-black text-indigo-600 dark:text-indigo-400 shrink-0">
                      {res.marksAwarded} / {res.maxMarks}M
                    </span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    <span className="font-semibold">Your Answer: </span>
                    {res.studentAnswer}
                  </div>
                  {q && (
                    <div className="text-emerald-700 dark:text-emerald-400">
                      <span className="font-semibold">Model Key: </span>
                      {q.expectedAnswer}
                    </div>
                  )}
                  <div className="text-slate-500 dark:text-slate-300 italic">
                    {res.evaluationSource}: {res.feedback}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
