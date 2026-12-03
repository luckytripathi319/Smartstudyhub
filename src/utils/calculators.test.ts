import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePercentageOf,
  calculateWhatPercent,
  calculatePercentageChange,
  calculateMarksSummary,
  calculateTargetMarks,
  convertUnitValue,
  analyzeTextMetrics,
  evaluateQuizSubmission,
} from './calculators';
import {
  calculateChapterWordCount,
  auditChapterCompleteness,
  buildChapterQuestionBank,
  generateDynamicQuizSession,
} from './chapterCompleteness';
import { sanitizeForPdf } from './pdfExporter';
import { findDueStudyTasksForNotification } from './studyNotifications';
import { StudyTask } from '../types/study';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  createFreshDailyUsageState,
  evaluateDailyQuota,
  recordAiGenerationUsage,
  generateStructuredStudyMaterialFallback,
} from './aiStudyEngine';
import { INITIAL_CHAPTERS, SUBJECTS, CLASS_LIST } from '../data/curriculumData';
import { buildCompleteCurriculumCatalogue } from '../data/ncertSyllabusCatalogue';
import { INITIAL_QUIZ_QUESTIONS } from '../data/quizAndFlashcardData';
import { formatTopicIntoStructuredNotes } from './structuredNotesFormatter';
import {
  calculateSm2Review,
  isCardDueForReview,
  sortCardsBySm2Priority,
  getSm2IntervalPreviewLabel,
} from './spacedRepetition';
import { generateComprehensiveTutorResponseFallback } from './aiStudyEngine';

test('percentage calculator computes exact percentages and handles division by zero', () => {
  const res1 = calculatePercentageOf('25', '240');
  assert.equal(res1.ok, true);
  assert.equal(res1.data?.result, 60);

  const res2 = calculateWhatPercent('45', '60');
  assert.equal(res2.ok, true);
  assert.equal(res2.data?.percentage, 75);

  const divZero = calculateWhatPercent('10', '0');
  assert.equal(divZero.ok, false);

  const change = calculatePercentageChange('80', '100');
  assert.equal(change.ok, true);
  assert.equal(change.data?.changePercent, 25);
  assert.equal(change.data?.direction, 'Increase');
});

test('marks summary calculator validates inputs and computes accurate CBSE grade bands', () => {
  const summary = calculateMarksSummary([
    { subject: 'Mathematics', obtained: 95, maxMarks: 100 },
    { subject: 'Science', obtained: 85, maxMarks: 100 },
  ]);
  assert.equal(summary.ok, true);
  assert.equal(summary.data?.totalObtained, 180);
  assert.equal(summary.data?.totalMax, 200);
  assert.equal(summary.data?.overallPercentage, 90);
  assert.equal(summary.data?.gradeBand, 'A2 (Excellent)');

  const invalid = calculateMarksSummary([
    { subject: 'Mathematics', obtained: 110, maxMarks: 100 },
  ]);
  assert.equal(invalid.ok, false);
});

test('target marks calculator computes required marks and detects unreachable targets', () => {
  const achievable = calculateTargetMarks('150', '200', '100', '80');
  assert.equal(achievable.ok, true);
  assert.equal(achievable.data?.requiredMarks, 90);
  assert.equal(achievable.data?.achievable, true);

  const unreachable = calculateTargetMarks('100', '200', '100', '90');
  assert.equal(unreachable.ok, true);
  assert.equal(unreachable.data?.requiredMarks, 170);
  assert.equal(unreachable.data?.achievable, false);
});

test('unit converter converts length and temperature accurately', () => {
  const kmToM = convertUnitValue('2.5', 'Length', 'Kilometre', 'Metre');
  assert.equal(kmToM.ok, true);
  assert.equal(kmToM.data?.converted, 2500);

  const cToF = convertUnitValue('100', 'Temperature', 'Celsius', 'Fahrenheit');
  assert.equal(cToF.ok, true);
  assert.equal(cToF.data?.converted, 212);
});

test('word counter and quiz evaluator compute deterministic metrics', () => {
  const metrics = analyzeTextMetrics('Hello world! This is SmartStudy Hub.');
  assert.equal(metrics.words, 6);
  assert.equal(metrics.sentences, 2);

  const quiz = evaluateQuizSubmission(
    [
      { id: 'q1', correctIndex: 1 },
      { id: 'q2', correctIndex: 3 },
    ],
    { q1: 1, q2: 0 }
  );
  assert.equal(quiz.correctCount, 1);
  assert.equal(quiz.scorePercent, 50);
});

test('complete NCERT curriculum catalogue populates chapters for every class (6-12) and subject', () => {
  const fullCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
  assert.ok(fullCatalogue.length >= 250, `Expected >= 250 chapters, got ${fullCatalogue.length}`);

  for (const cls of CLASS_LIST) {
    const classSubjs = SUBJECTS.filter((s) => s.classes.includes(cls));
    for (const sub of classSubjs) {
      const chs = fullCatalogue.filter((c) => c.classNum === cls && c.subjectId === sub.id);
      assert.ok(
        chs.length >= 3,
        `Expected Class ${cls} ${sub.name} to have at least 3 chapters, found ${chs.length}`
      );
    }
  }
});

test('every flagship chapter has genuine non-boilerplate notes, verified outline status on unexpanded chapters, and 50+ non-repeating quiz questions', async () => {
  const { containsBoilerplateFiller, countGenuineChapterWords, isChapterEligibleForAds } =
    await import('./adsensePolicy');
  const fullCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
  const sampleChapter = fullCatalogue[0];
  const siblings = fullCatalogue.filter(
    (c) => c.classNum === sampleChapter.classNum && c.subjectId === sampleChapter.subjectId && c.id !== sampleChapter.id
  );

  const genuineWords = countGenuineChapterWords(sampleChapter);
  assert.ok(genuineWords >= 450, `Expected genuine study guide words (>= 450), got ${genuineWords}`);
  assert.equal(containsBoilerplateFiller(sampleChapter), false, 'Flagship chapter must contain zero template filler');
  assert.equal(isChapterEligibleForAds(sampleChapter), true, 'Flagship chapter should be eligible for study-article ads');
  assert.ok((sampleChapter.topicChecklist?.length ?? 0) >= 4, 'Expected topicChecklist with real syllabus items');

  // Verify no chapter in the entire catalogue has boilerplate mad-libs filler
  const dirtyChapters = fullCatalogue.filter((ch) => containsBoilerplateFiller(ch));
  assert.equal(dirtyChapters.length, 0, `Found boilerplate filler in chapters: ${dirtyChapters.map((c) => c.id).join(', ')}`);

  const bank = buildChapterQuestionBank(sampleChapter, INITIAL_QUIZ_QUESTIONS, siblings);
  assert.ok(bank.length >= 50, `Expected at least 50 MCQs for chapter, got ${bank.length}`);
  for (const q of bank) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.explanation.length > 10);
  }

  // Test non-repeating dynamic quiz session generation
  const session1 = generateDynamicQuizSession({
    candidatePool: bank,
    targetCount: 10,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: [],
  });
  assert.equal(session1.questions.length, 10);
  const recentIds = session1.questions.map((q) => q.id.replace(/::s\d+$/, ''));

  const session2 = generateDynamicQuizSession({
    candidatePool: bank,
    targetCount: 10,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: recentIds,
  });
  assert.equal(session2.questions.length, 10);
  const session2BaseIds = session2.questions.map((q) => q.id.replace(/::s\d+$/, ''));
  const overlap = session2BaseIds.filter((id) => recentIds.includes(id));
  assert.equal(overlap.length, 0, 'Expected second 10-question quiz to avoid repeating questions from first attempt');

  const audit = auditChapterCompleteness(sampleChapter, bank);
  assert.equal(audit.overallStatus, 'Fully reviewed');
  assert.equal(audit.quizStatus, 'Quiz bank ready');

  // Outline-only chapters must honestly report 'Notes partially complete' and block ad placement
  const outlineChapter = fullCatalogue.find((c) => !isChapterEligibleForAds(c));
  assert.ok(outlineChapter, 'Expected remaining blueprint syllabus chapters to be marked as outlines');
  const outlineAudit = auditChapterCompleteness(outlineChapter, bank);
  assert.equal(outlineAudit.overallStatus, 'Notes partially complete');
});

test('study planner Web Notifications due-task evaluator identifies due un-notified tasks accurately', () => {
  const tasks: StudyTask[] = [
    {
      id: 't1',
      title: 'Revise Physics Ch 1',
      description: 'Quick revision of units',
      subjectId: 'physics',
      classNum: 12 as const,
      dueDate: '2026-10-22',
      dueTime: '15:00',
      durationMinutes: 30,
      completed: false,
      priority: 'High' as const,
      reminderEnabled: true,
      createdAt: '2026-10-22T10:00:00Z',
    },
    {
      id: 't2',
      title: 'Future task',
      description: 'Future homework',
      subjectId: 'math',
      classNum: 10 as const,
      dueDate: '2026-10-22',
      dueTime: '18:00',
      durationMinutes: 45,
      completed: false,
      priority: 'Medium' as const,
      reminderEnabled: true,
      createdAt: '2026-10-22T10:00:00Z',
    },
  ];

  const due = findDueStudyTasksForNotification(tasks, '2026-10-22', '15:30', new Set());
  assert.equal(due.length, 1);
  assert.equal(due[0].id, 't1');

  const dueAfterNotified = findDueStudyTasksForNotification(tasks, '2026-10-22', '15:30', new Set(['t1']));
  assert.equal(dueAfterNotified.length, 0);
});

test('AI Study Mode daily quota evaluator and structured fallback work deterministically', () => {
  let state = createFreshDailyUsageState('guest', '2026-10-22');
  const q1 = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'notes');
  assert.equal(q1.allowed, true);
  assert.equal(q1.notesRemaining, DEFAULT_DAILY_USAGE_LIMITS.notesLimitPerDay);

  for (let i = 0; i < DEFAULT_DAILY_USAGE_LIMITS.notesLimitPerDay; i++) {
    state = recordAiGenerationUsage(state, 'notes');
  }

  const qExhausted = evaluateDailyQuota(state, DEFAULT_DAILY_USAGE_LIMITS, 'notes');
  assert.equal(qExhausted.allowed, false);
  assert.equal(qExhausted.notesRemaining, 0);

  const generated = generateStructuredStudyMaterialFallback({
    topic: "Ohm's Law and Electrical Resistance",
    chapterTitle: 'Electricity',
    subject: 'Science',
    classNum: 10,
    language: 'English',
    difficulty: 'Medium',
    depth: 'Deep Textbook',
    mode: 'notes_and_quiz',
    quizQuestionCount: 5,
    userId: 'guest',
  });
  assert.ok(generated.notes !== undefined);
  assert.ok(calculateChapterWordCount(generated.notes!) > 500);
  assert.equal(generated.quizQuestions?.length, 5);
});

test('PDF text sanitizer converts mathematical Unicode symbols cleanly for jsPDF', () => {
  const cleaned = sanitizeForPdf('Area = πr² × ½ ÷ Δx ≥ 0');
  assert.ok(cleaned.includes('pi'));
  assert.ok(cleaned.includes('^2'));
  assert.ok(cleaned.includes('1/2'));
  assert.ok(cleaned.includes('>='));
});

test('structuredNotesFormatter transforms dense paragraphs into clean bullet notes, formulas, definitions, and steps', () => {
  const fullCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
  const sampleChapter = fullCatalogue[0];
  const sampleTopic = sampleChapter.topics[0];

  const structured = formatTopicIntoStructuredNotes(sampleTopic, sampleChapter, 0);
  assert.ok(structured.cleanTopicTitle.length > 0, 'Expected non-empty cleanTopicTitle');
  assert.ok(structured.aboutTopicBullets.length >= 2, 'Expected point-wise bullet notes');
  assert.ok(structured.aboutTopicBullets[0].label.length > 0, 'Expected bold label for bullet point');
  assert.ok(structured.aboutTopicBullets[0].point.length > 0, 'Expected point text for bullet point');
  assert.ok(structured.relevantFormulas.length >= 1, 'Expected relevant topic formulas');
  assert.ok(structured.relevantDefinitions.length >= 1, 'Expected relevant topic definitions');
  assert.ok(structured.examTakeaways.length >= 1, 'Expected exam takeaways');
});

test('SM-2 spaced repetition schedules intervals based on user confidence and prioritizes due cards', () => {
  const now = new Date('2026-10-22T10:00:00.000Z');
  // 1st review with Good (3) -> 1 day interval
  const rev1 = calculateSm2Review(undefined, 'fc-1', 3, now);
  assert.equal(rev1.repetitions, 1);
  assert.equal(rev1.intervalDays, 1);
  assert.equal(rev1.status, 'learned');
  assert.equal(isCardDueForReview(rev1, now), false);

  // 2nd review with Easy (5) -> 7 days interval and boosted easeFactor
  const rev2 = calculateSm2Review(rev1, 'fc-1', 5, new Date('2026-10-23T10:00:00.000Z'));
  assert.equal(rev2.repetitions, 2);
  assert.equal(rev2.intervalDays, 7);
  assert.ok(rev2.easeFactor > rev1.easeFactor);

  // Forgot / Again (0) -> resets repetitions to 0 and intervalDays to 0 (due in 10 mins)
  const resetRev = calculateSm2Review(rev2, 'fc-1', 0, new Date('2026-10-30T10:00:00.000Z'));
  assert.equal(resetRev.repetitions, 0);
  assert.equal(resetRev.intervalDays, 0);
  assert.equal(resetRev.status, 'needs_revision');
  assert.equal(isCardDueForReview(resetRev, new Date('2026-10-30T10:00:00.000Z')), true);

  assert.equal(getSm2IntervalPreviewLabel(undefined, 'fc-1', 0), '10m');
  assert.equal(getSm2IntervalPreviewLabel(undefined, 'fc-1', 5), '4d');

  const cards = [
    { id: 'c-future', classNum: 10 as const, subjectId: 'science', chapterId: 'ch1', front: 'Q1', back: 'A1' },
    { id: 'c-due', classNum: 10 as const, subjectId: 'science', chapterId: 'ch1', front: 'Q2', back: 'A2' },
  ];
  const sorted = sortCardsBySm2Priority(cards, { 'c-future': rev1, 'c-due': resetRev }, now);
  assert.equal(sorted[0].id, 'c-due');
});

test('quiz questions contain zero CBSE or NCERT meta-words and Laws of Network is explained in full depth', () => {
  const fullCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
  const sampleChapter = fullCatalogue[0];
  const bank = buildChapterQuestionBank(sampleChapter, INITIAL_QUIZ_QUESTIONS, fullCatalogue.slice(1, 4));

  for (const q of bank) {
    assert.equal(/\b(cbse|ncert)\b/i.test(q.question), false, `Found CBSE/NCERT in question: ${q.question}`);
    for (const opt of q.options) {
      assert.equal(/\b(cbse|ncert)\b/i.test(opt), false, `Found CBSE/NCERT in option: ${opt}`);
    }
    assert.equal(/\b(cbse|ncert)\b/i.test(q.explanation), false, `Found CBSE/NCERT in explanation: ${q.explanation}`);
  }

  const networkPack = generateStructuredStudyMaterialFallback({
    topic: 'Laws of Network',
    chapterTitle: 'Network Theory',
    subject: 'Physics',
    classNum: 12,
    language: 'English',
    difficulty: 'Mixed',
    depth: 'Deep Textbook',
    mode: 'notes_and_quiz',
    quizQuestionCount: 6,
    userId: 'usr-test',
  });
  assert.ok(networkPack.notes?.overview.includes('Kirchhoff'));
  assert.ok(networkPack.notes?.overview.includes('Thevenin'));
  assert.ok(networkPack.notes?.overview.includes('Metcalfe'));

  const tutorReply = generateComprehensiveTutorResponseFallback({
    message: 'Laws of Network',
    tutorRole: 'general_ai',
    classNum: 10,
    subjectName: 'Science',
    userContext: {
      fullName: 'Aarav Sharma',
      email: 'aarav@smartstudy.edu',
      preferredClass: 10,
      preferredStream: 'Science (PCM / PCB)',
      targetExam: 'JEE Advanced',
      schoolName: 'DPS',
      bio: 'Loves Physics',
      learningGoals: 'Master Network Laws',
      completedChapters: ['Class 10 Electricity'],
      bookmarkedChapters: [],
      readTopicsCount: 5,
      recentQuizSummary: ['Electricity: 90%'],
      flashcardsMasteredCount: 4,
      flashcardsDueCount: 8,
      pendingStudyTasks: [],
    },
  });
  assert.ok(tutorReply.includes("Kirchhoff's Current Law"));
  assert.ok(tutorReply.includes("Thevenin's Theorem"));
  assert.ok(tutorReply.includes('Aarav Sharma'));

  const profileReply = generateComprehensiveTutorResponseFallback({
    message: 'What do you know about my profile and what have I studied?',
    tutorRole: 'general_ai',
    classNum: 10,
    subjectName: 'Science',
    userContext: {
      fullName: 'Aarav Sharma',
      email: 'aarav@smartstudy.edu',
      preferredClass: 10,
      preferredStream: 'Science (PCM / PCB)',
      targetExam: 'JEE Advanced',
      schoolName: 'DPS',
      bio: 'Loves Physics',
      learningGoals: 'Master Network Laws',
      completedChapters: ['Class 10 Electricity'],
      bookmarkedChapters: [],
      readTopicsCount: 5,
      recentQuizSummary: ['Electricity: 90%'],
      flashcardsMasteredCount: 4,
      flashcardsDueCount: 8,
      pendingStudyTasks: [],
    },
  });
  assert.ok(profileReply.includes('Aarav Sharma'));
  assert.ok(profileReply.includes('JEE Advanced'));
  assert.ok(profileReply.includes('Class 10 Electricity'));
});




