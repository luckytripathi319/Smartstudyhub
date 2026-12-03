import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CHAPTERS } from '../data/curriculumData';
import { buildCompleteCurriculumCatalogue } from '../data/ncertSyllabusCatalogue';
import { INITIAL_QUIZ_QUESTIONS } from '../data/quizAndFlashcardData';
import {
  buildChapterQuestionBank,
  generateDynamicQuizSession,
} from './chapterCompleteness';
import {
  generateCurriculumQuestionPaper,
  validateQuestionPaper,
} from './questionPaperEngine';
import {
  STANDARD_ASSERTION_REASON_OPTIONS,
  areQuestionsNearDuplicates,
  filterAndDeduplicateQuizQuestions,
  hasBannedQuestionPhrases,
  isAssertionReasonPrompt,
  validateAcademicQuestion,
  validatePaperQuestionItem,
  validateQuestionScope,
} from './questionQualityEngine';
import {
  validateLiveQuizMcq,
  buildChapterGroundingContext,
} from './liveQuizValidator';
import type { ChapterData, QuizQuestion } from '../types/study';

const fullCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);

test('Regression: Rejects the exact bad template question reported by user and all filler phrases', () => {
  const badQuestion = {
    id: 'bad-q-1',
    classNum: 9 as const,
    subjectId: 'mathematics',
    chapterId: 'c9-mathematics-ch8',
    difficulty: 'Easy' as const,
    category: 'Concept' as const,
    question:
      'In Quadrilaterals & The Mid-Point Theorem, Converse of the Mid-Point Theorem is defined as: A core syllabus pillar of Class 9 Chapter 8 (Quadrilaterals & The Mid-Point Theorem) covering Converse of the Mid-Point Theorem.',
    options: [
      'Converse of the Mid-Point Theorem',
      'Quadrilaterals & The Mid-Point Theorem — Core Framework',
      'Analytical Progression of Quadrilaterals',
      'Not applicable in this topic',
    ] as [string, string, string, string],
    correctIndex: 0 as const,
    explanation: 'A core syllabus pillar of Class 9 Chapter 8.',
  };

  assert.equal(hasBannedQuestionPhrases(badQuestion.question), true);
  const validation = validateAcademicQuestion(badQuestion);
  assert.equal(validation.valid, false);
  assert.ok(validation.reasons.length >= 1);

  const filtered = filterAndDeduplicateQuizQuestions([badQuestion]);
  assert.equal(filtered.length, 0);
});

test('Regression: Class 9 Mathematics Chapter 8 (Quadrilaterals & The Mid-Point Theorem) generates real mathematical calculations, theorems, and proofs', () => {
  const ch8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  );
  assert.ok(ch8, 'Expected Class 9 Mathematics Chapter 8 (Quadrilaterals & The Mid-Point Theorem) in catalogue');

  const siblings = fullCatalogue.filter(
    (c) => c.classNum === 9 && c.subjectId === 'mathematics' && c.id !== ch8.id
  );
  const bank = buildChapterQuestionBank(ch8, INITIAL_QUIZ_QUESTIONS, siblings);

  assert.ok(bank.length >= 50, `Expected >= 50 questions in Class 9 Ch 8 bank, got ${bank.length}`);

  // Confirm real mathematical problems exist (Mid-Point Theorem calculation DE = 6 cm when BC = 12 cm, parallelogram angles, Converse of Mid-Point Theorem)
  const hasMidPointCalc = bank.some(
    (q) =>
      q.question.includes('midpoints of sides AB and AC') &&
      q.question.includes('BC = 12 cm') &&
      q.options[q.correctIndex] === '6 cm'
  );
  assert.equal(hasMidPointCalc, true, 'Expected Mid-Point Theorem calculation (BC = 12 cm => DE = 6 cm)');

  const hasParallelogramAngle = bank.some(
    (q) =>
      q.question.includes('parallelogram ABCD') &&
      q.question.includes('∠A = 70°') &&
      q.options[q.correctIndex] === '110°'
  );
  assert.equal(hasParallelogramAngle, true, 'Expected parallelogram angle calculation (∠A = 70° => ∠B = 110°)');

  const hasConverseMidPoint = bank.some(
    (q) =>
      q.question.includes('Converse of the Mid-Point Theorem') &&
      q.options[q.correctIndex].toLowerCase().includes('bisects the third side')
  );
  assert.equal(hasConverseMidPoint, true, 'Expected Converse of the Mid-Point Theorem conceptual question');

  // Verify every single question in the bank passes all 8 quality checks and has zero filler phrases
  for (const q of bank) {
    const check = validateAcademicQuestion(q);
    assert.equal(
      check.valid,
      true,
      `Question failed validation (${q.id}): ${check.reasons.join(', ')} | Prompt: ${q.question}`
    );
    assert.equal(/core syllabus pillar|analytical progression|master reference table|core framework/i.test(q.question), false);
    for (const opt of q.options) {
      assert.equal(/core syllabus pillar|analytical progression|master reference table|not applicable in this topic/i.test(opt), false);
    }
  }
});

test('Regression: 10-question and 20-question quizzes across multiple generations have zero duplicates and randomized correct answer positions', () => {
  const ch8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;
  const bank = buildChapterQuestionBank(ch8, INITIAL_QUIZ_QUESTIONS, []);

  // 1. 10-question quiz
  const quiz10 = generateDynamicQuizSession({
    candidatePool: bank,
    targetCount: 10,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: [],
  });
  assert.equal(quiz10.questions.length, 10);

  // Verify no duplicates or near-duplicates within the 10-question quiz
  for (let i = 0; i < quiz10.questions.length; i++) {
    for (let j = 0; j < i; j++) {
      assert.equal(
        areQuestionsNearDuplicates(
          quiz10.questions[i].question,
          quiz10.questions[j].question
        ),
        false,
        `Near-duplicate found in 10-question quiz: "${quiz10.questions[i].question}" vs "${quiz10.questions[j].question}"`
      );
    }
  }

  // 2. 20-question quiz avoiding the first 10 questions
  const recentIds = quiz10.questions.map((q) => q.id);
  const quiz20 = generateDynamicQuizSession({
    candidatePool: bank,
    targetCount: 20,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: recentIds,
  });
  assert.equal(quiz20.questions.length, 20);
  assert.equal(quiz20.freshUnseenCount, 20, 'Expected all 20 questions in second generation to be unseen');

  // Verify correct answer positions are distributed (not always index 0)
  const correctIndicesUsed = new Set(quiz20.questions.map((q) => q.correctIndex));
  assert.ok(
    correctIndicesUsed.size >= 2,
    'Expected correct answer index position to vary across options A, B, C, D'
  );
});

test('Regression: Assertion-Reason questions follow standard (A)-(D) format and cover multiple truth combinations', () => {
  const ch8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;
  const bank = buildChapterQuestionBank(ch8, INITIAL_QUIZ_QUESTIONS, []);
  const arQuestions = bank.filter((q) => isAssertionReasonPrompt(q.question));

  assert.ok(arQuestions.length >= 4, `Expected at least 4 Assertion-Reason questions, got ${arQuestions.length}`);

  const correctChoices = new Set<number>();
  for (const ar of arQuestions) {
    assert.ok(ar.question.includes('Assertion (A):'));
    assert.ok(ar.question.includes('Reason (R):'));
    assert.deepEqual(ar.options, STANDARD_ASSERTION_REASON_OPTIONS);
    assert.equal(validateAcademicQuestion(ar).valid, true);
    correctChoices.add(ar.correctIndex);
  }

  assert.ok(
    correctChoices.size >= 3,
    `Expected Assertion-Reason questions to test multiple truth combinations (A, B, C, D), found indices: ${Array.from(correctChoices).join(', ')}`
  );
});

test('Regression: Question Paper Creator generates valid, subject-accurate papers with calculations and proofs across configurable marks', () => {
  const ch8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;

  for (const totalMarks of [20, 40, 80]) {
    const paper = generateCurriculumQuestionPaper({
      uid: 'test-user',
      classNum: 9,
      subjectId: 'mathematics',
      subjectName: 'Mathematics',
      chapters: [ch8],
      totalMarks,
      durationMinutes: 90,
      difficulty: 'Mixed',
      selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'numerical', 'long_answer'],
      includeAnswerKey: true,
      includeExplanations: true,
      variationSeed: totalMarks,
    });

    assert.equal(paper.totalMarks, totalMarks);
    const validation = validateQuestionPaper(paper);
    assert.equal(
      validation.isValid,
      true,
      `Paper (${totalMarks}M) failed validation: ${validation.errors.join(' | ')}`
    );

    // Ensure no Physics velocity/acceleration questions leaked into the Mathematics paper
    for (const q of paper.questions) {
      assert.equal(
        /car starts from rest|m\/s²|velocity/i.test(q.prompt),
        false,
        `Cross-subject Physics question leaked into Mathematics paper: ${q.prompt}`
      );
      assert.equal(
        /core syllabus pillar|analytical progression|master reference table/i.test(q.prompt),
        false
      );
    }

    // Ensure long-answer section contains a genuine proof task
    const longAnswers = paper.questions.filter((q) => q.type === 'long_answer');
    assert.ok(longAnswers.length >= 1);
    assert.ok(
      longAnswers.some((la) => /prove/i.test(la.prompt)),
      'Expected at least one geometric proof question in Class 9 Quadrilaterals long-answer section'
    );
  }
});

test('Regression: Duplicate, near-duplicate, and missing-answer-key questions are accurately detected', () => {
  assert.equal(
    areQuestionsNearDuplicates(
      'If D and E are the midpoints of sides AB and AC of triangle ABC and BC = 12 cm, find the length of DE.',
      'In triangle ABC, if D and E are the midpoints of sides AB and AC and BC = 12 cm, what is the length of DE?'
    ),
    true,
    'Expected paraphrased identical mathematical question to be flagged as near-duplicate'
  );

  assert.equal(
    areQuestionsNearDuplicates(
      'If D and E are the midpoints of sides AB and AC of triangle ABC and BC = 12 cm, find the length of DE.',
      'If D and E are the midpoints of sides AB and AC of triangle ABC and BC = 24 cm, find the length of DE.'
    ),
    false,
    'Expected distinct numerical problem with different side length to not be flagged as duplicate'
  );

  const missingKeyItem = validatePaperQuestionItem({
    id: 'bad-pq-1',
    questionNumber: 1,
    sectionId: 'sec_a',
    sectionTitle: 'Section A',
    type: 'mcq',
    difficulty: 'Easy',
    marks: 1,
    chapterId: 'c9-math-ch8',
    chapterTitle: 'Quadrilaterals',
    topicTag: 'Mid-Point Theorem',
    prompt: 'State the Mid-Point Theorem.',
    options: ['Same option', 'Same option', 'Option C', 'Option D'],
    correctOptionIndex: 5 as any, // invalid index
    expectedAnswer: '',
    explanation: 'Short',
    markingSchemePoints: [],
    sourceLabel: 'Curriculum-Aligned Bank',
  });
  assert.equal(missingKeyItem.valid, false);
  assert.ok(missingKeyItem.reasons.length >= 3);
});

test('Regression: Zero banned meta-phrases across sampled chapters in every class (6 to 12)', () => {
  for (const cls of [6, 7, 8, 9, 10, 11, 12] as const) {
    const classChapters = fullCatalogue.filter((c) => c.classNum === cls).slice(0, 3);
    for (const ch of classChapters) {
      const bank = buildChapterQuestionBank(ch, INITIAL_QUIZ_QUESTIONS, []);
      assert.ok(bank.length >= 50, `Expected >= 50 questions for ${ch.id}, got ${bank.length}`);
      for (const q of bank) {
        assert.equal(
          hasBannedQuestionPhrases(q.question),
          false,
          `Banned phrase in ${ch.id} question: ${q.question}`
        );
        for (const opt of q.options) {
          assert.equal(
            hasBannedQuestionPhrases(opt),
            false,
            `Banned phrase in ${ch.id} option: ${opt}`
          );
        }
      }
    }
  }
});

// ============================================================================
// STRICT SUBJECT & CHAPTER SCOPE ISOLATION REGRESSION TESTS (CASES 1–10)
// ============================================================================

test('Scope Isolation 1: Selected Class 9 Science chapter generates questions strictly from that Science chapter only', () => {
  const sciCh1 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;
  assert.ok(sciCh1, 'Expected Class 9 Science Chapter 1');

  const siblings = fullCatalogue.filter(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.id !== sciCh1.id
  );
  const bank = buildChapterQuestionBank(sciCh1, INITIAL_QUIZ_QUESTIONS, siblings);
  assert.ok(bank.length >= 25, `Expected chapter bank for ${sciCh1.id} to have >= 25 questions, got ${bank.length}`);

  for (const q of bank) {
    assert.equal(q.classNum, 9);
    assert.equal(q.subjectId, 'science');
    assert.equal(q.chapterId, sciCh1.id);
    assert.equal(
      validateQuestionScope(q, {
        classNum: 9,
        subjectId: 'science',
        chapterIds: [sciCh1.id],
        targetChapters: [sciCh1],
      }).valid,
      true,
      `Question in ${sciCh1.id} bank failed scope check: ${q.question}`
    );
  }

  const session = generateDynamicQuizSession({
    candidatePool: bank,
    targetCount: 15,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: [],
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    chapter: sciCh1,
  });

  assert.equal(session.questions.length, 15);
  for (const q of session.questions) {
    assert.equal(q.classNum, 9);
    assert.equal(q.subjectId, 'science');
    assert.equal(q.chapterId, sciCh1.id);
  }
});

test('Scope Isolation 2: Selected Science chapter strictly rejects Mathematics questions (both metadata mismatch and disguised Math content)', () => {
  const sciCh1 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;

  const mathQuestionWrongMetadata: QuizQuestion = {
    id: 'math-leak-meta',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: 'c9-math-ch2',
    difficulty: 'Medium',
    category: 'Numerical',
    question: 'Find the zeroes of the quadratic polynomial p(x) = x² - 5x + 6.',
    options: ['2 and 3', '1 and 6', '-2 and -3', '0 and 5'],
    correctIndex: 0,
    explanation: 'Factoring x² - 5x + 6 = (x - 2)(x - 3) gives zeroes x = 2 and x = 3.',
  };

  const disguisedMathQuestion: QuizQuestion = {
    id: 'math-leak-disguised',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    difficulty: 'Medium',
    category: 'Numerical',
    question:
      'In triangle ABC, if D and E are the midpoints of sides AB and AC and BC = 16 cm, find the length of DE by the Mid-Point Theorem.',
    options: ['8 cm', '16 cm', '4 cm', '32 cm'],
    correctIndex: 0,
    explanation: 'By the Mid-Point Theorem, DE = 1/2 BC = 8 cm.',
  };

  const disguisedPercentageMathQuestion: QuizQuestion = {
    id: 'math-leak-percentage',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    difficulty: 'Easy',
    category: 'Numerical',
    question:
      'In a quantitative evaluation for Matter in Our Surroundings, if a measured quantity of 200 units increases by 15%, what is the final value?',
    options: ['230 units', '215 units', '170 units', '300 units'],
    correctIndex: 0,
    explanation: 'Final value = 200 × 1.15 = 230 units.',
  };

  const scope = {
    classNum: 9 as const,
    subjectId: 'science',
    chapterIds: [sciCh1.id],
    targetChapters: [sciCh1],
  };

  assert.equal(validateQuestionScope(mathQuestionWrongMetadata, scope).valid, false);
  assert.equal(validateQuestionScope(disguisedMathQuestion, scope).valid, false);
  assert.equal(validateQuestionScope(disguisedPercentageMathQuestion, scope).valid, false);

  const validSciBank = buildChapterQuestionBank(sciCh1, INITIAL_QUIZ_QUESTIONS, []);
  const contaminatedPool = [
    mathQuestionWrongMetadata,
    disguisedMathQuestion,
    disguisedPercentageMathQuestion,
    ...validSciBank.slice(0, 8),
  ];

  const session = generateDynamicQuizSession({
    candidatePool: contaminatedPool,
    targetCount: 10,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: [],
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    chapter: sciCh1,
  });

  for (const q of session.questions) {
    assert.notEqual(q.id, 'math-leak-meta');
    assert.notEqual(q.id, 'math-leak-disguised');
    assert.notEqual(q.id, 'math-leak-percentage');
    assert.equal(validateQuestionScope(q, scope).valid, true);
  }
});

test('Scope Isolation 3: Selected Science chapter strictly rejects questions from other Science chapters', () => {
  const sciMatter = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;
  const sciCell = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 2
  )!;
  const sciMotion = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 4
  )!;

  assert.ok(sciMatter && sciCell && sciMotion);

  const otherChapterQuestionByMeta: QuizQuestion = {
    id: 'sci-other-meta',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCell.id,
    difficulty: 'Easy',
    category: 'Concept',
    question: 'Which cell organelle is known as the powerhouse of the cell because it synthesizes ATP?',
    options: ['Mitochondria', 'Golgi apparatus', 'Ribosome', 'Lysosome'],
    correctIndex: 0,
    explanation: 'Mitochondria generate ATP through cellular respiration.',
  };

  const disguisedCellQuestionInMatter: QuizQuestion = {
    id: 'sci-other-disguised-cell',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciMatter.id,
    difficulty: 'Easy',
    category: 'Concept',
    question: 'Which cell organelle is known as the powerhouse of the cell because it synthesizes ATP?',
    options: ['Mitochondria', 'Golgi apparatus', 'Ribosome', 'Lysosome'],
    correctIndex: 0,
    explanation: 'Mitochondria generate ATP through cellular respiration.',
  };

  const disguisedMotionQuestionInMatter: QuizQuestion = {
    id: 'sci-other-disguised-motion',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciMatter.id,
    difficulty: 'Medium',
    category: 'Numerical',
    question:
      'A car starts with an initial velocity of 4 m/s and accelerates uniformly at 3 m/s² for 6 s. Calculate the final velocity of the car.',
    options: ['22 m/s', '18 m/s', '54 m/s', '12 m/s'],
    correctIndex: 0,
    explanation: 'Using v = u + at = 4 + 3 × 6 = 22 m/s.',
  };

  const matterScope = {
    classNum: 9 as const,
    subjectId: 'science',
    chapterIds: [sciMatter.id],
    targetChapters: [sciMatter],
  };

  assert.equal(validateQuestionScope(otherChapterQuestionByMeta, matterScope).valid, false);
  assert.equal(validateQuestionScope(disguisedCellQuestionInMatter, matterScope).valid, false);
  assert.equal(validateQuestionScope(disguisedMotionQuestionInMatter, matterScope).valid, false);

  const matterBank = buildChapterQuestionBank(sciMatter, INITIAL_QUIZ_QUESTIONS, [sciCell, sciMotion]);
  for (const q of matterBank) {
    assert.equal(q.chapterId, sciMatter.id);
    assert.equal(
      /mitochondria|golgi apparatus|car starts from rest|accelerates uniformly/i.test(q.question),
      false,
      `Cross-chapter Science question leaked into Matter in Our Surroundings bank: ${q.question}`
    );
  }
});

test('Scope Isolation 4: Selected Mathematics chapter strictly rejects Science questions', () => {
  const mathQuad = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;

  const sciQuestionWrongMeta: QuizQuestion = {
    id: 'sci-in-math-meta',
    classNum: 9,
    subjectId: 'science',
    chapterId: 'c9-sci-1',
    difficulty: 'Easy',
    category: 'Concept',
    question: 'What is the SI unit of latent heat of vaporization?',
    options: ['J/kg', 'J/K', 'W/m²', 'N/m'],
    correctIndex: 0,
    explanation: 'Latent heat is measured in joules per kilogram (J/kg).',
  };

  const disguisedSciQuestionInMath: QuizQuestion = {
    id: 'sci-in-math-disguised',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathQuad.id,
    difficulty: 'Medium',
    category: 'Concept',
    question: 'Which cell organelle contains digestive enzymes capable of breaking down worn-out cell parts?',
    options: ['Lysosome', 'Ribosome', 'Plastid', 'Vacuole'],
    correctIndex: 0,
    explanation: 'Lysosomes contain hydrolytic enzymes.',
  };

  const mathScope = {
    classNum: 9 as const,
    subjectId: 'mathematics',
    chapterIds: [mathQuad.id],
    targetChapters: [mathQuad],
  };

  assert.equal(validateQuestionScope(sciQuestionWrongMeta, mathScope).valid, false);
  assert.equal(validateQuestionScope(disguisedSciQuestionInMath, mathScope).valid, false);
});

test('Scope Isolation 5: Multi-chapter selection allows ONLY the explicitly selected chapters and rejects unselected chapters', () => {
  const sciCh1 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;
  const sciCh5 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 5
  )!;
  const sciUnselected = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 2
  )!;

  const unselectedQuestion: QuizQuestion = {
    id: 'unselected-ch-q',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciUnselected.id,
    difficulty: 'Medium',
    category: 'Concept',
    question: 'Why is the plasma membrane called a selectively permeable membrane?',
    options: [
      'It regulates the entry and exit of specific molecules in and out of the cell',
      'It allows all substances to diffuse freely without restriction',
      'It blocks water molecules while allowing proteins to pass',
      'It is composed exclusively of rigid cellulose fibers',
    ],
    correctIndex: 0,
    explanation: 'The plasma membrane selectively permits movement of ions and molecules.',
  };

  const paper = generateCurriculumQuestionPaper({
    uid: 'test-multi-ch',
    classNum: 9,
    subjectId: 'science',
    subjectName: 'Science',
    chapters: [sciCh1, sciCh5],
    quizPool: [unselectedQuestion],
    totalMarks: 40,
    durationMinutes: 90,
    difficulty: 'Mixed',
    selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'numerical', 'long_answer'],
    includeAnswerKey: true,
    includeExplanations: true,
    variationSeed: 12,
  });

  const allowedIds = new Set([sciCh1.id, sciCh5.id]);
  const validation = validateQuestionPaper(paper);
  assert.equal(validation.isValid, true, `Multi-chapter paper invalid: ${validation.errors.join(' | ')}`);

  for (const q of paper.questions) {
    assert.equal(
      allowedIds.has(q.chapterId),
      true,
      `Question from unselected chapter (${q.chapterId}) appeared in multi-chapter paper: ${q.prompt}`
    );
    assert.equal(
      /plasma membrane|mitochondria|powerhouse of the cell/i.test(q.prompt),
      false,
      `Unselected Cell Biology content appeared in Ch1+Ch5 Science paper: ${q.prompt}`
    );
  }
});

test('Scope Isolation 6: Full-subject paper covers multiple chapters of the selected subject but rejects other subjects', () => {
  const allClass9ScienceChapters = fullCatalogue.filter(
    (c) => c.classNum === 9 && c.subjectId === 'science'
  );
  const mathContaminant: QuizQuestion = {
    id: 'math-contaminant-full-sci',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: 'c9-math-ch8',
    difficulty: 'Medium',
    category: 'Numerical',
    question: 'In a parallelogram ABCD, if ∠A = 75°, find the measure of adjacent angle ∠B.',
    options: ['105°', '75°', '90°', '115°'],
    correctIndex: 0,
    explanation: 'Adjacent angles in a parallelogram are supplementary: 180° - 75° = 105°.',
  };

  const paper = generateCurriculumQuestionPaper({
    uid: 'test-full-subject',
    classNum: 9,
    subjectId: 'science',
    subjectName: 'Science',
    chapters: allClass9ScienceChapters,
    quizPool: [mathContaminant],
    totalMarks: 80,
    durationMinutes: 180,
    difficulty: 'Mixed',
    selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'numerical', 'long_answer'],
    includeAnswerKey: true,
    includeExplanations: true,
    variationSeed: 7,
  });

  const validation = validateQuestionPaper(paper);
  assert.equal(validation.isValid, true, `Full-subject Science paper invalid: ${validation.errors.join(' | ')}`);

  const sciChapterIds = new Set(allClass9ScienceChapters.map((c) => c.id));
  const usedChapters = new Set(paper.questions.map((q) => q.chapterId));
  assert.ok(usedChapters.size >= 2, 'Expected full-subject paper to draw from multiple chapters of Science');

  for (const q of paper.questions) {
    assert.equal(sciChapterIds.has(q.chapterId), true, `Non-Science chapterId ${q.chapterId} in Science paper`);
    assert.equal(
      /parallelogram ABCD|quadratic polynomial|midpoints of sides AB and AC/i.test(q.prompt),
      false,
      `Mathematics content leaked into full-subject Science paper: ${q.prompt}`
    );
  }
});

test('Scope Isolation 7: Custom chapter uses only its own custom content and rejects unrelated NCERT/pre-generated questions', () => {
  const customChapter: any = {
    id: 'custom-sci-semiconductors-9',
    classNum: 9,
    subjectId: 'science',
    chapterNumber: 99,
    title: 'Photovoltaic Solar Cells & Bandgap Physics',
    overview: 'Custom chapter covering semiconductor bandgap energy, p-n junction depletion zones, and photovoltaic conversion efficiency.',
    topics: [
      {
        id: 't-pv-1',
        title: 'Photovoltaic Effect in p-n Junctions',
        explanation: [
          'When photons with energy greater than the bandgap strike a semiconductor p-n junction, electron-hole pairs are generated and separated by the built-in electric field.',
        ],
        keyPoints: [
          'Photons must have energy hv >= Eg to excite electrons across the bandgap.',
          'The open-circuit voltage depends on the bandgap and recombination rate.',
        ],
        examples: [
          {
            id: 'ex-pv-1',
            difficulty: 'Medium',
            question: 'Calculate the electrical power output of a solar panel receiving 1000 W of sunlight at 22% photovoltaic efficiency.',
            steps: ['Power output = Incident power × Efficiency = 1000 W × 0.22 = 220 W.'],
            finalAnswer: '220 W',
          },
        ],
      },
    ],
    definitions: [
      {
        term: 'Bandgap Energy',
        meaning: 'The minimum energy required to excite an electron from the valence band to the conduction band in a semiconductor.',
      },
      {
        term: 'Photovoltaic Effect',
        meaning: 'The generation of voltage and electric current in a p-n junction semiconductor upon exposure to light photons.',
      },
      {
        term: 'Depletion Region',
        meaning: 'The charge-neutral zone near a p-n junction interface depleted of mobile charge carriers.',
      },
      {
        term: 'Fill Factor',
        meaning: 'The ratio of maximum obtainable solar cell power to the product of open-circuit voltage and short-circuit current.',
      },
    ],
    importantFacts: [
      'Silicon has an indirect bandgap of approximately 1.12 eV at room temperature.',
    ],
    formulas: [
      {
        name: 'Solar Cell Conversion Efficiency',
        expression: 'η = (P_max / P_incident) × 100%',
        symbols: 'P_max = maximum electrical power output, P_incident = incident solar irradiance power',
        usageNote: 'Used to evaluate photovoltaic module performance.',
      },
    ],
    summary: 'Photovoltaic cells convert solar photon energy directly into electricity via p-n junction semiconductors.',
    quickRevision: ['Review Bandgap Energy, Depletion Region, and Fill Factor.'],
    isCustom: true,
  };

  const unrelatedNcertQuestion: QuizQuestion = {
    id: 'ncert-disguised-in-custom',
    classNum: 9,
    subjectId: 'science',
    chapterId: customChapter.id,
    difficulty: 'Easy',
    category: 'Concept',
    question: 'Which plant tissue is responsible for transporting water and dissolved minerals upward from the roots?',
    options: ['Xylem', 'Phloem', 'Parenchyma', 'Collenchyma'],
    correctIndex: 0,
    explanation: 'Xylem conducts water and minerals from roots to stems and leaves.',
  };

  const customScope = {
    classNum: 9 as const,
    subjectId: 'science',
    chapterIds: [customChapter.id],
    targetChapters: [customChapter],
  };

  assert.equal(
    validateQuestionScope(unrelatedNcertQuestion, customScope).valid,
    false,
    'Expected unrelated NCERT plant tissue question to be rejected for custom Photovoltaic Solar Cells chapter'
  );

  const customBank = buildChapterQuestionBank(customChapter, [unrelatedNcertQuestion], []);
  assert.ok(customBank.length >= 10, `Expected custom chapter bank to generate valid questions from its own content, got ${customBank.length}`);
  for (const q of customBank) {
    assert.equal(q.chapterId, customChapter.id);
    assert.equal(validateQuestionScope(q, customScope).valid, true);
    assert.equal(/xylem|phloem|mitochondria|parallelogram/i.test(q.question), false);
  }
});

test('Scope Isolation 8: Insufficient valid questions returns only verified in-scope questions with a clear limitNotice and zero unrelated fallbacks', () => {
  const minimalCustomChapter: any = {
    id: 'custom-minimal-ch',
    classNum: 9,
    subjectId: 'science',
    chapterNumber: 100,
    title: 'Cryogenic Superfluid Helium Phenomena',
    overview: 'Minimal chapter with only two valid questions.',
    topics: [
      {
        id: 't-cryo-1',
        title: 'Lambda Point Transition in Liquid Helium',
        explanation: ['Liquid helium-4 transitions into a zero-viscosity superfluid phase below the lambda point temperature of 2.17 K.'],
        keyPoints: ['Superfluid helium exhibits zero viscosity and quantized vortices below 2.17 K.'],
      },
    ],
    definitions: [
      {
        term: 'Lambda Point',
        meaning: 'The critical temperature of 2.17 K below which liquid helium-4 becomes a superfluid with zero viscosity.',
      },
    ],
    importantFacts: [],
    formulas: [],
    summary: 'Superfluid helium-4 flows without viscosity below 2.17 K.',
    quickRevision: [],
    isCustom: true,
  };

  const validQ1: QuizQuestion = {
    id: 'cryo-q1',
    classNum: 9,
    subjectId: 'science',
    chapterId: minimalCustomChapter.id,
    difficulty: 'Easy',
    category: 'Concept',
    question: 'Below what critical lambda point temperature does liquid helium-4 transition into a superfluid phase?',
    options: ['2.17 K', '77 K', '273.15 K', '100 K'],
    correctIndex: 0,
    explanation: 'Liquid helium-4 becomes a superfluid below 2.17 K.',
  };

  const unrelatedMathFallback: QuizQuestion = {
    id: 'unrelated-math-fallback',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: 'c9-math-ch1',
    difficulty: 'Easy',
    category: 'Numerical',
    question: 'Find the decimal expansion of 7/8.',
    options: ['0.875', '0.785', '0.825', '0.675'],
    correctIndex: 0,
    explanation: '7 divided by 8 equals 0.875.',
  };

  const session = generateDynamicQuizSession({
    candidatePool: [validQ1, unrelatedMathFallback],
    targetCount: 25,
    difficultyFilter: 'Mixed',
    categoryFilter: 'All',
    recentQuestionIds: [],
    classNum: 9,
    subjectId: 'science',
    chapterId: minimalCustomChapter.id,
    chapter: minimalCustomChapter,
  });

  assert.ok(session.questions.length < 25, 'Expected fewer than 25 questions when chapter has minimal content');
  assert.ok(session.questions.length >= 1, 'Expected at least the verified chapter questions');
  assert.ok(
    session.limitNotice && session.limitNotice.includes('available'),
    `Expected clear limitNotice when fewer valid questions exist, got: ${session.limitNotice}`
  );
  for (const q of session.questions) {
    assert.equal(q.chapterId, minimalCustomChapter.id);
    assert.notEqual(q.id, 'unrelated-math-fallback');
  }
});

test('Scope Isolation 9: Cached chapter question banks are strictly keyed by class + subject + chapter and never leak across chapters', () => {
  const sciCh1 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;
  const sciCh2 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 2
  )!;
  const mathCh8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;

  const bankSci1First = buildChapterQuestionBank(sciCh1, INITIAL_QUIZ_QUESTIONS, []);
  const bankSci2 = buildChapterQuestionBank(sciCh2, INITIAL_QUIZ_QUESTIONS, []);
  const bankMath8 = buildChapterQuestionBank(mathCh8, INITIAL_QUIZ_QUESTIONS, []);
  const bankSci1Cached = buildChapterQuestionBank(sciCh1, INITIAL_QUIZ_QUESTIONS, []);

  assert.ok(bankSci1Cached.every((q) => q.chapterId === sciCh1.id && q.subjectId === 'science'));
  assert.ok(bankSci2.every((q) => q.chapterId === sciCh2.id && q.subjectId === 'science'));
  assert.ok(bankMath8.every((q) => q.chapterId === mathCh8.id && q.subjectId === 'mathematics'));

  const sci1Ids = new Set(bankSci1First.map((q) => q.id));
  for (const q of bankSci2) {
    assert.equal(sci1Ids.has(q.id), false, `Question ID ${q.id} leaked between Science Ch1 and Ch2`);
  }
  for (const q of bankMath8) {
    assert.equal(sci1Ids.has(q.id), false, `Question ID ${q.id} leaked between Science Ch1 and Math Ch8`);
  }
});

test('Scope Isolation 10: Both Paper Creator and Quiz Generator enforce single-chapter isolation for Science, Mathematics, and Social Science', () => {
  const sciMatter = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;
  const sstFrenchRev = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'social-science' &&
      c.chapterNumber === 4
  );

  // 10A: Single-chapter Science paper must only contain that Science chapter
  const sciPaper = generateCurriculumQuestionPaper({
    uid: 'test-sci-single-paper',
    classNum: 9,
    subjectId: 'science',
    subjectName: 'Science',
    chapters: [sciMatter],
    totalMarks: 40,
    durationMinutes: 90,
    difficulty: 'Mixed',
    selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'numerical', 'long_answer'],
    includeAnswerKey: true,
    includeExplanations: true,
    variationSeed: 3,
  });

  const sciValidation = validateQuestionPaper(sciPaper);
  assert.equal(
    sciValidation.isValid,
    true,
    `Single-chapter Science paper failed validation: ${sciValidation.errors.join(' | ')}`
  );
  for (const q of sciPaper.questions) {
    assert.equal(q.chapterId, sciMatter.id);
    assert.equal(
      /midpoints of sides AB and AC|parallelogram ABCD|mitochondria|xylem|french revolution/i.test(q.prompt),
      false,
      `Out-of-scope content in Matter in Our Surroundings paper: ${q.prompt}`
    );
  }

  // 10B: Single-chapter Social Science paper must not contain Science or Mathematics questions
  assert.ok(sstFrenchRev, 'Expected Class 9 Social Science Chapter 4');
  const sstPaper = generateCurriculumQuestionPaper({
    uid: 'test-sst-single-paper',
    classNum: 9,
    subjectId: 'social-science',
    subjectName: 'Social Science',
    chapters: [sstFrenchRev],
    totalMarks: 40,
    durationMinutes: 90,
    difficulty: 'Mixed',
    selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'long_answer'],
    includeAnswerKey: true,
    includeExplanations: true,
    variationSeed: 1,
  });

  const sstValidation = validateQuestionPaper(sstPaper);
  assert.equal(
    sstValidation.isValid,
    true,
    `Single-chapter Social Science paper failed validation: ${sstValidation.errors.join(' | ')}`
  );
  for (const q of sstPaper.questions) {
    assert.equal(q.chapterId, sstFrenchRev.id);
    assert.equal(
      /car starts from rest|mitochondria|latent heat|parallelogram ABCD|quadratic polynomial/i.test(q.prompt),
      false,
      `Science/Math content leaked into Social Science paper: ${q.prompt}`
    );
  }
});

// ============================================================================
// LIVE GEMINI QUIZ MCQ QUALITY, CONCISENESS & DEDUPLICATION TESTS
// ============================================================================

test('Live Quiz Validation: Rejects overly long paragraph-style stems, robotic templates, and answer leaks', () => {
  const sciCh1 = fullCatalogue.find(
    (c) => c.classNum === 9 && c.subjectId === 'science' && c.chapterNumber === 1
  )!;

  // 1. Overly long paragraph-style question (> 42 words / > 250 chars)
  const overlyLongQuestion: QuizQuestion = {
    id: 'long-q-1',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    difficulty: 'Medium',
    category: 'Concept',
    question:
      'When examining the thermodynamic behaviour of particles in different states of matter under varying atmospheric pressures and thermal gradients in a laboratory setting, how does the kinetic energy of liquid molecules compare with solid molecules when heated continuously up to the boiling point while maintaining constant external pressure throughout the entire phase transition process?',
    options: [
      'Kinetic energy increases with temperature',
      'Kinetic energy decreases to zero',
      'Particles stop moving completely',
      'Mass of particles doubles',
    ],
    correctIndex: 0,
    explanation: 'Average kinetic energy of particles is directly proportional to absolute temperature.',
  };

  const longCheck = validateLiveQuizMcq(overlyLongQuestion, {
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    chapter: sciCh1,
  });
  assert.equal(longCheck.valid, false);
  assert.ok(longCheck.reasons.some((r) => /too long/i.test(r)));

  // 2. Robotic template question
  const roboticQuestion: QuizQuestion = {
    id: 'robotic-q-1',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    difficulty: 'Medium',
    category: 'Application',
    question:
      'When analysing the subtopic "Evaporation" in Matter in Our Surroundings (Case 1.2), which statement accurately represents Latent Heat?',
    options: [
      'Heat absorbed during change of state without temperature change',
      'Temperature at which a liquid boils',
      'Mass per unit volume of a solid',
      'Force exerted per unit area',
    ],
    correctIndex: 0,
    explanation: 'Latent heat is absorbed without raising temperature during phase change.',
  };

  const roboticCheck = validateLiveQuizMcq(roboticQuestion, {
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    chapter: sciCh1,
  });
  assert.equal(roboticCheck.valid, false);
  assert.ok(roboticCheck.reasons.some((r) => /robotic/i.test(r)));

  // 3. Answer directly leaked in question stem
  const answerLeakQuestion: QuizQuestion = {
    id: 'leak-q-1',
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    difficulty: 'Easy',
    category: 'Concept',
    question:
      'Which process called Sublimation directly converts a solid into vapour without passing through the liquid state?',
    options: ['Sublimation', 'Condensation', 'Freezing', 'Decantation'],
    correctIndex: 0,
    explanation: 'Sublimation is the direct transition from solid to gas.',
  };

  const leakCheck = validateLiveQuizMcq(answerLeakQuestion, {
    classNum: 9,
    subjectId: 'science',
    chapterId: sciCh1.id,
    chapter: sciCh1,
  });
  assert.equal(leakCheck.valid, false);
  assert.ok(leakCheck.reasons.some((r) => /reveals the correct option/i.test(r)));
});

test('Live Quiz Validation: Enforces recent-question history exclusions and batch deduplication across attempts', () => {
  const mathCh8 = fullCatalogue.find(
    (c) =>
      c.classNum === 9 &&
      c.subjectId === 'mathematics' &&
      c.title.toLowerCase().includes('quadrilateral')
  )!;

  const validConciseMathQ1: QuizQuestion = {
    id: 'concise-math-1',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathCh8.id,
    difficulty: 'Easy',
    category: 'Numerical',
    question: 'In parallelogram ABCD, if ∠A = 65°, what is the measure of adjacent angle ∠B?',
    options: ['115°', '65°', '125°', '90°'],
    correctIndex: 0,
    explanation: 'Adjacent angles of a parallelogram sum to 180°, so ∠B = 180° − 65° = 115°.',
  };

  const check1 = validateLiveQuizMcq(validConciseMathQ1, {
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathCh8.id,
    chapter: mathCh8,
    recentQuestions: [],
    acceptedBatch: [],
  });
  assert.equal(check1.valid, true, `Expected valid concise Math MCQ, got reasons: ${check1.reasons.join(', ')}`);

  // Paraphrased repeat of a question in recentQuestions must be rejected
  const paraphrasedRepeat: QuizQuestion = {
    ...validConciseMathQ1,
    id: 'concise-math-repeat',
    question: 'If ∠A = 65° in a parallelogram ABCD, find the measure of its adjacent angle ∠B.',
  };

  const repeatCheck = validateLiveQuizMcq(paraphrasedRepeat, {
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathCh8.id,
    chapter: mathCh8,
    recentQuestions: [validConciseMathQ1.question],
    acceptedBatch: [],
  });
  assert.equal(repeatCheck.valid, false);
  assert.ok(repeatCheck.reasons.some((r) => /recently seen/i.test(r)));

  // Distinct calculation question with different numbers is accepted
  const distinctMathQ2: QuizQuestion = {
    id: 'concise-math-2',
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathCh8.id,
    difficulty: 'Medium',
    category: 'Numerical',
    question: 'The diagonals of a rhombus are 16 cm and 12 cm. Find the length of its side.',
    options: ['10 cm', '14 cm', '8 cm', '20 cm'],
    correctIndex: 0,
    explanation: 'Half-diagonals are 8 cm and 6 cm; side = √(8² + 6²) = 10 cm.',
  };

  const check2 = validateLiveQuizMcq(distinctMathQ2, {
    classNum: 9,
    subjectId: 'mathematics',
    chapterId: mathCh8.id,
    chapter: mathCh8,
    recentQuestions: [validConciseMathQ1.question],
    acceptedBatch: [validConciseMathQ1],
  });
  assert.equal(check2.valid, true);
});

test('Chapter Grounding Context: Extracts real NCERT syllabus topics, definitions, and formulas across subjects', () => {
  const mathCh = fullCatalogue.find((c) => c.classNum === 10 && c.subjectId === 'mathematics')!;
  const sciCh = fullCatalogue.find((c) => c.classNum === 10 && c.subjectId === 'science')!;
  const sstCh = fullCatalogue.find((c) => c.classNum === 10 && c.subjectId === 'social-science')!;

  for (const ch of [mathCh, sciCh, sstCh]) {
    assert.ok(ch);
    const ctx = buildChapterGroundingContext(ch);
    assert.ok(ctx.includes(ch.title), `Expected grounding context to include chapter title ${ch.title}`);
    assert.ok(ctx.includes('Core Syllabus Topics:'), 'Expected Core Syllabus Topics in grounding context');
  }
});


