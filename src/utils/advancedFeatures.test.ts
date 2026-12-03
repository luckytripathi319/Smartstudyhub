import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLevelFromTotalXp,
  createInitialRpgProfile,
  processRpgEvent,
} from './studyRpgEngine';
import {
  buildMarksAllocationBlueprint,
  generateCurriculumQuestionPaper,
  gradeQuestionPaperSubmission,
} from './questionPaperEngine';
import {
  normalizeAiEvaluationOutput,
  validateAnswerEvaluationInput,
} from './answerEvaluationEngine';
import { INITIAL_CHAPTERS } from '../data/curriculumData';

test('Study RPG: calculates levels and rank titles accurately', () => {
  const lv1 = calculateLevelFromTotalXp(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.currentLevelXp, 0);
  assert.equal(lv1.nextLevelXpRequired, 100);
  assert.equal(lv1.rankTitle, 'Novice Scholar');

  const lv2 = calculateLevelFromTotalXp(100);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.currentLevelXp, 0);
  assert.equal(lv2.nextLevelXpRequired, 150);

  const lv3 = calculateLevelFromTotalXp(260);
  assert.equal(lv3.level, 3);
  assert.equal(lv3.currentLevelXp, 10);
  assert.equal(lv3.rankTitle, 'Chapter Explorer');
});

test('Study RPG: awards XP, progresses daily missions, and prevents duplicate replay claims', () => {
  const uid = 'student_rpg_test_1';
  const now = new Date('2026-10-24T10:00:00.000Z');
  const initial = createInitialRpgProfile(uid, now);

  // 1. Complete a chapter -> 50 base XP + completes daily_chapter_or_topic mission (+35 XP bonus) = 85 XP
  const outcome1 = processRpgEvent(
    initial,
    uid,
    {
      eventType: 'chapter_completed',
      referenceId: 'c10-sci-ch1',
      metadata: { title: 'Chemical Reactions and Equations' },
    },
    now
  );
  assert.equal(outcome1.alreadyAwarded, false);
  assert.equal(outcome1.xpAwarded, 85);
  assert.equal(outcome1.missionBonusXp, 35);
  assert.equal(outcome1.profile.totalXp, 85);
  assert.equal(outcome1.profile.currentStreakDays, 1);
  assert.equal(outcome1.newlyUnlockedBadges.some((b) => b.id === 'badge_first_chapter'), true);

  // 2. Replay the exact same chapter completion -> must be rejected as alreadyAwarded with 0 XP
  const duplicateOutcome = processRpgEvent(
    outcome1.profile,
    uid,
    {
      eventType: 'chapter_completed',
      referenceId: 'c10-sci-ch1',
      metadata: { title: 'Chemical Reactions and Equations' },
    },
    now
  );
  assert.equal(duplicateOutcome.alreadyAwarded, true);
  assert.equal(duplicateOutcome.xpAwarded, 0);
  assert.equal(duplicateOutcome.profile.totalXp, 85);

  // 3. Complete a quiz the next day -> streak increments to 2
  const nextDay = new Date('2026-10-25T10:00:00.000Z');
  const outcome2 = processRpgEvent(
    duplicateOutcome.profile,
    uid,
    {
      eventType: 'quiz_completed',
      referenceId: 'quiz_att_101',
      metadata: { title: 'Chemical Reactions Quiz', scorePercent: 90, totalQuestions: 5 },
    },
    nextDay
  );
  assert.equal(outcome2.alreadyAwarded, false);
  assert.equal(outcome2.profile.currentStreakDays, 2);
  assert.equal(outcome2.profile.level, 2);
});

test('Question Paper Creator: allocates exact total marks and grades objective answers accurately', () => {
  for (const marks of [20, 40, 60, 80, 35]) {
    const slots = buildMarksAllocationBlueprint(
      marks,
      ['mcq', 'true_false', 'fill_blank', 'short_answer', 'numerical', 'long_answer'],
      'Mixed'
    );
    const sum = slots.reduce((acc, s) => acc + s.marks, 0);
    assert.equal(sum, marks, `Blueprint sum for ${marks} marks must equal ${marks}`);
  }

  const sampleChapters = INITIAL_CHAPTERS.slice(0, 2);
  const paper = generateCurriculumQuestionPaper({
    uid: 'student_paper_test',
    classNum: sampleChapters[0].classNum,
    subjectId: sampleChapters[0].subjectId,
    subjectName: 'Mathematics',
    chapters: sampleChapters,
    totalMarks: 20,
    durationMinutes: 45,
    difficulty: 'Mixed',
    selectedTypes: ['mcq', 'true_false', 'fill_blank', 'short_answer'],
    includeAnswerKey: true,
    includeExplanations: true,
  });

  assert.equal(paper.totalMarks, 20);
  const questionMarksSum = paper.questions.reduce((acc, q) => acc + q.marks, 0);
  assert.equal(questionMarksSum, 20);

  // Verify no duplicate question prompts
  const prompts = paper.questions.map((q) => q.prompt.toLowerCase());
  assert.equal(new Set(prompts).size, prompts.length);

  // Grade a submission where all objective questions are answered correctly
  const answersMap: Record<string, any> = {};
  for (const q of paper.questions) {
    if (q.type === 'mcq' || q.type === 'true_false') {
      answersMap[q.id] = {
        questionId: q.id,
        selectedOptionIndex: q.correctOptionIndex,
      };
    } else if (q.type === 'fill_blank') {
      answersMap[q.id] = {
        questionId: q.id,
        textAnswer: q.expectedAnswer,
      };
    } else {
      answersMap[q.id] = {
        questionId: q.id,
        textAnswer: q.expectedAnswer,
      };
    }
  }

  const attempt = gradeQuestionPaperSubmission({
    paper,
    uid: 'student_paper_test',
    startedAt: new Date(Date.now() - 600_000).toISOString(),
    timeTakenSeconds: 600,
    answers: answersMap,
  });

  assert.equal(attempt.objectiveMarksScored, attempt.objectiveMarksPossible);
  assert.ok(attempt.totalScoreObtained > 0);
});

test('AI Answer Writing Evaluator: validates inputs and normalizes AI evaluation safely', () => {
  const badQ = validateAnswerEvaluationInput({
    questionText: 'Hi',
    studentAnswerText: 'My answer',
    maxMarks: 5,
  });
  assert.equal(badQ.valid, false);

  const emptyAns = validateAnswerEvaluationInput({
    questionText: 'State Newtons Second Law of Motion and derive F = ma.',
    studentAnswerText: '   ',
    maxMarks: 5,
  });
  assert.equal(emptyAns.valid, false);

  const validInput = {
    uid: 'student_eval_1',
    classNum: 9 as const,
    subjectId: 'science',
    subjectName: 'Science',
    questionText: 'State Newtons Second Law of Motion and derive F = ma.',
    studentAnswerText:
      'Rate of change of momentum is directly proportional to applied unbalanced force. F = m(v-u)/t = ma.',
    maxMarks: 5,
  };
  const okCheck = validateAnswerEvaluationInput(validInput);
  assert.equal(okCheck.valid, true);
  assert.equal(okCheck.normalizedMaxMarks, 5);

  const normalized = normalizeAiEvaluationOutput({
    rawJson: {
      estimatedScore: 4.5,
      keyPointsCovered: ['Stated rate of change of momentum', 'Derived F = ma'],
      missingPoints: ['Did not explicitly define SI unit Newton (1 N)'],
      mistakesIdentified: [],
      improvementSuggestions: ['Define all symbols u, v, m, t clearly'],
      sampleModelAnswer: 'Full derivation of F = ma with SI unit definition.',
      conciseRevisionTip: 'Always define the SI unit when deriving a physical law.',
    },
    input: validInput,
    maxMarks: 5,
    evaluatorModel: 'gemini-3.8-flash',
  });

  assert.equal(normalized.estimatedScore, 4.5);
  assert.equal(normalized.isEstimateWithoutRubric, true);
  assert.ok(normalized.scoreLabel.includes('Not an official teacher-assigned'));
});
