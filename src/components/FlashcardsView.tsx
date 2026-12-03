import React, { useState, useMemo, useEffect } from 'react';
import {
  ChapterData,
  ClassNumber,
  FlashcardConfidenceLevel,
  FlashcardItem,
  FlashcardReviewStatus,
  FlashcardSm2State,
  SubjectInfo,
  DailyUsageState,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import {
  calculateSm2Review,
  formatNextReviewBadge,
  getSm2IntervalPreviewLabel,
  isCardDueForReview,
  sortCardsBySm2Priority,
} from '../utils/spacedRepetition';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Layers,
  Clock,
  Brain,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { QuotaIndicator } from './QuotaIndicator';

interface FlashcardsViewProps {
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  flashcards: FlashcardItem[];
  flashcardStatuses: Record<string, FlashcardReviewStatus>;
  onUpdateStatus: (cardId: string, status: FlashcardReviewStatus) => void;
  flashcardSm2States?: Record<string, FlashcardSm2State>;
  onUpdateSm2State?: (cardId: string, nextState: FlashcardSm2State) => void;
  onAddCustomFlashcard: (card: FlashcardItem) => void;
  onDeleteCustomFlashcard: (cardId: string) => void;
  bookmarkedChapterIds: string[];
  darkMode: boolean;
  onNavigateRoute?: (route: string) => void;
  onSaveDeckOffline?: (cards: FlashcardItem[], deckTitle: string, chapterId?: string) => void;
  usageState?: DailyUsageState;
  onUpdateUsage?: (next: DailyUsageState) => void;
  onConsumeQuota?: (feature: 'flashcards') => Promise<{ allowed: boolean; reason?: string }>;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  userId?: string;
  authToken?: string;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  subjects,
  chapters,
  flashcards,
  flashcardStatuses,
  onUpdateStatus,
  flashcardSm2States = {},
  onUpdateSm2State,
  onAddCustomFlashcard,
  onDeleteCustomFlashcard,
  bookmarkedChapterIds,
  darkMode,
  onNavigateRoute,
  onSaveDeckOffline,
  usageState,
  onUpdateUsage,
  onConsumeQuota,
  isPremium = false,
  onOpenPricing,
  onWatchAdReward,
  userId,
  authToken,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'due_sm2' | 'all' | 'needs_revision' | 'learned' | 'bookmarked'
  >('due_sm2');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [lastRatedMessage, setLastRatedMessage] = useState<string | null>(null);
  const [isGeneratingAiDeck, setIsGeneratingAiDeck] = useState<boolean>(false);
  const [quotaErrorBanner, setQuotaErrorBanner] = useState<string | null>(null);

  // Add custom flashcard modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [frontText, setFrontText] = useState('');
  const [backText, setBackText] = useState('');
  const [cardError, setCardError] = useState('');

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

  // Base cards for selected class, subject, and chapter
  const subjectChapterCards = useMemo(() => {
    return flashcards.filter((fc) => {
      if (fc.classNum !== selectedClass) return false;
      if (activeSubject && fc.subjectId !== activeSubject.id) return false;
      if (selectedChapterId !== 'ALL' && fc.chapterId !== selectedChapterId) {
        return false;
      }
      return true;
    });
  }, [flashcards, selectedClass, activeSubject, selectedChapterId]);

  // Compute SM-2 statistics across the current subject/chapter scope
  const sm2Stats = useMemo(() => {
    let dueCount = 0;
    let learnedCount = 0;
    let revisionCount = 0;
    let unseenCount = 0;

    for (const fc of subjectChapterCards) {
      const sm2 = flashcardSm2States[fc.id];
      const status = sm2?.status || flashcardStatuses[fc.id] || 'unseen';
      if (isCardDueForReview(sm2)) {
        dueCount += 1;
      }
      if (status === 'learned') learnedCount += 1;
      else if (status === 'needs_revision') revisionCount += 1;
      else unseenCount += 1;
    }

    return {
      total: subjectChapterCards.length,
      dueCount,
      learnedCount,
      revisionCount,
      unseenCount,
    };
  }, [subjectChapterCards, flashcardSm2States, flashcardStatuses]);

  // Filter and sort cards using SM-2 priority queue
  const filteredCards = useMemo(() => {
    const matching = subjectChapterCards.filter((fc) => {
      const sm2 = flashcardSm2States[fc.id];
      const status = sm2?.status || flashcardStatuses[fc.id] || 'unseen';

      if (statusFilter === 'due_sm2') {
        return isCardDueForReview(sm2);
      }
      if (statusFilter === 'bookmarked') {
        return bookmarkedChapterIds.includes(fc.chapterId);
      }
      if (statusFilter === 'needs_revision') {
        return status === 'needs_revision';
      }
      if (statusFilter === 'learned') {
        return status === 'learned';
      }
      return true;
    });

    // If 'due_sm2' filter is active and all cards are scheduled in the future, fall back to SM-2 sorted full deck
    const listToSort =
      statusFilter === 'due_sm2' && matching.length === 0
        ? subjectChapterCards
        : matching;

    return sortCardsBySm2Priority(listToSort, flashcardSm2States);
  }, [
    subjectChapterCards,
    statusFilter,
    flashcardSm2States,
    flashcardStatuses,
    bookmarkedChapterIds,
  ]);

  const currentCard = filteredCards[currentIdx] || filteredCards[0] || null;
  const currentCardSm2 = currentCard
    ? flashcardSm2States[currentCard.id]
    : undefined;
  const currentStatus: FlashcardReviewStatus = currentCard
    ? currentCardSm2?.status || flashcardStatuses[currentCard.id] || 'unseen'
    : 'unseen';

  const handleRateCardConfidence = (confidence: FlashcardConfidenceLevel) => {
    if (!currentCard) return;
    const nextSm2 = calculateSm2Review(
      currentCardSm2,
      currentCard.id,
      confidence,
      new Date()
    );
    onUpdateStatus(currentCard.id, nextSm2.status);
    if (onUpdateSm2State) {
      onUpdateSm2State(currentCard.id, nextSm2);
    }

    const labelMap: Record<FlashcardConfidenceLevel, string> = {
      0: 'Again (Review in 10 mins)',
      2: 'Hard (Scheduled in 1 day)',
      3: `Good (Scheduled in ${nextSm2.intervalDays} day${nextSm2.intervalDays === 1 ? '' : 's'})`,
      4: `Easy (Scheduled in ${nextSm2.intervalDays} days)`,
      5: `Perfect Mastery (Scheduled in ${nextSm2.intervalDays} days · EF ${nextSm2.easeFactor.toFixed(2)})`,
    };
    setLastRatedMessage(`SM-2 Scheduled: ${labelMap[confidence]}`);
    setIsFlipped(false);

    if (filteredCards.length > 1) {
      setCurrentIdx((i) => (i + 1) % filteredCards.length);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        if (filteredCards.length > 0) {
          setIsFlipped(false);
          setCurrentIdx((i) => (i + 1) % filteredCards.length);
        }
      } else if (e.key === 'ArrowLeft') {
        if (filteredCards.length > 0) {
          setIsFlipped(false);
          setCurrentIdx(
            (i) => (i - 1 + filteredCards.length) % filteredCards.length
          );
        }
      } else if (e.key === '1') {
        handleRateCardConfidence(0);
      } else if (e.key === '2') {
        handleRateCardConfidence(2);
      } else if (e.key === '3') {
        handleRateCardConfidence(3);
      } else if (e.key === '4') {
        handleRateCardConfidence(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const maxFlashcardLimit = isPremium ? 50 : 5;
  const flashcardsUsedToday = usageState?.flashcardsUsed || 0;

  const handleGenerateAiFlashcards = async () => {
    setQuotaErrorBanner(null);
    if (flashcardsUsedToday >= maxFlashcardLimit) {
      setQuotaErrorBanner(
        `Daily Flashcard Deck limit reached (${flashcardsUsedToday}/${maxFlashcardLimit} used today). Upgrade to SmartStudy Pro for up to 50 decks/day.`
      );
      return;
    }

    setIsGeneratingAiDeck(true);
    try {
      const chObj =
        availableChapters.find((c) => c.id === selectedChapterId) ||
        availableChapters[0];
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/gemini/flashcards', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          classNum: selectedClass,
          subjectId: activeSubject?.id || 'science',
          subjectName: activeSubject?.name || 'Science',
          chapterId: chObj?.id || `${activeSubject?.id || 'science'}-ch1`,
          chapterTitle: chObj ? chObj.title : activeSubject?.name || 'Science',
          count: 6,
          userId: userId || usageState?.userId || 'guest',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.usage && onUpdateUsage) {
          onUpdateUsage(data.usage);
        }
        setQuotaErrorBanner(
          data?.error || 'Could not generate AI flashcards right now. Please try again.'
        );
        return;
      }
      if (data?.usage && onUpdateUsage) {
        onUpdateUsage(data.usage);
      }
      if (Array.isArray(data?.flashcards) && data.flashcards.length > 0) {
        for (const card of data.flashcards) {
          onAddCustomFlashcard(card);
        }
        setCurrentIdx(0);
        setLastRatedMessage(
          `Generated ${data.flashcards.length} new AI Flashcards via ${data.modelUsed || 'Free Gemini 3.8 Flash'}!`
        );
      }
    } catch (err: any) {
      setQuotaErrorBanner(err?.message || 'Failed to generate AI flashcards.');
    } finally {
      setIsGeneratingAiDeck(false);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardError('');
    if (!frontText.trim() || !backText.trim()) {
      setCardError('Please enter both the Front prompt and Back answer.');
      return;
    }
    if (flashcardsUsedToday >= maxFlashcardLimit) {
      setCardError(
        `Daily Flashcards quota reached (${flashcardsUsedToday}/${maxFlashcardLimit} used today). Upgrade to SmartStudy Pro for up to 50 creations/day.`
      );
      return;
    }
    if (onConsumeQuota) {
      const outcome = await onConsumeQuota('flashcards');
      if (!outcome.allowed) {
        setCardError(
          outcome.reason ||
            `Daily Flashcards quota reached (${maxFlashcardLimit}/${maxFlashcardLimit}).`
        );
        return;
      }
    }
    const chId =
      selectedChapterId !== 'ALL'
        ? selectedChapterId
        : availableChapters[0]?.id || `custom-ch-${selectedClass}`;

    const newCard: FlashcardItem = {
      id: `custom-fc-${Date.now()}`,
      classNum: selectedClass,
      subjectId: activeSubject?.id || 'mathematics',
      chapterId: chId,
      front: frontText.trim(),
      back: backText.trim(),
      isCustom: true,
    };

    onAddCustomFlashcard(newCard);
    setFrontText('');
    setBackText('');
    setShowAddModal(false);
  };

  return (
    <div className="w-full space-y-6">
      <QuotaIndicator
        featureName="AI Flashcard Decks"
        used={flashcardsUsedToday}
        max={maxFlashcardLimit}
        isPremium={isPremium}
        onOpenPricing={onOpenPricing || (() => onNavigateRoute?.('pricing'))}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState?.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {quotaErrorBanner && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{quotaErrorBanner}</span>
          </div>
          {onOpenPricing && !isPremium && (
            <button
              type="button"
              onClick={onOpenPricing}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 shrink-0"
            >
              Upgrade Plan
            </button>
          )}
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
            <Brain className="w-3.5 h-3.5" />
            <span>SM-2 Spaced Repetition Algorithm Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Spaced Repetition Flashcards (SM-2)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Cards are dynamically scheduled based on your recall confidence (Again, Hard, Good, Easy). Press{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-xs font-mono-tabular">
              Space
            </kbd>{' '}
            to flip and keys{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-xs font-mono-tabular">
              1–4
            </kbd>{' '}
            to rate confidence.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isGeneratingAiDeck}
            onClick={handleGenerateAiFlashcards}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-teal-600 text-white hover:from-indigo-500 hover:to-teal-500 disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {isGeneratingAiDeck ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Generate 6 AI Flashcards (Free Gemini)
          </button>
          {onSaveDeckOffline && filteredCards.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const chObj = availableChapters.find((c) => c.id === selectedChapterId);
                const title = chObj
                  ? `Ch ${chObj.chapterNumber}: ${chObj.title} Flashcards`
                  : `Class ${selectedClass} ${activeSubject?.name || ''} Flashcards`;
                onSaveDeckOffline(
                  filteredCards,
                  title,
                  selectedChapterId !== 'ALL' ? selectedChapterId : undefined
                );
                setLastRatedMessage(`Saved ${filteredCards.length} flashcards to Offline Study Library.`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              Save Deck Offline ({filteredCards.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + Create Custom Flashcard
          </button>
        </div>
      </div>

      {/* SM-2 Queue Summary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          className={`p-4 rounded-2xl border shadow-xs transition-all ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>Due Now (SM-2)</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
            {sm2Stats.dueCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Prioritized for active recall
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border shadow-xs transition-all ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>Needs Revision</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
            {sm2Stats.revisionCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Short-interval review cards
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border shadow-xs transition-all ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Mastered</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
            {sm2Stats.learnedCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            High-confidence retention
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border shadow-xs transition-all ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Unseen Cards</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-1 text-slate-900 dark:text-white">
            {sm2Stats.unseenCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Out of {sm2Stats.total} cards in scope
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        className={`rounded-xl border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <label
            htmlFor="fc-class-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Class
          </label>
          <select
            id="fc-class-select"
            value={selectedClass}
            onChange={(e) => {
              onSelectClass(Number(e.target.value) as ClassNumber);
              setSelectedChapterId('ALL');
              setCurrentIdx(0);
              setIsFlipped(false);
            }}
            className={`w-full px-3 py-2 rounded-lg border text-sm ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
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
          <label
            htmlFor="fc-subject-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Subject
          </label>
          <select
            id="fc-subject-select"
            value={activeSubject?.id || ''}
            onChange={(e) => {
              onSelectSubjectId(e.target.value);
              setSelectedChapterId('ALL');
              setCurrentIdx(0);
              setIsFlipped(false);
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
            htmlFor="fc-chapter-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Chapter
          </label>
          <select
            id="fc-chapter-select"
            value={selectedChapterId}
            onChange={(e) => {
              setSelectedChapterId(e.target.value);
              setCurrentIdx(0);
              setIsFlipped(false);
            }}
            className={`w-full px-3 py-2 rounded-lg border text-sm ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          >
            <option value="ALL">All Chapters</option>
            {availableChapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Ch {ch.chapterNumber}: {ch.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="fc-status-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            SM-2 Deck Queue Mode
          </label>
          <select
            id="fc-status-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value as
                  | 'due_sm2'
                  | 'all'
                  | 'needs_revision'
                  | 'learned'
                  | 'bookmarked'
              );
              setCurrentIdx(0);
              setIsFlipped(false);
            }}
            className={`w-full px-3 py-2 rounded-lg border text-sm font-medium ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          >
            <option value="due_sm2">
              Due for Review Now (SM-2 Queue: {sm2Stats.dueCount})
            </option>
            <option value="all">
              All Cards Ordered by SM-2 Priority ({sm2Stats.total})
            </option>
            <option value="needs_revision">
              Needs Revision Only ({sm2Stats.revisionCount})
            </option>
            <option value="learned">
              Mastered / Scheduled Later ({sm2Stats.learnedCount})
            </option>
            <option value="bookmarked">Bookmarked Chapters Only</option>
          </select>
        </div>
      </div>

      {lastRatedMessage && (
        <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-2.5 text-xs font-semibold text-teal-800 dark:text-teal-300 flex items-center justify-between">
          <span>✓ {lastRatedMessage}</span>
          <button
            type="button"
            onClick={() => setLastRatedMessage(null)}
            className="underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Flashcard */}
      {!currentCard ? (
        <div
          className={`rounded-xl border p-12 text-center ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <Layers className="w-10 h-10 mx-auto text-slate-400 mb-3" />
          <h2 className="text-lg font-bold mb-1">
            No flashcards match this filter
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Try switching the SM-2 Deck Queue Mode to &ldquo;All Cards Ordered by SM-2 Priority&rdquo; or create a custom flashcard.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Card Progress Bar & SM-2 Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Queue Card{' '}
                <strong className="font-mono-tabular text-slate-900 dark:text-white">
                  {(currentIdx % filteredCards.length) + 1} of{' '}
                  {filteredCards.length}
                </strong>
              </span>
              <span>·</span>
              <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300 font-mono-tabular">
                {formatNextReviewBadge(currentCardSm2)}
              </span>
              {currentCardSm2 && (
                <span className="font-mono-tabular text-slate-400">
                  Reps: {currentCardSm2.repetitions} · Interval:{' '}
                  {currentCardSm2.intervalDays}d · EF:{' '}
                  {currentCardSm2.easeFactor.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span>
                Status:{' '}
                <strong
                  className={
                    currentStatus === 'learned'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : currentStatus === 'needs_revision'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500'
                  }
                >
                  {currentStatus === 'learned'
                    ? 'Mastered'
                    : currentStatus === 'needs_revision'
                    ? 'Needs Revision'
                    : 'Unseen'}
                </strong>
              </span>
              {currentCard.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomFlashcard(currentCard.id);
                    setCurrentIdx(0);
                  }}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Custom Card
                </button>
              )}
            </div>
          </div>

          {/* Interactive Flip Card */}
          <button
            type="button"
            onClick={() => setIsFlipped((f) => !f)}
            className={`w-full min-h-[260px] sm:min-h-[300px] rounded-3xl border-2 p-6 sm:p-10 text-left flex flex-col justify-between transition-all cursor-pointer shadow-sm hover:shadow-md ${
              isFlipped
                ? darkMode
                  ? 'bg-gradient-to-br from-indigo-950/60 to-teal-950/40 border-indigo-500/60'
                  : 'bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/50 border-indigo-600/80'
                : darkMode
                ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                : 'bg-white border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                {isFlipped
                  ? 'Answer / Formula / Explanation (Back)'
                  : 'Prompt / Question (Front)'}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400 font-semibold normal-case text-xs">
                <RotateCw className="w-3.5 h-3.5" />
                Click or press Space to flip
              </span>
            </div>

            <div className="my-6 text-lg sm:text-2xl font-bold leading-relaxed whitespace-pre-line text-slate-900 dark:text-white">
              {isFlipped ? currentCard.back : currentCard.front}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between w-full pt-3 border-t border-slate-200/50 dark:border-slate-800/60">
              <span>
                Class {currentCard.classNum} ·{' '}
                {chapters.find((c) => c.id === currentCard.chapterId)?.title ||
                  'Curriculum Concept'}
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {isFlipped ? 'Showing Answer' : 'Tap to reveal answer'}
              </span>
            </div>
          </button>

          {/* SM-2 Confidence Rating Bar */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rate Your Recall Confidence (SM-2 Spaced Repetition Scheduler)
              </span>
              <span className="text-xs text-slate-400">
                Higher confidence schedules longer review intervals
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => handleRateCardConfidence(0)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300'
                    : 'border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>1 · Again</span>
                  <span className="font-mono-tabular opacity-80">
                    {getSm2IntervalPreviewLabel(currentCardSm2, currentCard.id, 0)}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  Forgot · Reset interval
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRateCardConfidence(2)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300'
                    : 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>2 · Hard</span>
                  <span className="font-mono-tabular opacity-80">
                    {getSm2IntervalPreviewLabel(currentCardSm2, currentCard.id, 2)}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  Needs Revision tomorrow
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRateCardConfidence(3)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-300'
                    : 'border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>3 · Good</span>
                  <span className="font-mono-tabular opacity-80">
                    {getSm2IntervalPreviewLabel(currentCardSm2, currentCard.id, 3)}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  Standard SM-2 interval
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRateCardConfidence(5)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300'
                    : 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>4 · Easy</span>
                  <span className="font-mono-tabular opacity-80">
                    {getSm2IntervalPreviewLabel(currentCardSm2, currentCard.id, 5)}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  Instant recall · Boost EF
                </div>
              </button>
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsFlipped(false);
                  setCurrentIdx(
                    (i) => (i - 1 + filteredCards.length) % filteredCards.length
                  );
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Card
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFlipped(false);
                  setCurrentIdx((i) => (i + 1) % filteredCards.length);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
              >
                Skip to Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for Creating Custom Flashcard */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-fc-title"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-xl ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <h2 id="add-fc-title" className="text-xl font-bold mb-1">
              Create Custom Flashcard
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Saved to your Class {selectedClass} {activeSubject?.name} SM-2 deck.
            </p>
            {cardError && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600">
                {cardError}
              </div>
            )}
            <form onSubmit={handleAddCard} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Front (Term / Question / Formula Name) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={frontText}
                  onChange={(e) => setFrontText(e.target.value)}
                  placeholder="e.g., State Kirchhoff's Current Law (KCL)"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Back (Definition / Formula / Answer) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={backText}
                  onChange={(e) => setBackText(e.target.value)}
                  placeholder="e.g., The algebraic sum of currents entering a node equals the sum of currents leaving it (∑ I_in = ∑ I_out)."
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
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
