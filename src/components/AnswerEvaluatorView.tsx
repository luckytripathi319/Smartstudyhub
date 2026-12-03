import React, { useState, useMemo } from 'react';
import {
  FileCheck2,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Lightbulb,
  Trash2,
  Clock,
  FileText,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import {
  ClassNumber,
  SubjectInfo,
  ChapterData,
  AnswerEvaluationRecord,
  DailyUsageState,
} from '../types/study';
import {
  EvaluatorMaxMarks,
  validateAnswerEvaluationInput,
} from '../utils/answerEvaluationEngine';
import { CLASS_LIST } from '../data/curriculumData';
import { QuotaIndicator } from './QuotaIndicator';

interface AnswerEvaluatorViewProps {
  uid: string;
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  evaluations: AnswerEvaluationRecord[];
  onEvaluateAnswer: (payload: {
    classNum: ClassNumber;
    subjectId: string;
    subjectName: string;
    chapterId?: string;
    chapterTitle?: string;
    questionText: string;
    maxMarks: EvaluatorMaxMarks;
    studentAnswerText?: string;
    handwrittenImageBase64?: string;
    handwrittenImageMimeType?: string;
    modelAnswerOrRubric?: string;
  }) => Promise<AnswerEvaluationRecord>;
  onDeleteEvaluation: (id: string) => Promise<void>;
  isOnline: boolean;
  usageState?: DailyUsageState;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  darkMode?: boolean;
}

export const AnswerEvaluatorView: React.FC<AnswerEvaluatorViewProps> = ({
  uid,
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  subjects,
  chapters,
  evaluations,
  onEvaluateAnswer,
  onDeleteEvaluation,
  isOnline,
  usageState,
  isPremium = false,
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

  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    subjectChapters[0]?.id || ''
  );
  const [maxMarks, setMaxMarks] = useState<EvaluatorMaxMarks>(5);
  const [questionText, setQuestionText] = useState<string>('');
  const [studentAnswerText, setStudentAnswerText] = useState<string>('');
  const [modelAnswerOrRubric, setModelAnswerOrRubric] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const [imageMimeType, setImageMimeType] = useState<string | undefined>(undefined);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<AnswerEvaluationRecord | null>(
    evaluations[0] || null
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setErrorMessage(
        'Unsupported image format. Please upload a PNG, JPEG, or WebP photo of your answer.'
      );
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMessage(
        'Uploaded answer sheet image exceeds the 4 MB limit. Please compress or crop the image.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const base64Clean = resultStr.includes(',')
        ? resultStr.split(',')[1]
        : resultStr;
      setImageBase64(base64Clean);
      setImageMimeType(file.type);
      setImageFileName(file.name);
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read image file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const clearUploadedImage = () => {
    setImageBase64(undefined);
    setImageMimeType(undefined);
    setImageFileName(null);
  };

  const loadSamplePrompt = () => {
    const firstCh =
      subjectChapters.find((c) => c.id === selectedChapterId) || subjectChapters[0];
    const firstTopic = firstCh?.topics?.[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
    }
    setQuestionText(
      firstTopic
        ? `Explain the concept of ${firstTopic.title} and state its principal applications or laws with examples.`
        : `Explain the fundamental principles and real-world applications covered in ${activeSubject?.name || 'Science'}.`
    );
    setStudentAnswerText(
      firstTopic
        ? `${firstTopic.explanation.join(' ')} Key points include: ${firstTopic.keyPoints.slice(0, 2).join('. ')}`
        : ''
    );
  };

  const maxEvaluatorLimit = isPremium ? 50 : 5;
  const evaluatorUsedToday = usageState?.evaluatorUsed || 0;

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (evaluatorUsedToday >= maxEvaluatorLimit) {
      setErrorMessage(
        `Daily AI Answer Evaluator limit reached (${evaluatorUsedToday}/${maxEvaluatorLimit} used today). Upgrade to SmartStudy Pro for up to 50 evaluations/day.`
      );
      return;
    }

    if (!isOnline) {
      setErrorMessage(
        'You are currently offline. Live AI Answer Evaluation requires an internet connection.'
      );
      return;
    }

    const activeCh =
      subjectChapters.find((c) => c.id === selectedChapterId) || subjectChapters[0];

    const validation = validateAnswerEvaluationInput({
      uid,
      classNum: selectedClass,
      subjectId: activeSubject?.id || selectedSubjectId,
      subjectName: activeSubject?.name || 'Subject',
      questionText,
      maxMarks,
      studentAnswerText,
      handwrittenImageBase64: imageBase64,
      handwrittenImageMimeType: imageMimeType,
      modelAnswerOrRubric,
    });

    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please check your input fields.');
      return;
    }

    setIsEvaluating(true);
    try {
      const record = await onEvaluateAnswer({
        classNum: selectedClass,
        subjectId: activeSubject?.id || selectedSubjectId,
        subjectName: activeSubject?.name || 'Subject',
        chapterId: activeCh?.id,
        chapterTitle: activeCh?.title || 'General Syllabus',
        questionText: questionText.trim(),
        maxMarks,
        studentAnswerText: studentAnswerText.trim(),
        handwrittenImageBase64: imageBase64,
        handwrittenImageMimeType: imageMimeType,
        modelAnswerOrRubric: modelAnswerOrRubric.trim() || undefined,
      });
      setActiveResult(record);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'AI Evaluation service is temporarily unavailable. No fake score was generated. Please retry in a moment.'
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <QuotaIndicator
        featureName="AI Answer Evaluator"
        used={evaluatorUsedToday}
        max={maxEvaluatorLimit}
        isPremium={isPremium}
        onOpenPricing={onOpenPricing}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState?.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-2">
            <FileCheck2 className="w-3.5 h-3.5" /> CBSE / NCERT Board Answer Writing Coach
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            AI Answer Writing Evaluator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Submit typed answers or upload photos of your handwritten exam sheets for rubric-based scoring, missing point analysis, and topper-style model answers.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSamplePrompt}
          data-testid="fill-sample-answer-btn"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" /> Fill Example Question from Chapter
        </button>
      </div>

      {errorMessage && (
        <div
          data-testid="evaluator-error-banner"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs sm:text-sm font-semibold flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 Columns: Submission Form */}
        <form
          onSubmit={handleSubmitEvaluation}
          className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Submit Your Exam Answer
          </h2>

          {/* Class, Subject & Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => onSelectClass(Number(e.target.value) as ClassNumber)}
                className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {CLASS_LIST.map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Subject
              </label>
              <select
                value={activeSubject?.id || ''}
                onChange={(e) => onSelectSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {availableSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Question Weightage
              </label>
              <div className="grid grid-cols-4 gap-1">
                {([2, 3, 5, 10] as EvaluatorMaxMarks[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMaxMarks(m)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      maxMarks === m
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {m}M
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chapter selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Chapter / Topic
            </label>
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              {subjectChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.chapterNumber}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          {/* Exam Question Prompt */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Exam Question *
            </label>
            <textarea
              rows={2}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="e.g., State Ohm's Law and draw a circuit diagram to verify it experimentally."
              className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          {/* Student Written Answer */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Your Written Answer (Typed Text)
            </label>
            <textarea
              rows={5}
              value={studentAnswerText}
              onChange={(e) => setStudentAnswerText(e.target.value)}
              placeholder="Type your full descriptive answer here (or upload a photo of your handwritten answer sheet below)..."
              className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          {/* Handwritten Answer Image Upload */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Handwritten Answer Sheet Photo (Optional — PNG/JPEG/WebP up to 4 MB)
            </label>
            {!imageFileName ? (
              <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-400">
                <Upload className="w-4 h-4 text-indigo-500" />
                <span>Upload Handwritten Answer Sheet Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs">
                <div className="flex items-center gap-2 truncate">
                  <ImageIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="font-bold text-indigo-900 dark:text-indigo-200 truncate">
                    {imageFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={clearUploadedImage}
                  className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Optional Reference Answer / Marking Scheme */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Optional Reference Key / Expected Points
            </label>
            <input
              type="text"
              value={modelAnswerOrRubric}
              onChange={(e) => setModelAnswerOrRubric(e.target.value)}
              placeholder="Optional: Add specific teacher rubric or NCERT keywords to check against"
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={isEvaluating || !isOnline}
            data-testid="evaluate-answer-submit-btn"
            className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {isEvaluating
              ? 'Evaluating Answer with Gemini AI...'
              : `Evaluate Answer (${maxMarks} Marks Rubric)`}
          </button>
        </form>

        {/* Right 6 Columns: Structured 7-Part Evaluation Report & History */}
        <div className="lg:col-span-6 space-y-6">
          {activeResult ? (
            <div
              data-testid="answer-evaluation-result-card"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5"
            >
              {/* 1. Estimated Score Header with Explicit Disclaimer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                    {activeResult.scoreLabel || 'AI-Estimated Practice Score (Not an Official Board Grade)'}
                  </span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white mt-1">
                    {activeResult.questionText}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Class {activeResult.classNum} • {activeResult.subjectName} • {activeResult.chapterTitle || 'Syllabus'}
                  </p>
                </div>

                <div className="px-4 py-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-center shrink-0">
                  <div className="text-2xl font-black text-indigo-600 dark:text-indigo-300">
                    {activeResult.estimatedScore} / {activeResult.maxMarks}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                    Estimated Marks
                  </div>
                </div>
              </div>

              {/* 2. Key Points Covered */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> 2. Key Points Covered
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40">
                  {activeResult.keyPointsCovered.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              {/* 3. Missing Key Points */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> 3. Missing Key Points
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 bg-amber-50/50 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-200/60 dark:border-amber-900/40">
                  {activeResult.missingPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              {/* 4. Weak Areas / Conceptual or Factual Mistakes */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> 4. Weak Areas &amp; Conceptual / Factual Mistakes
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 bg-rose-50/50 dark:bg-rose-950/20 p-3 rounded-xl border border-rose-200/60 dark:border-rose-900/40">
                  {activeResult.mistakesIdentified.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              {/* 5. Suggestions to Improve Structure, Clarity & Terminology */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> 5. Structure, Clarity &amp; NCERT Terminology Suggestions
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 bg-indigo-50/50 dark:bg-indigo-950/20 p-3 rounded-xl border border-indigo-200/60 dark:border-indigo-900/40">
                  {activeResult.improvementSuggestions.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              {/* 6. Improved Model / Sample Answer */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-500" /> 6. Class {activeResult.classNum} Full-Marks Model Answer
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {activeResult.sampleModelAnswer}
                </div>
              </div>

              {/* 7. Concise Revision Tip */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-xs">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-amber-900 dark:text-amber-300">
                    7. Quick Revision Tip:{' '}
                  </span>
                  <span className="text-amber-800 dark:text-amber-200">
                    {activeResult.conciseRevisionTip}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-2">
              <FileCheck2 className="w-8 h-8 text-indigo-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Ready to Evaluate Your First Answer
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Enter an exam question and your written answer on the left to receive a 7-part CBSE/NCERT evaluation report.
              </p>
            </div>
          )}

          {/* Evaluation History */}
          {evaluations.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span>Saved Evaluation History ({evaluations.length})</span>
                <Clock className="w-4 h-4 text-slate-400" />
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {evaluations.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs transition-colors ${
                      activeResult?.id === ev.id
                        ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                        : 'border-slate-200/70 dark:border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveResult(ev)}
                      className="text-left truncate flex-1 cursor-pointer"
                    >
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {ev.questionText}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Class {ev.classNum} {ev.subjectName} •{' '}
                        {new Date(ev.createdAt).toLocaleDateString()}
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-black">
                        {ev.estimatedScore}/{ev.maxMarks}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteEvaluation(ev.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
