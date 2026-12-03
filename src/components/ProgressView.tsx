import React from 'react';
import {
  ChapterData,
  ClassNumber,
  FlashcardReviewStatus,
  QuizAttempt,
  StudyTask,
  SubjectInfo,
} from '../types/study';
import {
  Bookmark,
  CheckCircle2,
  Download,
  RotateCcw,
  Award,
  BookOpen,
  Layers,
  ListChecks,
} from 'lucide-react';

interface ProgressViewProps {
  chapters: ChapterData[];
  subjects: SubjectInfo[];
  completedChapterIds: string[];
  bookmarkedChapterIds: string[];
  quizAttempts: QuizAttempt[];
  flashcardStatuses: Record<string, FlashcardReviewStatus>;
  tasks: StudyTask[];
  onOpenChapter: (classNum: ClassNumber, subjectId: string, chapterId: string) => void;
  onRemoveBookmark: (chapterId: string) => void;
  onExportDataJson: () => void;
  onResetAllLocalData: () => void;
  darkMode: boolean;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  chapters,
  subjects,
  completedChapterIds,
  bookmarkedChapterIds,
  quizAttempts,
  flashcardStatuses,
  tasks,
  onOpenChapter,
  onRemoveBookmark,
  onExportDataJson,
  onResetAllLocalData,
  darkMode,
}) => {
  const completedChapters = chapters.filter((c) =>
    completedChapterIds.includes(c.id)
  );
  const bookmarkedChapters = chapters.filter((c) =>
    bookmarkedChapterIds.includes(c.id)
  );

  const learnedFlashcardsCount = Object.values(flashcardStatuses).filter(
    (s) => s === 'learned'
  ).length;
  const needsRevisionFlashcardsCount = Object.values(flashcardStatuses).filter(
    (s) => s === 'needs_revision'
  ).length;

  const completedTasksCount = tasks.filter((t) => t.completed).length;

  const averageQuizScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0) /
            quizAttempts.length
        )
      : null;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Progress Tracking &amp; Saved Bookmarks
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            All metrics reflect your genuine activity stored in this browser’s localStorage. Zero fabricated statistics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportDataJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs min-h-[40px] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Study Backup (JSON)
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Reset all local progress, bookmarks, quiz history, and custom chapters in this browser?'
                )
              ) {
                onResetAllLocalData();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 min-h-[40px] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Local Data
          </button>
        </div>
      </div>

      {/* Real Activity Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
            <span>Chapters Done</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
            {completedChapters.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Out of {chapters.length} available chapters
          </div>
        </div>

        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
            <span>Quiz Attempts &amp; Avg</span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
            {quizAttempts.length}{' '}
            {averageQuizScore !== null && (
              <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">
                ({averageQuizScore}% avg)
              </span>
            )}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {quizAttempts.length === 0
              ? 'No quizzes attempted yet'
              : 'Based on actual submissions'}
          </div>
        </div>

        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
            <span>Flashcards Learned</span>
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
            {learnedFlashcardsCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {needsRevisionFlashcardsCount} marked for revision
          </div>
        </div>

        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
            <span>Tasks Completed</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ListChecks className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
            {completedTasksCount} / {tasks.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {tasks.length - completedTasksCount} pending task(s)
          </div>
        </div>
      </div>

      {/* Bookmarked Chapters & Completed Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center gap-2 mb-4">
            <Bookmark className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold">
              Saved Bookmarks ({bookmarkedChapters.length})
            </h2>
          </div>

          {bookmarkedChapters.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              You haven’t bookmarked any chapters yet. Click the Bookmark icon on any chapter card or note page to save it here for quick revision.
            </p>
          ) : (
            <div className="space-y-2.5">
              {bookmarkedChapters.map((ch) => {
                const subName =
                  subjects.find((s) => s.id === ch.subjectId)?.name ||
                  ch.subjectId;
                return (
                  <div
                    key={ch.id}
                    className={`p-3.5 rounded-lg border flex items-center justify-between gap-2 ${
                      darkMode
                        ? 'bg-slate-800/50 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-slate-500">
                        Class {ch.classNum} · {subName}
                      </div>
                      <div className="font-semibold text-sm">
                        Ch {ch.chapterNumber}: {ch.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenChapter(ch.classNum, ch.subjectId, ch.id)
                        }
                        className="px-3 py-1 rounded text-xs font-semibold bg-teal-700 text-white"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(ch.id)}
                        className="text-xs text-slate-400 hover:text-rose-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className={`rounded-xl border p-5 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold">
              Completed Chapters ({completedChapters.length})
            </h2>
          </div>

          {completedChapters.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No chapters marked as completed yet. Open any chapter in Notes and click "Mark Complete" after studying.
            </p>
          ) : (
            <div className="space-y-2.5">
              {completedChapters.map((ch) => {
                const subName =
                  subjects.find((s) => s.id === ch.subjectId)?.name ||
                  ch.subjectId;
                return (
                  <div
                    key={ch.id}
                    className={`p-3.5 rounded-lg border flex items-center justify-between gap-2 ${
                      darkMode
                        ? 'bg-slate-800/50 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-slate-500">
                        Class {ch.classNum} · {subName}
                      </div>
                      <div className="font-semibold text-sm">
                        Ch {ch.chapterNumber}: {ch.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenChapter(ch.classNum, ch.subjectId, ch.id)
                      }
                      className="px-3 py-1 rounded text-xs font-semibold border border-teal-600 text-teal-700 dark:text-teal-400"
                    >
                      Revise
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quiz Performance Table */}
      <div
        className={`rounded-xl border p-5 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <h2 className="text-lg font-bold mb-4">Complete Quiz Attempt Log</h2>
        {quizAttempts.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            You haven’t completed any quizzes yet. Visit the Quizzes section to test your understanding.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Date &amp; Time</th>
                  <th className="py-2 px-4">Class</th>
                  <th className="py-2 px-4">Chapter / Scope</th>
                  <th className="py-2 px-4 text-right">Correct</th>
                  <th className="py-2 pl-4 text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {quizAttempts.map((att) => (
                  <tr key={att.id}>
                    <td className="py-2.5 pr-4 font-mono-tabular text-xs text-slate-500">
                      {new Date(att.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4">Class {att.classNum}</td>
                    <td className="py-2.5 px-4 font-medium">{att.chapterTitle}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">
                      {att.correctCount} / {att.totalQuestions}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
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
  );
};
