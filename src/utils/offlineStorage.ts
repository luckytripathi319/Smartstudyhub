import {
  ChapterData,
  ClassNumber,
  FlashcardItem,
  GeneratedQuestionPaper,
  OfflinePendingSyncAction,
  OfflineSavedItem,
} from '../types/study';

const DB_NAME = 'SmartStudyOfflineDB_v1';
const DB_VERSION = 1;
const STORE_MATERIALS = 'offline_materials';
const STORE_SYNC_QUEUE = 'pending_sync_queue';

export function formatStorageBytes(bytes: number): string {
  const safe = Math.max(0, Number(bytes) || 0);
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimatePayloadBytes(payload: unknown): number {
  try {
    const str = JSON.stringify(payload);
    return new TextEncoder().encode(str).length;
  } catch {
    return 1024;
  }
}

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openOfflineDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error('IndexedDB is not supported in this browser environment.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_MATERIALS)) {
        const store = db.createObjectStore(STORE_MATERIALS, { keyPath: 'id' });
        store.createIndex('by_uid', 'uid', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_SYNC_QUEUE)) {
        const syncStore = db.createObjectStore(STORE_SYNC_QUEUE, {
          keyPath: 'id',
        });
        syncStore.createIndex('by_uid', 'uid', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Failed to open Offline Study IndexedDB.'));
  });
}

export async function listOfflineMaterialsForUser(
  uid: string
): Promise<OfflineSavedItem[]> {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid) return [];

  try {
    const db = await openOfflineDatabase();
    return await new Promise<OfflineSavedItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_MATERIALS, 'readonly');
      const store = tx.objectStore(STORE_MATERIALS);
      const index = store.index('by_uid');
      const req = index.getAll(IDBKeyRange.only(cleanUid));
      req.onsuccess = () => {
        const items = Array.isArray(req.result)
          ? (req.result as OfflineSavedItem[])
          : [];
        items.sort(
          (a, b) =>
            (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0)
        );
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveOfflineMaterialForUser(
  item: OfflineSavedItem
): Promise<OfflineSavedItem> {
  const db = await openOfflineDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_MATERIALS, 'readwrite');
    const store = tx.objectStore(STORE_MATERIALS);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error || new Error('Failed to save item to IndexedDB.'));
  });
  return item;
}

export async function removeOfflineMaterialForUser(
  uid: string,
  itemId: string
): Promise<void> {
  const db = await openOfflineDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_MATERIALS, 'readwrite');
    const store = tx.objectStore(STORE_MATERIALS);
    const getReq = store.get(itemId);
    getReq.onsuccess = () => {
      const existing = getReq.result as OfflineSavedItem | undefined;
      if (existing && existing.uid === uid) {
        store.delete(itemId);
      }
      resolve();
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export function buildChapterOfflineItem(params: {
  uid: string;
  chapter: ChapterData;
  subjectName: string;
}): OfflineSavedItem {
  const nowIso = new Date().toISOString();
  const payload = { chapter: params.chapter };
  return {
    id: `off_notes_${params.uid}_${params.chapter.id}`,
    uid: params.uid,
    type: 'chapter_notes',
    title: `Ch ${params.chapter.chapterNumber}: ${params.chapter.title}`,
    subtitle: `Class ${params.chapter.classNum} ${params.subjectName} · ${params.chapter.topics.length} Topic Sections`,
    classNum: params.chapter.classNum,
    subjectId: params.chapter.subjectId,
    subjectName: params.subjectName,
    chapterId: params.chapter.id,
    savedAt: nowIso,
    updatedAt: nowIso,
    sizeBytes: estimatePayloadBytes(payload),
    payload,
  };
}

export function buildFlashcardsOfflineItem(params: {
  uid: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapterId?: string;
  deckTitle: string;
  flashcards: FlashcardItem[];
}): OfflineSavedItem {
  const nowIso = new Date().toISOString();
  const scopeKey = params.chapterId || `${params.classNum}_${params.subjectId}`;
  const payload = { flashcards: params.flashcards };
  return {
    id: `off_fc_${params.uid}_${scopeKey}`,
    uid: params.uid,
    type: 'flashcard_deck',
    title: params.deckTitle,
    subtitle: `Class ${params.classNum} ${params.subjectName} · ${params.flashcards.length} Flashcards`,
    classNum: params.classNum,
    subjectId: params.subjectId,
    subjectName: params.subjectName,
    chapterId: params.chapterId,
    savedAt: nowIso,
    updatedAt: nowIso,
    sizeBytes: estimatePayloadBytes(payload),
    payload,
  };
}

export function buildQuestionPaperOfflineItem(params: {
  uid: string;
  paper: GeneratedQuestionPaper;
}): OfflineSavedItem {
  const nowIso = new Date().toISOString();
  const payload = { paper: params.paper };
  return {
    id: `off_paper_${params.uid}_${params.paper.id}`,
    uid: params.uid,
    type: 'question_paper',
    title: params.paper.title,
    subtitle: `Class ${params.paper.classNum} ${params.paper.subjectName} · ${params.paper.totalMarks} Marks (${params.paper.questions.length} Qs)`,
    classNum: params.paper.classNum,
    subjectId: params.paper.subjectId,
    subjectName: params.paper.subjectName,
    savedAt: nowIso,
    updatedAt: nowIso,
    sizeBytes: estimatePayloadBytes(payload),
    payload,
  };
}

export async function enqueueOfflineSyncAction(
  action: Omit<OfflinePendingSyncAction, 'id' | 'createdAt'> & { id?: string }
): Promise<OfflinePendingSyncAction> {
  const fullAction: OfflinePendingSyncAction = {
    id: action.id || `sync_${action.uid}_${action.actionType}_${Date.now()}`,
    uid: action.uid,
    actionType: action.actionType,
    payload: action.payload,
    createdAt: new Date().toISOString(),
  };
  try {
    const db = await openOfflineDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SYNC_QUEUE, 'readwrite');
      const store = tx.objectStore(STORE_SYNC_QUEUE);
      const req = store.put(fullAction);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore if IndexedDB unavailable
  }
  return fullAction;
}

export async function listPendingOfflineSyncActions(
  uid: string
): Promise<OfflinePendingSyncAction[]> {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid) return [];
  try {
    const db = await openOfflineDatabase();
    return await new Promise<OfflinePendingSyncAction[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SYNC_QUEUE, 'readonly');
      const store = tx.objectStore(STORE_SYNC_QUEUE);
      const index = store.index('by_uid');
      const req = index.getAll(IDBKeyRange.only(cleanUid));
      req.onsuccess = () =>
        resolve(
          Array.isArray(req.result)
            ? (req.result as OfflinePendingSyncAction[])
            : []
        );
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function removePendingOfflineSyncAction(id: string): Promise<void> {
  try {
    const db = await openOfflineDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SYNC_QUEUE, 'readwrite');
      const store = tx.objectStore(STORE_SYNC_QUEUE);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore
  }
}
