import {
  ChapterData,
  ClassNumber,
  CompletenessStatus,
  NotesCompletenessStatus,
  QuestionCategory,
  QuizCompletenessStatus,
  QuizQuestion,
} from '../types/study';
import {
  STANDARD_ASSERTION_REASON_OPTIONS,
  areQuestionsNearDuplicates,
  buildChapterAcademicQuestionBank,
  isAssertionReasonPrompt,
  validateAcademicQuestion,
  validateQuestionScope,
} from './questionQualityEngine';
import {
  containsBoilerplateFiller,
  countGenuineChapterWords,
  isChapterEligibleForAds,
} from './adsensePolicy';

export interface ChapterAuditReport {
  chapterId: string;
  wordCount: number;
  topicCount: number;
  definitionCount: number;
  formulaCount: number;
  workedExampleCount: number;
  practiceQuestionCount: number;
  quizQuestionCount: number;
  notesStatus: NotesCompletenessStatus;
  quizStatus: QuizCompletenessStatus;
  curriculumVerificationStatus:
    | 'Verified NCERT Syllabus'
    | 'Custom User Content'
    | 'Marked for Review';
  overallStatus: CompletenessStatus;
}

function countWordsInString(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function calculateChapterWordCount(chapter: ChapterData): number {
  let words = 0;
  words += countWordsInString(chapter.title);
  words += countWordsInString(chapter.overview);
  for (const obj of chapter.learningObjectives) {
    words += countWordsInString(obj);
  }
  if (chapter.topicChecklist) {
    for (const tc of chapter.topicChecklist) words += countWordsInString(tc);
  }
  for (const t of chapter.topics) {
    words += countWordsInString(t.title);
    for (const p of t.explanation) words += countWordsInString(p);
    for (const kp of t.keyPoints) words += countWordsInString(kp);
    if (t.examples) {
      for (const ex of t.examples) {
        words += countWordsInString(ex.question);
        for (const s of ex.steps) words += countWordsInString(s);
        words += countWordsInString(ex.finalAnswer);
      }
    }
  }
  for (const d of chapter.definitions) {
    words += countWordsInString(d.term) + countWordsInString(d.meaning);
  }
  if (chapter.importantFacts) {
    for (const f of chapter.importantFacts) words += countWordsInString(f);
  }
  for (const f of chapter.formulas) {
    words +=
      countWordsInString(f.name) +
      countWordsInString(f.expression) +
      countWordsInString(f.symbols) +
      countWordsInString(f.usageNote || '');
  }
  if (chapter.diagramsExplained) {
    for (const diag of chapter.diagramsExplained) {
      words += countWordsInString(diag.title) + countWordsInString(diag.description);
    }
  }
  if (chapter.distinctions) {
    for (const dist of chapter.distinctions) {
      words += countWordsInString(dist.title);
      for (const item of dist.items) words += countWordsInString(item);
    }
  }
  for (const cm of chapter.commonMistakes) {
    words += countWordsInString(cm);
  }
  if (chapter.tables) {
    for (const tbl of chapter.tables) {
      words += countWordsInString(tbl.title);
      for (const h of tbl.headers) words += countWordsInString(h);
      for (const r of tbl.rows) {
        for (const c of r) words += countWordsInString(c);
      }
    }
  }
  words += countWordsInString(chapter.summary);
  for (const qr of chapter.quickRevision) words += countWordsInString(qr);
  for (const pq of chapter.practiceQuestions) {
    words +=
      countWordsInString(pq.question) +
      countWordsInString(pq.answer) +
      countWordsInString(pq.explanation);
  }
  return words;
}

export function auditChapterCompleteness(
  chapter: ChapterData,
  chapterQuizQuestions: QuizQuestion[]
): ChapterAuditReport {
  const wordCount = calculateChapterWordCount(chapter);
  const genuineWords = countGenuineChapterWords(chapter);
  const hasBoilerplate = containsBoilerplateFiller(chapter);
  const adEligible = isChapterEligibleForAds(chapter);
  const topicCount = chapter.topics.length;
  const definitionCount = chapter.definitions.length;
  const formulaCount = chapter.formulas.length;
  const workedExampleCount = chapter.topics.reduce(
    (sum, t) => sum + (t.examples ? t.examples.length : 0),
    0
  );
  const practiceQuestionCount = chapter.practiceQuestions.length;
  const quizQuestionCount = chapterQuizQuestions.length;

  let notesStatus: NotesCompletenessStatus = 'Missing';
  if (topicCount === 0 || wordCount < 80) {
    notesStatus = 'Missing';
  } else if (
    !chapter.isCustom &&
    chapter.status === 'Notes partially complete'
  ) {
    notesStatus = 'Notes partially complete';
  } else if (
    !hasBoilerplate &&
    topicCount >= 3 &&
    genuineWords >= 450 &&
    definitionCount >= 2 &&
    practiceQuestionCount >= 1
  ) {
    notesStatus = 'Notes complete';
  } else {
    notesStatus = 'Notes partially complete';
  }

  const quizStatus: QuizCompletenessStatus =
    quizQuestionCount >= 10 ? 'Quiz bank ready' : 'Quiz bank incomplete';

  const curriculumVerificationStatus = chapter.isCustom
    ? 'Custom User Content'
    : chapter.status === 'Not Yet Added'
    ? 'Marked for Review'
    : 'Verified NCERT Syllabus';

  let overallStatus: CompletenessStatus = 'Chapter list verified';
  if (notesStatus === 'Missing') {
    overallStatus = chapter.title ? 'Chapter list verified' : 'Missing';
  } else if (notesStatus === 'Notes partially complete') {
    overallStatus = 'Notes partially complete';
  } else if (notesStatus === 'Notes complete' && quizStatus === 'Quiz bank incomplete') {
    overallStatus = 'Notes complete';
  } else if (
    notesStatus === 'Notes complete' &&
    quizStatus === 'Quiz bank ready' &&
    !hasBoilerplate &&
    (chapter.isCustom || adEligible) &&
    genuineWords >= 450 &&
    topicCount >= 3
  ) {
    overallStatus = 'Fully reviewed';
  } else {
    overallStatus = 'Quiz bank ready';
  }

  return {
    chapterId: chapter.id,
    wordCount,
    topicCount,
    definitionCount,
    formulaCount,
    workedExampleCount,
    practiceQuestionCount,
    quizQuestionCount,
    notesStatus,
    quizStatus,
    curriculumVerificationStatus,
    overallStatus,
  };
}

const chapterBankCache = new Map<string, { cacheKey: string; bank: QuizQuestion[] }>();

export function clearChapterQuestionBankCache() {
  chapterBankCache.clear();
}

/**
 * Builds a validated, non-repeating academic question bank (50+ questions per chapter)
 * with zero template or syllabus-filler phrases.
 * Caches results per chapter to eliminate duplicate computation.
 */
export function buildChapterQuestionBank(
  chapter: ChapterData,
  explicitQuestions: QuizQuestion[],
  siblingChapters: ChapterData[] = []
): QuizQuestion[] {
  const scopeKey = `${chapter.classNum}::${String(chapter.subjectId || '').toLowerCase()}::${chapter.id}`;
  const matchingExplicit = explicitQuestions.filter(
    (q) =>
      q.chapterId === chapter.id &&
      Number(q.classNum) === Number(chapter.classNum) &&
      String(q.subjectId || '').toLowerCase() === String(chapter.subjectId || '').toLowerCase()
  );
  const explicitSig = matchingExplicit.map((q) => q.id).join(',');
  const cacheKey = `${scopeKey}::${chapter.title}::t${chapter.topics.length}::d${chapter.definitions.length}::f${chapter.formulas.length}::e${matchingExplicit.length}:${explicitSig}`;

  const cached = chapterBankCache.get(scopeKey);
  if (cached && cached.cacheKey === cacheKey) {
    return cached.bank.filter(
      (q) =>
        validateQuestionScope(q, {
          classNum: chapter.classNum,
          subjectId: chapter.subjectId,
          chapterIds: [chapter.id],
          targetChapters: [chapter],
        }).valid
    );
  }

  const rawBank = (buildChapterAcademicQuestionBank as (ch: ChapterData, cur?: QuizQuestion[], sib?: ChapterData[]) => QuizQuestion[])(
    chapter,
    matchingExplicit,
    siblingChapters
  );
  const verifiedBank = rawBank.filter(
    (q) =>
      validateQuestionScope(q, {
        classNum: chapter.classNum,
        subjectId: chapter.subjectId,
        chapterIds: [chapter.id],
        targetChapters: [chapter],
      }).valid
  );
  chapterBankCache.set(scopeKey, { cacheKey, bank: verifiedBank });
  return verifiedBank;
}

/**
 * Shuffles the 4 options of a QuizQuestion using a random or deterministic seed
 * while recalculating `correctIndex` so the correct answer remains 100% accurate.
 * Preserves the standard (A)-(D) option order for Assertion-Reason questions.
 */
export function shuffleQuestionOptions(
  q: QuizQuestion,
  randomFn: () => number = Math.random
): QuizQuestion {
  if (isAssertionReasonPrompt(q.question)) {
    return {
      ...q,
      options: [...STANDARD_ASSERTION_REASON_OPTIONS] as [string, string, string, string],
    };
  }

  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));

  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    const temp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = temp;
  }

  const newCorrectIdx = indexed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    ...q,
    options: [
      indexed[0].text,
      indexed[1].text,
      indexed[2].text,
      indexed[3].text,
    ],
    correctIndex: newCorrectIdx >= 0 ? newCorrectIdx : 0,
  };
}

export interface DynamicQuizSessionOptions {
  candidatePool: QuizQuestion[];
  targetCount: number;
  difficultyFilter: 'Mixed' | 'Easy' | 'Medium' | 'Hard';
  categoryFilter: 'All' | QuestionCategory;
  recentQuestionIds: string[];
  classNum?: ClassNumber;
  subjectId?: string;
  chapterId?: string;
  chapter?: ChapterData;
  randomFn?: () => number;
}

export interface DynamicQuizSessionResult {
  questions: QuizQuestion[];
  freshUnseenCount: number;
  maxAvailableInPool: number;
  limitNotice?: string;
}

/**
 * Generates a fresh, validated, non-repeating set of quiz questions every time a student starts a quiz.
 * Enforces mandatory class, subject, and chapter scope isolation before and after shuffling, deduplication,
 * and supplemental fallback processing.
 */
export function generateDynamicQuizSession(
  opts: DynamicQuizSessionOptions
): DynamicQuizSessionResult {
  const {
    candidatePool,
    targetCount,
    difficultyFilter,
    categoryFilter,
    recentQuestionIds,
    classNum,
    subjectId,
    chapterId,
    chapter,
    randomFn = Math.random,
  } = opts;

  const effectiveClassNum = classNum ?? chapter?.classNum;
  const effectiveSubjectId = subjectId ?? chapter?.subjectId;
  const effectiveChapterId = chapterId ?? chapter?.id;

  const isQuestionInScope = (q: QuizQuestion): boolean => {
    if (!q || !validateAcademicQuestion(q).valid) return false;
    if (effectiveClassNum !== undefined && Number(q.classNum) !== Number(effectiveClassNum)) {
      return false;
    }
    if (
      effectiveSubjectId !== undefined &&
      String(q.subjectId || '').toLowerCase().trim() !==
        String(effectiveSubjectId).toLowerCase().trim()
    ) {
      return false;
    }
    if (effectiveChapterId !== undefined && q.chapterId !== effectiveChapterId) {
      return false;
    }

    const scopeCheck = validateQuestionScope(q, {
      classNum: (effectiveClassNum ?? q.classNum) as ClassNumber,
      subjectId: effectiveSubjectId ?? q.subjectId,
      chapterIds: effectiveChapterId ? [effectiveChapterId] : q.chapterId ? [q.chapterId] : undefined,
      targetChapters: chapter ? [chapter] : undefined,
    });
    return scopeCheck.valid;
  };

  // Validate all candidates first so no malformed, template, or out-of-scope question can enter a session
  const validCandidates = candidatePool.filter(isQuestionInScope);

  const matchesDifficulty = (q: QuizQuestion) => {
    if (difficultyFilter === 'Mixed') return true;
    if (difficultyFilter === 'Hard') {
      return q.difficulty === 'Hard' || q.difficulty === 'Challenging';
    }
    return q.difficulty === difficultyFilter;
  };

  const matchesCategory = (q: QuizQuestion) => {
    if (categoryFilter === 'All') return true;
    return (q.category || 'Concept') === categoryFilter;
  };

  const filteredPool = validCandidates.filter(
    (q) => matchesDifficulty(q) && matchesCategory(q)
  );

  // Supplemental pool ONLY draws from other difficulty/category items within the SAME verified chapter scope
  let supplementalPool: QuizQuestion[] = [];
  if (filteredPool.length < targetCount) {
    const filteredIds = new Set(filteredPool.map((q) => q.id));
    supplementalPool = validCandidates.filter(
      (q) => !filteredIds.has(q.id) && isQuestionInScope(q)
    );
  }

  const shuffleArray = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  const recentSet = new Set(
    recentQuestionIds.map((id) => id.replace(/::s\d+$/, ''))
  );

  const unseenPrimary = shuffleArray(
    filteredPool.filter((q) => !recentSet.has(q.id.replace(/::s\d+$/, '')))
  );
  const seenPrimary = shuffleArray(
    filteredPool.filter((q) => recentSet.has(q.id.replace(/::s\d+$/, '')))
  );
  const unseenSupplemental = shuffleArray(
    supplementalPool.filter((q) => !recentSet.has(q.id.replace(/::s\d+$/, '')))
  );
  const seenSupplemental = shuffleArray(
    supplementalPool.filter((q) => recentSet.has(q.id.replace(/::s\d+$/, '')))
  );

  const orderedCandidates = [
    ...unseenPrimary,
    ...unseenSupplemental,
    ...seenPrimary,
    ...seenSupplemental,
  ];

  const uniqueSessionQuestions: QuizQuestion[] = [];
  let freshUnseenCount = 0;

  for (const cand of orderedCandidates) {
    if (uniqueSessionQuestions.length >= targetCount) break;
    if (!isQuestionInScope(cand)) continue;
    const isNearDup = uniqueSessionQuestions.some((existing) =>
      areQuestionsNearDuplicates(existing.question, cand.question)
    );
    if (isNearDup) continue;

    const shuffledQuestion = shuffleQuestionOptions(cand, randomFn);
    // Re-validate scope after shuffling and option processing
    if (!isQuestionInScope(shuffledQuestion)) continue;

    const baseId = cand.id.replace(/::s\d+$/, '');
    if (!recentSet.has(baseId)) {
      freshUnseenCount++;
    }
    uniqueSessionQuestions.push(shuffledQuestion);
  }

  const maxAvailableInPool = orderedCandidates.length;
  let limitNotice: string | undefined;
  if (uniqueSessionQuestions.length < targetCount) {
    limitNotice = `Showing ${uniqueSessionQuestions.length} verified distinct questions available for this chapter and filter selection.`;
  }

  return {
    questions: uniqueSessionQuestions,
    freshUnseenCount,
    maxAvailableInPool,
    limitNotice,
  };
}
