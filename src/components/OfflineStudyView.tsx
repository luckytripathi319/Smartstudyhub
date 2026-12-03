import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  HardDrive,
  Trash2,
  BookOpen,
  Layers,
  Download,
  CheckCircle2,
  Eye,
  ArrowLeft,
  Sparkles,
  CloudUpload,
} from 'lucide-react';
import {
  ClassNumber,
  ChapterData,
  FlashcardItem,
  OfflineMaterialType,
  OfflineSavedItem,
} from '../types/study';
import { formatStorageBytes } from '../utils/offlineStorage';
import { PWAInstallButton } from './PWAInstallBanner';

interface OfflineStudyViewProps {
  isOnline: boolean;
  offlineItems: OfflineSavedItem[];
  totalBytesUsed: number;
  pendingSyncCount: number;
  isSyncingOfflineQueue: boolean;
  onRemoveOfflineItem: (id: string) => Promise<void>;
  onClearAllOfflineItems: () => Promise<void>;
  onSyncPendingQueue: () => Promise<void>;
  selectedClass: ClassNumber;
  selectedSubjectName: string;
  currentChapters: ChapterData[];
  currentFlashcards: FlashcardItem[];
  onSaveChapterOffline: (chapter: ChapterData) => Promise<void>;
  onSaveFlashcardsOffline: (chapter: ChapterData, cards: FlashcardItem[]) => Promise<void>;
  onRecordOfflineStudyActivity: (item: OfflineSavedItem) => Promise<void>;
}

export const OfflineStudyView: React.FC<OfflineStudyViewProps> = ({
  isOnline,
  offlineItems,
  totalBytesUsed,
  pendingSyncCount,
  isSyncingOfflineQueue,
  onRemoveOfflineItem,
  onClearAllOfflineItems,
  onSyncPendingQueue,
  selectedClass,
  selectedSubjectName,
  currentChapters,
  currentFlashcards,
  onSaveChapterOffline,
  onSaveFlashcardsOffline,
  onRecordOfflineStudyActivity,
}) => {
  const [filterType, setFilterType] = useState<'all' | OfflineMaterialType>('all');
  const [activeReaderItem, setActiveReaderItem] = useState<OfflineSavedItem | null>(null);
  const [activeFlashcardIndex, setActiveFlashcardIndex] = useState<number>(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const filteredItems = offlineItems.filter((item) =>
    filterType === 'all' ? true : item.type === filterType
  );

  const isChapterSaved = (chId: string) =>
    offlineItems.some((i) => i.type === 'chapter_notes' && i.chapterId === chId);

  const isFlashcardDeckSaved = (chId: string) =>
    offlineItems.some((i) => i.type === 'flashcard_deck' && i.chapterId === chId);

  const handleOpenItem = async (item: OfflineSavedItem) => {
    setActiveReaderItem(item);
    setActiveFlashcardIndex(0);
    setIsFlashcardFlipped(false);
    await onRecordOfflineStudyActivity(item);
  };

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Storage Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                isOnline
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isOnline
                ? 'Connected — Ready to Download & Sync'
                : 'Offline Mode Active — Reading from Local IndexedDB'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
              <HardDrive className="w-3.5 h-3.5 text-indigo-500" />
              Storage Used: {formatStorageBytes(totalBytesUsed)} ({offlineItems.length} items)
            </span>
          </div>

          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Offline Study Library &amp; PWA Hub
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Save NCERT chapter notes, flashcard decks, and generated question papers directly to your device for uninterrupted study without internet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PWAInstallButton />
          {pendingSyncCount > 0 && (
            <button
              type="button"
              onClick={onSyncPendingQueue}
              disabled={!isOnline || isSyncingOfflineQueue}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {isSyncingOfflineQueue ? 'Syncing...' : `Sync Offline Progress (${pendingSyncCount})`}
            </button>
          )}
          {offlineItems.length > 0 && (
            <button
              type="button"
              onClick={onClearAllOfflineItems}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All Offline Data
            </button>
          )}
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* OFFLINE ITEM READER VIEW */}
      {activeReaderItem ? (
        <div
          data-testid="offline-reader-view"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Offline Reader • Class {activeReaderItem.classNum} {activeReaderItem.subjectName}
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {activeReaderItem.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveReaderItem(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Offline Library
            </button>
          </div>

          {/* Render Chapter Note */}
          {activeReaderItem.type === 'chapter_notes' && activeReaderItem.payload.chapter && (
            <div className="space-y-6">
              {(() => {
                const ch = activeReaderItem.payload.chapter!;
                return (
                  <>
                    <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/50">
                      <h3 className="text-xs font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-300 mb-1">
                        Chapter Summary
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {ch.summary || ch.overview}
                      </p>
                    </div>

                    {ch.formulas && ch.formulas.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ch.formulas.map((f, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/50 bg-teal-50/40 dark:bg-teal-950/20 text-xs space-y-1"
                          >
                            <div className="font-bold text-teal-900 dark:text-teal-300">
                              {f.name}
                            </div>
                            <code className="block font-mono font-bold text-sm text-slate-900 dark:text-white">
                              {f.expression}
                            </code>
                            <div className="text-slate-500">{f.symbols}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-4">
                      {ch.topics.map((topic) => (
                        <div
                          key={topic.id}
                          className="p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                        >
                          <h4 className="text-base font-bold text-slate-900 dark:text-white">
                            {topic.title}
                          </h4>
                          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {topic.explanation.map((para, pIdx) => (
                              <p key={pIdx}>{para}</p>
                            ))}
                          </div>
                          {topic.keyPoints.length > 0 && (
                            <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                              {topic.keyPoints.map((kp, idx) => (
                                <li key={idx}>{kp}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* Render Flashcard Deck */}
          {activeReaderItem.type === 'flashcard_deck' && (
            <div className="space-y-4 max-w-xl mx-auto py-4">
              {(() => {
                const cards = activeReaderItem.payload.flashcards || [];
                const currentCard = cards[activeFlashcardIndex];
                if (!currentCard) {
                  return <p className="text-xs text-slate-500">No flashcards in this deck.</p>;
                }
                return (
                  <div className="space-y-4">
                    <div
                      onClick={() => setIsFlashcardFlipped((prev) => !prev)}
                      className="p-8 rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30 min-h-48 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                        {isFlashcardFlipped
                          ? 'Answer / Explanation'
                          : `Question (${activeFlashcardIndex + 1}/${cards.length})`}
                      </span>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {isFlashcardFlipped ? currentCard.back : currentCard.front}
                      </p>
                      <span className="text-[11px] text-slate-400 mt-4">
                        Click card to flip
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        disabled={activeFlashcardIndex === 0}
                        onClick={() => {
                          setActiveFlashcardIndex((i) => Math.max(0, i - 1));
                          setIsFlashcardFlipped(false);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        Previous Card
                      </button>
                      <button
                        type="button"
                        disabled={activeFlashcardIndex >= cards.length - 1}
                        onClick={() => {
                          setActiveFlashcardIndex((i) => Math.min(cards.length - 1, i + 1));
                          setIsFlashcardFlipped(false);
                        }}
                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        Next Card
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Render Question Paper */}
          {activeReaderItem.type === 'question_paper' && activeReaderItem.payload.paper && (
            <div className="space-y-6">
              {(() => {
                const paper = activeReaderItem.payload.paper!;
                return (
                  <div className="space-y-6">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <span>Total Marks: {paper.totalMarks}</span>
                      <span>Duration: {paper.durationMinutes} Mins</span>
                      <span>Difficulty: {paper.difficulty}</span>
                    </div>
                    {paper.sections.map((sec) => (
                      <div key={sec.id} className="space-y-3">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-1.5">
                          {sec.title} ({sec.totalSectionMarks} Marks)
                        </h3>
                        {sec.questions.map((q) => (
                          <div
                            key={q.id}
                            className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800 text-xs space-y-1.5"
                          >
                            <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                              <span>
                                Q{q.questionNumber}. {q.prompt}
                              </span>
                              <span>[{q.marks}M]</span>
                            </div>
                            {paper.includeAnswerKey && (
                              <div className="text-emerald-700 dark:text-emerald-400 pt-1">
                                <span className="font-bold">Answer: </span>
                                {q.expectedAnswer}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Saved Offline Items */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Saved Offline Study Materials ({filteredItems.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'chapter_notes', label: 'Chapter Notes' },
                    { id: 'flashcard_deck', label: 'Flashcards' },
                    { id: 'question_paper', label: 'Question Papers' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterType(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterType === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                <WifiOff className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No Offline Materials Saved Yet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Use the quick-download panel on the right or click &ldquo;Save Offline&rdquo; in Notes, Flashcards, or Question Paper Creator to store content on this device.
                </p>
              </div>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                data-testid="offline-saved-items-list"
              >
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                          Available Offline • {item.type.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatStorageBytes(item.sizeBytes)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 pt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleOpenItem(item)}
                        data-testid={`open-offline-item-${item.type}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Open Offline Reader
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveOfflineItem(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        title="Remove from offline storage"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: One-Click Save Current Class Content + Offline vs Online Guide */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span>
                  Quick Save — Class {selectedClass} {selectedSubjectName}
                </span>
                <Download className="w-4 h-4 text-indigo-500" />
              </h3>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {currentChapters.map((ch) => {
                  const noteSaved = isChapterSaved(ch.id);
                  const deckSaved = isFlashcardDeckSaved(ch.id);
                  const chCards = currentFlashcards.filter((f) => f.chapterId === ch.id);
                  return (
                    <div
                      key={ch.id}
                      className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-2 text-xs"
                    >
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        Ch {ch.chapterNumber}: {ch.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await onSaveChapterOffline(ch);
                            showToast(`Saved Ch ${ch.chapterNumber} Notes for offline study.`);
                          }}
                          data-testid={`save-chapter-offline-${ch.chapterNumber}`}
                          className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                            noteSaved
                              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100'
                          }`}
                        >
                          <BookOpen className="w-3 h-3" />
                          {noteSaved ? 'Notes Saved' : 'Save Notes'}
                        </button>

                        {chCards.length > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              await onSaveFlashcardsOffline(ch, chCards);
                              showToast(`Saved ${chCards.length} Flashcards for offline review.`);
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                              deckSaved
                                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : 'bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-300 hover:bg-purple-100'
                            }`}
                          >
                            <Layers className="w-3 h-3" />
                            {deckSaved ? 'Deck Saved' : `Save ${chCards.length} Cards`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-indigo-400">
                Offline vs Online Capabilities
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Works Offline:</strong> Reading saved NCERT notes, formulas, flashcards, and generated question papers; queuing study progress for sync.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Requires Internet:</strong> Live Gemini AI Tutor chat, AI Answer Writing Evaluation, and AI custom note synthesis.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
