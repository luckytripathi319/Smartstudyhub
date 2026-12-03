import React, { useState, useMemo } from 'react';
import {
  AdConfiguration,
  ChapterData,
  ClassNumber,
  QuizQuestion,
  SubjectInfo,
  TopicSection,
  DailyUsageState,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import { auditChapterCompleteness } from '../utils/chapterCompleteness';
import { exportChapterNotesToPdf } from '../utils/pdfExporter';
import {
  formatMathNotation,
  formatTopicIntoStructuredNotes,
} from '../utils/structuredNotesFormatter';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  ExternalLink,
  FilePlus2,
  Printer,
  Search,
  Trash2,
  Plus,
  HelpCircle,
  Sparkles,
  FileText,
} from 'lucide-react';
import { AdSlot } from './AdSlot';
import { MarkdownMessage } from './MarkdownMessage';
import { QuotaIndicator } from './QuotaIndicator';
import { isChapterEligibleForAds, shouldRenderAdPlacement } from '../utils/adsensePolicy';

interface NotesViewProps {
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  selectedChapterId: string | null;
  onSelectChapterId: (chId: string | null) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  questions: QuizQuestion[];
  bookmarkedChapterIds: string[];
  completedChapterIds: string[];
  readTopicIds: string[];
  onToggleReadTopic: (topicId: string) => void;
  onToggleBookmark: (chId: string) => void;
  onToggleComplete: (chId: string) => void;
  onAddCustomChapter: (chapter: ChapterData) => void;
  onUpdateChapter: (chapter: ChapterData) => void;
  onDeleteCustomChapter: (chId: string) => void;
  onStartChapterQuiz: (classNum: ClassNumber, subjectId: string, chapterId: string) => void;
  adConfig: AdConfiguration;
  onOpenAdConfig: () => void;
  darkMode: boolean;
  onNavigateRoute?: (route: string) => void;
  onSaveChapterOffline?: (chapter: ChapterData) => void;
  usageState?: DailyUsageState;
  onConsumeQuota?: (feature: 'notes') => Promise<{ allowed: boolean; reason?: string }>;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  cookieConsent?: 'accepted' | 'declined' | null;
}

export const NotesView: React.FC<NotesViewProps> = ({
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  selectedChapterId,
  onSelectChapterId,
  subjects,
  chapters,
  questions,
  bookmarkedChapterIds,
  completedChapterIds,
  readTopicIds,
  onToggleReadTopic,
  onToggleBookmark,
  onToggleComplete,
  onAddCustomChapter,
  onUpdateChapter,
  onDeleteCustomChapter,
  onStartChapterQuiz,
  adConfig,
  onOpenAdConfig,
  darkMode,
  onNavigateRoute,
  onSaveChapterOffline,
  usageState,
  onConsumeQuota,
  isPremium,
  onOpenPricing,
  onWatchAdReward,
  cookieConsent,
}) => {
  const [textSize, setTextSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [inChapterSearch, setInChapterSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedBookFilter, setSelectedBookFilter] = useState<string>('ALL');
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [collapsedTopicIds, setCollapsedTopicIds] = useState<string[]>([]);
  const [notesLayoutMode, setNotesLayoutMode] = useState<
    'structured' | 'formula_sheet' | 'prose'
  >('structured');

  // Modal state for adding a custom chapter
  const [showAddChapterModal, setShowAddChapterModal] = useState(false);
  const [newChTitle, setNewChTitle] = useState('');
  const [newChNumber, setNewChNumber] = useState('1');
  const [newChOverview, setNewChOverview] = useState('');
  const [newChSource, setNewChSource] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicContent, setNewTopicContent] = useState('');
  const [newTopicKeyPoints, setNewTopicKeyPoints] = useState('');
  const [formError, setFormError] = useState('');

  // Modal state for adding a topic to the currently open chapter
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [addTopicTitle, setAddTopicTitle] = useState('');
  const [addTopicParagraphs, setAddTopicParagraphs] = useState('');
  const [addTopicPoints, setAddTopicPoints] = useState('');
  const [topicFormError, setTopicFormError] = useState('');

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

  const subjectChaptersAllBooks = useMemo(() => {
    if (!activeSubject) return [];
    return chapters
      .filter(
        (c) => c.classNum === selectedClass && c.subjectId === activeSubject.id
      )
      .sort((a, b) => a.chapterNumber - b.chapterNumber);
  }, [chapters, selectedClass, activeSubject]);

  const distinctBooks = useMemo(() => {
    const books = new Set<string>();
    for (const ch of subjectChaptersAllBooks) {
      if (ch.bookTitle) books.add(ch.bookTitle);
    }
    return Array.from(books);
  }, [subjectChaptersAllBooks]);

  const filteredChapters = useMemo(() => {
    if (selectedBookFilter === 'ALL' || !distinctBooks.includes(selectedBookFilter)) {
      return subjectChaptersAllBooks;
    }
    return subjectChaptersAllBooks.filter((c) => c.bookTitle === selectedBookFilter);
  }, [subjectChaptersAllBooks, selectedBookFilter, distinctBooks]);

  const activeChapter = useMemo(() => {
    if (!selectedChapterId) return null;
    return chapters.find((c) => c.id === selectedChapterId) || null;
  }, [chapters, selectedChapterId]);

  const activeChapterAudit = useMemo(() => {
    if (!activeChapter) return null;
    const chQuestions = questions.filter((q) => q.chapterId === activeChapter.id);
    return auditChapterCompleteness(activeChapter, chQuestions);
  }, [activeChapter, questions]);

  const currentChapterIndex = useMemo(() => {
    if (!activeChapter) return -1;
    return filteredChapters.findIndex((c) => c.id === activeChapter.id);
  }, [filteredChapters, activeChapter]);

  const prevChapter =
    currentChapterIndex > 0 ? filteredChapters[currentChapterIndex - 1] : null;
  const nextChapter =
    currentChapterIndex >= 0 && currentChapterIndex < filteredChapters.length - 1
      ? filteredChapters[currentChapterIndex + 1]
      : null;

  const handleCopyText = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handlePrintNotes = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!activeChapter) return;
    const filename = exportChapterNotesToPdf(
      activeChapter,
      activeSubject?.name || activeChapter.subjectId
    );
    setPdfFeedback(`Downloaded ${filename}`);
    setTimeout(() => setPdfFeedback(null), 4000);
  };

  const maxNotesLimit = (isPremium ? 50 : 5) + (usageState?.bonusNotesEarned || 0);
  const notesUsedToday = usageState?.notesUsed || 0;

  const handleCreateCustomChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = newChTitle.trim();
    const trimmedOverview = newChOverview.trim();
    const trimmedTopicTitle = newTopicTitle.trim();
    const trimmedTopicContent = newTopicContent.trim();

    if (!trimmedTitle) {
      setFormError('Please enter a chapter title.');
      return;
    }
    if (!trimmedTopicTitle || !trimmedTopicContent) {
      setFormError('Please include at least one topic title and explanation so the chapter is not empty.');
      return;
    }

    const duplicate = subjectChaptersAllBooks.some(
      (c) => c.title.toLowerCase() === trimmedTitle.toLowerCase()
    );
    if (duplicate) {
      setFormError('A chapter with this title already exists for this class and subject.');
      return;
    }

    const chNum = Math.max(1, parseInt(newChNumber, 10) || subjectChaptersAllBooks.length + 1);
    const newChapter: ChapterData = {
      id: `custom-${selectedClass}-${activeSubject.id}-${Date.now()}`,
      classNum: selectedClass,
      subjectId: activeSubject.id,
      bookTitle: activeSubject.bookTitles[selectedClass] || `${activeSubject.name} Custom Study Notes`,
      chapterNumber: chNum,
      title: trimmedTitle,
      edition: 'User-Created Study Notes (Local Browser Storage)',
      sourceUrl: newChSource.trim() || undefined,
      verificationDate: new Date().toISOString().slice(0, 10),
      status: 'Custom',
      isCustom: true,
      overview:
        trimmedOverview ||
        `Custom study notes for Class ${selectedClass} ${activeSubject.name}: ${trimmedTitle}.`,
      learningObjectives: [
        `Understand core concepts of ${trimmedTitle}`,
        'Revise key definitions, examples, and summary points',
      ],
      topics: [
        {
          id: `topic-${Date.now()}`,
          title: trimmedTopicTitle,
          explanation: trimmedTopicContent
            .split('\n')
            .map((p) => p.trim())
            .filter(Boolean),
          keyPoints: newTopicKeyPoints
            .split('\n')
            .map((k) => k.trim())
            .filter(Boolean),
        },
      ],
      definitions: [],
      formulas: [],
      commonMistakes: [],
      summary: trimmedOverview || `Summary of ${trimmedTitle}.`,
      quickRevision: newTopicKeyPoints
        .split('\n')
        .map((k) => k.trim())
        .filter(Boolean),
      practiceQuestions: [],
    };

    onAddCustomChapter(newChapter);
    setNewChTitle('');
    setNewChOverview('');
    setNewChSource('');
    setNewTopicTitle('');
    setNewTopicContent('');
    setNewTopicKeyPoints('');
    setShowAddChapterModal(false);
    onSelectChapterId(newChapter.id);
  };

  const handleAddTopicToChapter = (e: React.FormEvent) => {
    e.preventDefault();
    setTopicFormError('');
    if (!activeChapter) return;

    const tTitle = addTopicTitle.trim();
    const tBody = addTopicParagraphs.trim();
    if (!tTitle || !tBody) {
      setTopicFormError('Please provide both a topic heading and explanation paragraphs.');
      return;
    }

    const newTopic: TopicSection = {
      id: `topic-${Date.now()}`,
      title: tTitle,
      explanation: tBody
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      keyPoints: addTopicPoints
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };

    const updatedChapter: ChapterData = {
      ...activeChapter,
      topics: [...activeChapter.topics, newTopic],
    };

    onUpdateChapter(updatedChapter);
    setAddTopicTitle('');
    setAddTopicParagraphs('');
    setAddTopicPoints('');
    setShowAddTopicModal(false);
  };

  const handleMoveTopic = (index: number, direction: 'up' | 'down') => {
    if (!activeChapter) return;
    const newTopics = [...activeChapter.topics];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newTopics.length) return;
    const temp = newTopics[index];
    newTopics[index] = newTopics[targetIdx];
    newTopics[targetIdx] = temp;
    onUpdateChapter({ ...activeChapter, topics: newTopics });
  };

  const fontSizeClass = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-relaxed',
    xl: 'text-xl leading-relaxed',
  }[textSize];

  // Filter topics when searching inside an open chapter
  const visibleTopics = useMemo(() => {
    if (!activeChapter) return [];
    const q = inChapterSearch.trim().toLowerCase();
    if (!q) return activeChapter.topics;
    return activeChapter.topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.explanation.some((p) => p.toLowerCase().includes(q)) ||
        t.keyPoints.some((k) => k.toLowerCase().includes(q)) ||
        (t.examples &&
          t.examples.some(
            (ex) =>
              ex.question.toLowerCase().includes(q) ||
              ex.steps.some((s) => s.toLowerCase().includes(q))
          ))
    );
  }, [activeChapter, inChapterSearch]);

  const readTopicsInActiveChapter = useMemo(() => {
    if (!activeChapter) return 0;
    return activeChapter.topics.filter((t) => readTopicIds.includes(t.id)).length;
  }, [activeChapter, readTopicIds]);

  return (
    <div className="w-full space-y-6">
      {/* Top Selector Bar (Shown when browsing chapters; hidden when reading a specific chapter or printing) */}
      {!activeChapter && (
        <div
          className={`no-print rounded-xl border p-4 sm:p-5 mb-6 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Class Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                1. Select Class (CBSE / NCERT Curriculum)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CLASS_LIST.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      onSelectClass(cls);
                      setSelectedBookFilter('ALL');
                      onSelectChapterId(null);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedClass === cls
                        ? 'bg-teal-700 text-white shadow-xs'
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

            {/* Add Custom Chapter Trigger */}
            <div className="flex items-center gap-2 self-start lg:self-end">
              <button
                type="button"
                onClick={() => {
                  setNewChNumber(String(subjectChaptersAllBooks.length + 1));
                  setShowAddChapterModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="w-4 h-4" />
                + Add Custom Chapter
              </button>
            </div>
          </div>

          {/* Subject Selection */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              2. Select Subject for Class {selectedClass}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableSubjects.map((sub) => {
                const count = chapters.filter(
                  (c) => c.classNum === selectedClass && c.subjectId === sub.id
                ).length;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      onSelectSubjectId(sub.id);
                      setSelectedBookFilter('ALL');
                      onSelectChapterId(null);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeSubject?.id === sub.id
                        ? 'bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950 font-semibold'
                        : darkMode
                        ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sub.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Book Filter (Hierarchy: Class -> Subject -> Book -> Chapter) */}
          {distinctBooks.length > 1 && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                3. Filter by NCERT Textbook / Part
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBookFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedBookFilter === 'ALL'
                      ? 'bg-teal-700 text-white'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  All Books ({subjectChaptersAllBooks.length} Chs)
                </button>
                {distinctBooks.map((book) => (
                  <button
                    key={book}
                    type="button"
                    onClick={() => setSelectedBookFilter(book)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedBookFilter === book
                        ? 'bg-teal-700 text-white'
                        : darkMode
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {book}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Textbook Metadata */}
          {activeSubject && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Prescribed NCERT Textbook(s):
                </span>{' '}
                {activeSubject.bookTitles[selectedClass] || `${activeSubject.name} — Class ${selectedClass}`}
              </div>
              <div>
                <span>
                  Showing <strong>{filteredChapters.length}</strong> verified chapter(s)
                </span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>Hierarchy: Class {selectedClass} → {activeSubject.name} → Book → Chapter → Topic → Notes → Quiz</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CHAPTER LIST VIEW (when no chapter is open) */}
      {!activeChapter ? (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Class {selectedClass} {activeSubject?.name} — Complete Chapter-wise Study Material
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Select any chapter below to open full-width textbook-grade notes, formulas, comparison tables, worked examples, and 10–20 question practice quizzes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredChapters.map((ch) => {
              const isBookmarked = bookmarkedChapterIds.includes(ch.id);
              const isCompleted = completedChapterIds.includes(ch.id);
              const chQuestions = questions.filter((q) => q.chapterId === ch.id);
              const audit = auditChapterCompleteness(ch, chQuestions);

              return (
                <article
                  key={ch.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800 hover:border-teal-600/60'
                      : 'bg-white border-slate-200 hover:border-teal-600/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                          Chapter {ch.chapterNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {ch.bookTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            audit.overallStatus === 'Fully reviewed'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {audit.overallStatus === 'Fully reviewed'
                            ? 'Full Study Guide'
                            : 'Syllabus Outline'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(ch.id)}
                          aria-label={isBookmarked ? `Remove bookmark for ${ch.title}` : `Bookmark ${ch.title}`}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isBookmarked
                              ? 'text-amber-500 bg-amber-500/10'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                        {ch.isCustom && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete custom chapter "${ch.title}"?`)) {
                                onDeleteCustomChapter(ch.id);
                              }
                            }}
                            aria-label={`Delete custom chapter ${ch.title}`}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h2 className="text-lg font-bold tracking-tight mb-2">
                      {ch.chapterNumber}. {ch.title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4">
                      {ch.overview}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed · {audit.wordCount} words
                        </span>
                      ) : (
                        <span>
                          {ch.topics.length} topics · {audit.wordCount} words
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onStartChapterQuiz(ch.classNum, ch.subjectId, ch.id)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                          darkMode
                            ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Practice Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChapterId(ch.id);
                          window.scrollTo({ top: 0, behavior: 'instant' });
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Open Notes →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* =====================================================================
         * FULL-WIDTH CHAPTER NOTES READER (No Narrow Columns!)
         * ===================================================================== */
        <article className="print-container w-full">
          {/* Reader Action Toolbar (Hidden in print) */}
          <div
            className={`no-print rounded-xl border p-4 mb-6 flex flex-wrap items-center justify-between gap-3 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onSelectChapterId(null);
                setInChapterSearch('');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Class {selectedClass} {activeSubject?.name} Chapters
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {/* In-chapter search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={inChapterSearch}
                  onChange={(e) => setInChapterSearch(e.target.value)}
                  placeholder="Find in this chapter..."
                  aria-label="Search within chapter notes"
                  className={`pl-9 pr-3 py-1.5 rounded-lg text-xs border w-40 sm:w-52 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />
              </div>

              {/* Font size controls */}
              <div
                className={`inline-flex items-center rounded-lg p-0.5 border ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-slate-100 border-slate-200'
                }`}
                role="group"
                aria-label="Adjust notes text size"
              >
                {(['sm', 'base', 'lg', 'xl'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setTextSize(sz)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      textSize === sz
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : sz === 'lg' ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>

              {/* Add Topic Button */}
              <button
                type="button"
                onClick={() => setShowAddTopicModal(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  darkMode
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                + Add Topic
              </button>

              {/* Bookmark Toggle */}
              <button
                type="button"
                onClick={() => onToggleBookmark(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  bookmarkedChapterIds.includes(activeChapter.id)
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : darkMode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
                {bookmarkedChapterIds.includes(activeChapter.id)
                  ? 'Bookmarked'
                  : 'Bookmark'}
              </button>

              {/* Mark Completed Toggle */}
              <button
                type="button"
                onClick={() => onToggleComplete(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  completedChapterIds.includes(activeChapter.id)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedChapterIds.includes(activeChapter.id)
                  ? 'Completed'
                  : 'Mark Complete'}
              </button>

              {/* Download PDF File */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>

              {/* Print View */}
              <button
                type="button"
                onClick={handlePrintNotes}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  darkMode
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                Print View
              </button>

              {onSaveChapterOffline && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveChapterOffline(activeChapter);
                    setPdfFeedback(`Saved "${activeChapter.title}" to Offline Study Library`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Offline
                </button>
              )}
            </div>
          </div>

          {pdfFeedback && (
            <div className="no-print mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
              <span>✓ {pdfFeedback} — Saved to your device downloads folder.</span>
              <button
                type="button"
                onClick={() => setPdfFeedback(null)}
                className="underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Main Full-Width Structured Study Notes Sheet */}
          <div
            className={`rounded-2xl border p-5 sm:p-8 lg:p-10 w-full ${fontSizeClass} ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* 1. CHAPTER HEADER & METADATA */}
            <header className="border-b border-slate-200 dark:border-slate-800 pb-7 mb-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    Class {activeChapter.classNum} · {activeSubject?.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.bookTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Status:{' '}
                    <strong
                      className={
                        activeChapterAudit?.overallStatus === 'Fully reviewed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }
                    >
                      {activeChapterAudit?.overallStatus || activeChapter.status}
                    </strong>
                  </span>
                  {activeChapterAudit && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {activeChapterAudit.wordCount} words · {activeChapterAudit.topicCount} topics
                      </span>
                    </>
                  )}
                </div>

                {/* Note Format Switcher (Structured Notes vs Formula Sheet vs Textbook Prose) */}
                <div
                  className="no-print inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  role="group"
                  aria-label="Study note display format"
                >
                  <button
                    type="button"
                    onClick={() => setNotesLayoutMode('structured')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      notesLayoutMode === 'structured'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Clean Study Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesLayoutMode('formula_sheet')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      notesLayoutMode === 'formula_sheet'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Formula &amp; Quick Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesLayoutMode('prose')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      notesLayoutMode === 'prose'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Detailed Prose
                  </button>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white mb-4">
                Chapter {activeChapter.chapterNumber}: {activeChapter.title}
              </h1>

              {/* About This Chapter — Structured Overview Box */}
              <div
                className={`rounded-xl border p-4 sm:p-5 mb-4 ${
                  darkMode
                    ? 'bg-slate-950/70 border-slate-800'
                    : 'bg-slate-50/90 border-slate-200/90'
                }`}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
                  About This Chapter — Core Scope &amp; Objectives
                </h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-3">
                  {activeChapter.overview}
                </p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {activeChapter.learningObjectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                        0{i + 1}.
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Independent Author Attribution & Honest Chapter Completeness Notice */}
              <div
                className={`rounded-xl border px-4 py-3 mb-4 text-xs leading-relaxed ${
                  !activeChapter.isCustom && !isChapterEligibleForAds(activeChapter)
                    ? darkMode
                      ? 'bg-amber-950/25 border-amber-800/60 text-amber-200'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                    : darkMode
                    ? 'bg-slate-900/70 border-slate-800 text-slate-400'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {!activeChapter.isCustom && !isChapterEligibleForAds(activeChapter) ? (
                  <>
                    <strong>Syllabus Outline Notice:</strong> This chapter currently provides a concise NCERT syllabus roadmap, core definitions, and key formulas while full worked examples and expanded prose study notes are being authored. Ads are disabled on outline-only pages. Refer to official NCERT textbooks for complete board examination exercises.
                  </>
                ) : (
                  <>
                    <strong>Independent Study Guide:</strong> Original educational explanations and solved examples written to align with the CBSE/NCERT syllabus framework (not affiliated with or a reproduction of official NCERT textbooks).
                  </>
                )}
              </div>

              {/* Section-by-Section Reading Progress Bar */}
              <div className="no-print pt-3 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Topic Mastery Progress:{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-400">
                    {readTopicsInActiveChapter} / {activeChapter.topics.length}
                  </strong>{' '}
                  topics completed
                </div>
                <div className="w-full sm:w-64 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 transition-all"
                    style={{
                      width: `${
                        activeChapter.topics.length > 0
                          ? Math.round(
                              (readTopicsInActiveChapter /
                                activeChapter.topics.length) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {activeChapter.sourceUrl && (
                <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span>Official NCERT Textbook Reference:</span>
                  <a
                    href={activeChapter.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 hover:underline break-all"
                  >
                    {activeChapter.sourceUrl}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              )}
            </header>

            {/* 2. IMMEDIATE CHAPTER FORMULAS & KEY DEFINITIONS SHEET */}
            {(activeChapter.formulas.length > 0 ||
              activeChapter.definitions.length > 0) && (
              <section
                aria-labelledby="chapter-key-formulas-heading"
                className="mb-10 pb-8 border-b border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2
                    id="chapter-key-formulas-heading"
                    className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white"
                  >
                    Chapter Formula Sheet &amp; Core Definitions At-a-Glance
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {activeChapter.formulas.length} Formulas ·{' '}
                    {activeChapter.definitions.length} Key Terms
                  </span>
                </div>

                {activeChapter.formulas.length > 0 && (
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-5">
                    {activeChapter.formulas.map((f, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-4 ${
                          darkMode
                            ? 'bg-slate-950 border-teal-900/60'
                            : 'bg-teal-50/40 border-teal-200/80'
                        }`}
                      >
                        <dt className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 mb-1.5">
                          Formula {idx + 1}: {formatMathNotation(f.name)}
                        </dt>
                        <dd className="my-1.5">
                          <code
                            className={`block font-mono text-base sm:text-lg font-bold px-3 py-2 rounded-lg border overflow-x-auto ${
                              darkMode
                                ? 'bg-slate-900 border-slate-800 text-teal-300'
                                : 'bg-white border-teal-200 text-teal-900'
                            }`}
                          >
                            {formatMathNotation(f.expression)}
                          </code>
                        </dd>
                        <dd className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
                          <strong className="font-semibold text-slate-700 dark:text-slate-300">
                            Variables / Application:
                          </strong>{' '}
                          <var className="not-italic">
                            {formatMathNotation(f.symbols)}
                          </var>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {activeChapter.definitions.length > 0 && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeChapter.definitions.slice(0, 6).map((def, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3.5 ${
                          darkMode
                            ? 'bg-slate-800/40 border-slate-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <dt className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                          {def.term}
                        </dt>
                        <dd className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-snug">
                          {def.meaning}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            )}

            {/* 3. TOPIC INDEX & COMPLETE CHAPTER TOPIC CHECKLIST */}
            <nav
              aria-label="Chapter Topic Checklist and Navigation"
              className={`no-print rounded-xl border p-4 sm:p-5 mb-10 ${
                darkMode
                  ? 'bg-slate-950/60 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                    Complete Chapter Topic Coverage Checklist ({readTopicsInActiveChapter} / {activeChapter.topics.length} Completed)
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Jump directly to any topic or tick off topics as you revise.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCollapsedTopicIds([])}
                    className="px-2.5 py-1 rounded text-xs font-semibold border border-teal-600/40 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10"
                  >
                    Expand All Topics
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedTopicIds(activeChapter.topics.map((t) => t.id))
                    }
                    className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-500/10"
                  >
                    Collapse All
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeChapter.topics.map((t, idx) => {
                  const checked = readTopicIds.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${
                        checked
                          ? 'border-emerald-500/40 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-300'
                          : darkMode
                          ? 'border-slate-800 bg-slate-900 text-slate-300'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleReadTopic(t.id)}
                          className="rounded border-slate-300 text-teal-700 focus:ring-teal-600 shrink-0"
                        />
                        <span className="truncate">{t.title}</span>
                      </label>
                      <div className="flex items-center gap-1 shrink-0">
                        <a
                          href={`#topic-${t.id}`}
                          className="px-2 py-0.5 rounded text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
                        >
                          Jump
                        </a>
                        {activeChapter.topics.length > 1 && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveTopic(idx, 'up')}
                              aria-label={`Move ${t.title} up`}
                              className="px-1.5 py-0.5 text-xs rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === activeChapter.topics.length - 1}
                              onClick={() => handleMoveTopic(idx, 'down')}
                              aria-label={`Move ${t.title} down`}
                              className="px-1.5 py-0.5 text-xs rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                            >
                              ↓
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </nav>

            {/* 4. TOPIC-BY-TOPIC CLEAN STUDY NOTES (Topic -> About Topic -> Formulas -> Steps -> Examples) */}
            <div className="space-y-12">
              {visibleTopics.map((topic, topicIdx) => {
                const isTopicRead = readTopicIds.includes(topic.id);
                const isCollapsed = collapsedTopicIds.includes(topic.id);
                const structured = formatTopicIntoStructuredNotes(
                  topic,
                  activeChapter,
                  topicIdx
                );

                const showInlineAd =
                  visibleTopics.length >= 3 &&
                  topicIdx === Math.floor(visibleTopics.length / 2) &&
                  shouldRenderAdPlacement({
                    route: 'notes',
                    placement: 'notes_inline',
                    placementIndex: 0,
                    isPremium: Boolean(isPremium),
                    activeChapter,
                  });

                return (
                  <React.Fragment key={topic.id}>
                    {showInlineAd && (
                      <div className="my-6">
                        <AdSlot
                          placement="notes_inline"
                          darkMode={darkMode}
                          onNavigateRoute={onNavigateRoute}
                          cookieConsent={cookieConsent}
                          isPremium={isPremium}
                          hasSubstantialContent={true}
                        />
                      </div>
                    )}
                    <section
                      id={`topic-${topic.id}`}
                      aria-labelledby={`heading-topic-${topic.id}`}
                      className={`rounded-2xl border p-5 sm:p-7 print-break-inside-avoid scroll-mt-20 ${
                        darkMode
                          ? 'bg-slate-950/40 border-slate-800'
                          : 'bg-white border-slate-200/90 shadow-2xs'
                      }`}
                    >
                    {/* Topic Title Bar */}
                    <header className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <div className="text-xs font-mono-tabular font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
                          {structured.topicNumberLabel} · Chapter {activeChapter.chapterNumber}
                        </div>
                        <h2
                          id={`heading-topic-${topic.id}`}
                          className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                          {structured.cleanTopicTitle}
                        </h2>
                      </div>

                      <div className="no-print flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedTopicIds((prev) =>
                              prev.includes(topic.id)
                                ? prev.filter((id) => id !== topic.id)
                                : [...prev, topic.id]
                            )
                          }
                          className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        >
                          {isCollapsed ? 'Expand Section' : 'Collapse'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleReadTopic(topic.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                            isTopicRead
                              ? 'border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isTopicRead ? 'Section Read' : 'Mark Section Read'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              topic.id,
                              `${topic.title}\n\n${topic.explanation.join('\n\n')}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
                        >
                          {copiedId === topic.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Notes
                            </>
                          )}
                        </button>
                      </div>
                    </header>

                    {!isCollapsed && (
                      <div className="space-y-6">
                        {/* A. ABOUT THIS TOPIC (Point-Wise Bullet Notes by Default) */}
                        {notesLayoutMode !== 'formula_sheet' && (
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                              1. About This Topic — Concept Notes
                            </h3>
                            {notesLayoutMode === 'structured' ? (
                              <ul className="space-y-3 text-slate-700 dark:text-slate-200">
                                {structured.aboutTopicBullets.map((b, bIdx) => (
                                  <li
                                    key={bIdx}
                                    className="flex items-start gap-3 leading-relaxed"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-400 mt-1 shrink-0"
                                    >
                                      •
                                    </span>
                                    <div>
                                      <strong className="font-bold text-slate-900 dark:text-white">
                                        {b.label}:
                                      </strong>{' '}
                                      <div className="inline">
                                        <MarkdownMessage content={b.point} darkMode={darkMode} className="inline" />
                                      </div>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <div className="space-y-3 text-slate-700 dark:text-slate-200 leading-relaxed">
                                {topic.explanation.map((para, idx) => (
                                  <MarkdownMessage key={idx} content={para} darkMode={darkMode} />
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* B. TOPIC FORMULAS, RULES & KEY DEFINITIONS */}
                        {(structured.relevantFormulas.length > 0 ||
                          structured.relevantDefinitions.length > 0) && (
                          <aside
                            aria-label={`Formulas and definitions for ${structured.cleanTopicTitle}`}
                            className={`rounded-xl border p-4 sm:p-5 ${
                              darkMode
                                ? 'bg-slate-900/90 border-teal-900/60'
                                : 'bg-teal-50/50 border-teal-200/80'
                            }`}
                          >
                            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 mb-3">
                              2. Topic Formulas, Governing Rules &amp; Definitions
                            </h3>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {structured.relevantFormulas.map((f, fIdx) => (
                                <div
                                  key={fIdx}
                                  className={`rounded-lg border p-3.5 ${
                                    darkMode
                                      ? 'bg-slate-950 border-slate-800'
                                      : 'bg-white border-teal-200/70'
                                  }`}
                                >
                                  <dt className="text-xs font-bold text-teal-700 dark:text-teal-400 mb-1">
                                    Formula / Rule: {formatMathNotation(f.name)}
                                  </dt>
                                  <dd className="my-1">
                                    <code className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-teal-200">
                                      {formatMathNotation(f.expression)}
                                    </code>
                                  </dd>
                                  <dd className="text-xs text-slate-600 dark:text-slate-400">
                                    Where:{' '}
                                    <var className="not-italic">
                                      {formatMathNotation(f.symbols)}
                                    </var>
                                  </dd>
                                </div>
                              ))}
                              {structured.relevantDefinitions.map((d, dIdx) => (
                                <div
                                  key={`def-${dIdx}`}
                                  className={`rounded-lg border p-3.5 ${
                                    darkMode
                                      ? 'bg-slate-950 border-slate-800'
                                      : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <dt className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                                    Key Term: {d.term}
                                  </dt>
                                  <dd className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                                    {d.meaning}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </aside>
                        )}

                        {/* C. STEP-BY-STEP MECHANISM / PROCESS FLOW */}
                        {notesLayoutMode === 'structured' &&
                          structured.stepByStepMechanism.length > 0 && (
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                                3. Step-by-Step Mechanism &amp; Process Breakdown
                              </h3>
                              <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {structured.stepByStepMechanism.map(
                                  (stepText, sIdx) => (
                                    <li
                                      key={sIdx}
                                      className={`rounded-lg border p-3 text-xs sm:text-sm flex items-start gap-2.5 ${
                                        darkMode
                                          ? 'bg-slate-900 border-slate-800 text-slate-200'
                                          : 'bg-slate-50 border-slate-200 text-slate-800'
                                      }`}
                                    >
                                      <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                                        Step {sIdx + 1}:
                                      </span>
                                      <span>{stepText}</span>
                                    </li>
                                  )
                                )}
                              </ol>
                            </div>
                          )}

                        {/* D. REAL-WORLD APPLICATIONS & CAUSE-EFFECT */}
                        {notesLayoutMode === 'structured' &&
                          structured.realWorldAndCauseEffect.length > 0 && (
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                                4. Real-World Applications &amp; Cause-Effect Summary
                              </h3>
                              <dl className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {structured.realWorldAndCauseEffect.map(
                                  (item, rIdx) => (
                                    <div
                                      key={rIdx}
                                      className={`rounded-lg border p-3.5 text-xs sm:text-sm ${
                                        darkMode
                                          ? 'bg-slate-900/70 border-slate-800'
                                          : 'bg-slate-50/80 border-slate-200'
                                      }`}
                                    >
                                      <dt className="font-bold text-slate-900 dark:text-white mb-1">
                                        {item.label}
                                      </dt>
                                      <dd className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                        {item.point}
                                      </dd>
                                    </div>
                                  )
                                )}
                              </dl>
                            </div>
                          )}

                        {/* E. KEY CONCEPT TAKEAWAYS */}
                        {topic.keyPoints.length > 0 && (
                          <div
                            className={`rounded-xl border p-4 ${
                              darkMode
                                ? 'bg-slate-800/50 border-slate-700'
                                : 'bg-emerald-50/40 border-emerald-200/80'
                            }`}
                          >
                            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-2">
                              5. Quick Revision Takeaways (Exam Must-Knows)
                            </h3>
                            <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                              {topic.keyPoints.map((kp, kIdx) => (
                                <li
                                  key={kIdx}
                                  className="flex items-start gap-2"
                                >
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                    ✓
                                  </span>
                                  <span>{kp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* F. STEP-BY-STEP WORKED EXAMPLES */}
                        {topic.examples && topic.examples.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              6. Solved Example &amp; Step-by-Step Application
                            </h3>
                            {topic.examples.map((ex) => (
                              <figure
                                key={ex.id}
                                className={`rounded-xl border p-4 sm:p-5 ${
                                  darkMode
                                    ? 'bg-slate-950/60 border-slate-800'
                                    : 'bg-slate-50 border-slate-200'
                                }`}
                              >
                                <figcaption className="text-xs font-semibold text-teal-700 dark:text-teal-400 mb-1">
                                  Solved Problem · Difficulty: {ex.difficulty}
                                </figcaption>
                                <p className="font-bold text-slate-900 dark:text-white mb-3">
                                  Problem: {ex.question}
                                </p>
                                <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 mb-3">
                                  {ex.steps.map((step, sIdx) => (
                                    <li
                                      key={sIdx}
                                      className="flex items-start gap-2"
                                    >
                                      <span className="font-mono-tabular font-semibold text-slate-500 shrink-0">
                                        Step {sIdx + 1}:
                                      </span>
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ol>
                                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                  Final Answer:{' '}
                                  <output>{ex.finalAnswer}</output>
                                </div>
                              </figure>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                </React.Fragment>
              );
            })}
            </div>

            {/* Important Definitions */}
            {activeChapter.definitions.length > 0 && (
              <section
                id="section-definitions"
                className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <h2 className="text-xl font-bold mb-4">
                  Important Definitions &amp; Key Terms
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeChapter.definitions.map((def, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 ${
                        darkMode
                          ? 'bg-slate-800/40 border-slate-800'
                          : 'bg-slate-50/80 border-slate-200'
                      }`}
                    >
                      <dt className="font-bold text-teal-800 dark:text-teal-300 mb-1">
                        {def.term}
                      </dt>
                      <dd className="text-sm text-slate-700 dark:text-slate-300">
                        {def.meaning}
                      </dd>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Important Facts & Core Concepts */}
            {activeChapter.importantFacts && activeChapter.importantFacts.length > 0 && (
              <section
                id="section-facts"
                className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  <h2 className="text-xl font-bold">
                    Important Facts, Principles &amp; Exam Highlights
                  </h2>
                </div>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {activeChapter.importantFacts.map((fact, fIdx) => (
                    <li key={fIdx}>{fact}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Formulas & Mathematical Rules */}
            {activeChapter.formulas.length > 0 && (
              <section
                id="section-formulas"
                className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <h2 className="text-xl font-bold mb-4">
                  Formulas, Identities, Units &amp; Derivations
                </h2>
                <div className="space-y-3">
                  {activeChapter.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 overflow-x-auto ${
                        darkMode
                          ? 'bg-slate-950 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        {f.name}
                      </div>
                      <div className="font-mono-tabular text-base sm:text-lg font-bold text-teal-700 dark:text-teal-300 py-1">
                        {f.expression}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Where / Application: {f.symbols}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Diagrams Explained in Words */}
            {activeChapter.diagramsExplained && activeChapter.diagramsExplained.length > 0 && (
              <section
                id="section-diagrams"
                className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-teal-600" />
                  <h2 className="text-xl font-bold">
                    Diagrams &amp; Visual Representations Explained in Words
                  </h2>
                </div>
                <div className="space-y-4">
                  {activeChapter.diagramsExplained.map((diag, dIdx) => (
                    <div
                      key={dIdx}
                      className={`rounded-xl border p-4 sm:p-5 ${
                        darkMode
                          ? 'bg-slate-800/40 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <h3 className="font-bold text-teal-800 dark:text-teal-300 mb-2">
                        {diag.title}
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
                        {diag.description}
                      </p>
                      {diag.keyLabels && diag.keyLabels.length > 0 && (
                        <>
                          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                            Key Labels &amp; Markings to Draw in Exams:
                          </div>
                          <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            {diag.keyLabels.map((lbl, lIdx) => (
                              <li key={lIdx}>{lbl}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Important Distinctions & Relationships */}
            {activeChapter.distinctions && activeChapter.distinctions.length > 0 && (
              <section
                id="section-distinctions"
                className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
              >
                <h2 className="text-xl font-bold mb-4">
                  Important Distinctions &amp; Concept Relationships
                </h2>
                <div className="space-y-4">
                  {activeChapter.distinctions.map((dist, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 ${
                        darkMode
                          ? 'bg-slate-950/60 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="font-bold text-teal-700 dark:text-teal-400 mb-2">
                        {dist.title}
                      </div>
                      <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                        {(dist.items || []).map((diff, dIdx) => (
                          <li key={dIdx}>{diff}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Reference Tables (Responsive horizontal scroll on narrow screens) */}
            {activeChapter.tables && activeChapter.tables.length > 0 && (
              <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid">
                {activeChapter.tables.map((tbl, tIdx) => (
                  <div key={tIdx} className="mb-6">
                    <h2 className="text-xl font-bold mb-3">{tbl.title}</h2>
                    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr
                            className={
                              darkMode
                                ? 'bg-slate-800 text-slate-200'
                                : 'bg-slate-100 text-slate-800'
                            }
                          >
                            {tbl.headers.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className="py-3 px-4 font-semibold border-b border-slate-200 dark:border-slate-700"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {tbl.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="py-2.5 px-4">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Common Mistakes to Avoid */}
            {activeChapter.commonMistakes.length > 0 && (
              <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid">
                <h2 className="text-xl font-bold mb-3 text-amber-700 dark:text-amber-400">
                  Common Misconceptions &amp; Mistakes to Avoid in Exams
                </h2>
                <ul className="list-disc list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {activeChapter.commonMistakes.map((cm, idx) => (
                    <li key={idx}>{cm}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Chapter Summary & Quick Revision Points */}
            <section
              id="section-revision"
              className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid"
            >
              <h2 className="text-xl font-bold mb-3">
                Chapter Summary &amp; Quick Revision Points
              </h2>
              <p className="text-slate-700 dark:text-slate-300 mb-4">
                {activeChapter.summary}
              </p>
              {activeChapter.quickRevision.length > 0 && (
                <div
                  className={`rounded-xl border p-4 ${
                    darkMode
                      ? 'bg-slate-800/40 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Last-Minute Revision Checklist
                  </h3>
                  <ul className="space-y-1.5 text-sm">
                    {activeChapter.quickRevision.map((qr, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-teal-600 font-bold">✓</span>
                        <span>{qr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Important Questions & Answers */}
            {activeChapter.practiceQuestions.length > 0 && (
              <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 print-break-inside-avoid">
                <h2 className="text-xl font-bold mb-4">
                  Important Questions &amp; Verified Solutions
                </h2>
                <div className="space-y-4">
                  {activeChapter.practiceQuestions.map((pq, i) => (
                    <div
                      key={pq.id}
                      className={`rounded-xl border p-4 ${
                        darkMode
                          ? 'bg-slate-950/50 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <p className="font-semibold mb-2">
                        Q{i + 1}. {pq.question}
                      </p>
                      <p className="text-sm font-bold text-teal-700 dark:text-teal-400 mb-1">
                        Answer: {pq.answer}
                      </p>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        <strong>Explanation:</strong>{' '}
                        <MarkdownMessage content={pq.explanation} darkMode={darkMode} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Bottom Chapter Navigation & Quiz Trigger */}
            <footer className="no-print mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {prevChapter && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChapterId(prevChapter.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                      darkMode
                        ? 'border-slate-700 hover:bg-slate-800'
                        : 'border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Prev: Ch {prevChapter.chapterNumber}
                  </button>
                )}
                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChapterId(nextChapter.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                      darkMode
                        ? 'border-slate-700 hover:bg-slate-800'
                        : 'border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Next: Ch {nextChapter.chapterNumber}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartChapterQuiz(
                    activeChapter.classNum,
                    activeChapter.subjectId,
                    activeChapter.id
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                Start Dynamic Chapter Quiz
              </button>
            </footer>
          </div>

          {shouldRenderAdPlacement({
            route: 'notes',
            placement: 'notes_end',
            placementIndex: 1,
            isPremium: Boolean(isPremium),
            activeChapter,
          }) && (
            <AdSlot
              placement="notes_end"
              darkMode={darkMode}
              onNavigateRoute={onNavigateRoute}
              cookieConsent={cookieConsent}
              isPremium={isPremium}
              hasSubstantialContent={true}
            />
          )}
        </article>
      )}

      {/* MODAL: ADD CUSTOM CHAPTER */}
      {showAddChapterModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-chapter-modal-title"
        >
          <div
            className={`w-full max-w-xl rounded-2xl border p-6 shadow-xl my-8 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <h2 id="add-chapter-modal-title" className="text-xl font-bold mb-1">
              Add Custom Chapter (Class {selectedClass} {activeSubject?.name})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Custom chapters are clearly labeled "Custom" (never official NCERT) and saved in your browser’s localStorage.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateCustomChapter} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Chapter No.
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={newChNumber}
                    onChange={(e) => setNewChNumber(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold mb-1">
                    Chapter Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newChTitle}
                    onChange={(e) => setNewChTitle(e.target.value)}
                    placeholder="e.g., Mensuration & Solid Shapes"
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Chapter Overview / Summary
                </label>
                <textarea
                  rows={2}
                  value={newChOverview}
                  onChange={(e) => setNewChOverview(e.target.value)}
                  placeholder="Brief introduction to what this chapter covers..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  First Topic Heading *
                </label>
                <input
                  type="text"
                  required
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  placeholder="e.g., 1.1 Surface Area of a Cuboid"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Topic Explanation Notes (one paragraph per line) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={newTopicContent}
                  onChange={(e) => setNewTopicContent(e.target.value)}
                  placeholder="Write detailed study notes here..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Key Revision Points (optional, one per line)
                </label>
                <textarea
                  rows={2}
                  value={newTopicKeyPoints}
                  onChange={(e) => setNewTopicKeyPoints(e.target.value)}
                  placeholder="Total Surface Area = 2(lb + bh + hl)"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddChapterModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
                >
                  Save Custom Chapter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TOPIC TO CURRENT CHAPTER */}
      {showAddTopicModal && activeChapter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-topic-modal-title"
        >
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-xl my-8 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <h2 id="add-topic-modal-title" className="text-xl font-bold mb-1">
              Add Topic to "{activeChapter.title}"
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Your added topic will be saved locally in this browser for revision.
            </p>

            {topicFormError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
                {topicFormError}
              </div>
            )}

            <form onSubmit={handleAddTopicToChapter} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Topic Heading *
                </label>
                <input
                  type="text"
                  required
                  value={addTopicTitle}
                  onChange={(e) => setAddTopicTitle(e.target.value)}
                  placeholder="e.g., Additional Practice & Classroom Notes"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Explanation Paragraphs (one per line) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={addTopicParagraphs}
                  onChange={(e) => setAddTopicParagraphs(e.target.value)}
                  placeholder="Enter detailed explanation..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Key Takeaways (optional, one per line)
                </label>
                <textarea
                  rows={2}
                  value={addTopicPoints}
                  onChange={(e) => setAddTopicPoints(e.target.value)}
                  placeholder="Key point 1..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddTopicModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
                >
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
