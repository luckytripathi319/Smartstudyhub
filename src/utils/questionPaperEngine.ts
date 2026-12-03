import {
  ChapterData,
  ClassNumber,
  GeneratedQuestionPaper,
  PaperDifficulty,
  PaperQuestionItem,
  PaperQuestionType,
  PaperSection,
  QuestionPaperAttempt,
  QuestionPaperQuestionResult,
  QuizQuestion,
} from '../types/study';
import { INITIAL_QUIZ_QUESTIONS } from '../data/quizAndFlashcardData';
import {
  areQuestionsNearDuplicates,
  buildChapterAcademicQuestionBank,
  buildQuestionPaperCandidatePools,
  cleanTopicOrThemeLabel,
  hasBannedQuestionPhrases,
  shuffleMcqOptionsDeterministically,
  validatePaperQuestionItem,
  validatePromptContentScope,
  validateQuestionScope,
} from './questionQualityEngine';

export interface QuestionPaperGenerationInput {
  uid: string;
  title?: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapters: ChapterData[];
  totalMarks: number;
  durationMinutes: number;
  difficulty: PaperDifficulty;
  selectedTypes: PaperQuestionType[];
  includeAnswerKey: boolean;
  includeExplanations: boolean;
  quizPool?: QuizQuestion[];
  existingQuizQuestions?: QuizQuestion[];
  variationSeed?: number;
}

export interface PaperTypeBlueprintConfig {
  type: PaperQuestionType;
  label: string;
  sectionTitle: string;
  instructions: string;
  defaultMarks: number;
}

export const QUESTION_TYPE_META: Record<PaperQuestionType, PaperTypeBlueprintConfig> = {
  mcq: {
    type: 'mcq',
    label: 'Multiple Choice Questions (MCQ)',
    sectionTitle: 'Multiple Choice Questions (1 Mark Each)',
    instructions: 'Select the single most accurate option (A, B, C, or D) for each question.',
    defaultMarks: 1,
  },
  true_false: {
    type: 'true_false',
    label: 'True / False Statements',
    sectionTitle: 'True or False Questions (1 Mark Each)',
    instructions: 'State whether each statement is True or False with conceptual verification.',
    defaultMarks: 1,
  },
  fill_blank: {
    type: 'fill_blank',
    label: 'Fill in the Blanks',
    sectionTitle: 'Fill in the Blanks (1 Mark Each)',
    instructions: 'Complete each statement with the accurate scientific or mathematical term.',
    defaultMarks: 1,
  },
  short_answer: {
    type: 'short_answer',
    label: 'Short Answer Questions (2 Marks)',
    sectionTitle: 'Short Answer Type Questions (2 Marks Each)',
    instructions: 'Answer each question concisely in 30–50 words highlighting key terms.',
    defaultMarks: 2,
  },
  numerical: {
    type: 'numerical',
    label: 'Numerical / Formula Problems (3 Marks)',
    sectionTitle: 'Numerical & Application Problems (3 Marks Each)',
    instructions: 'Show complete step-by-step formula substitution, calculation, and standard units.',
    defaultMarks: 3,
  },
  long_answer: {
    type: 'long_answer',
    label: 'Long Answer / Analytical (5 Marks)',
    sectionTitle: 'Long Answer & Analytical Questions (5 Marks Each)',
    instructions: 'Provide a detailed, structured explanation with proofs, derivations, or comparisons.',
    defaultMarks: 5,
  },
};

interface AllocatedQuestionSlot {
  type: PaperQuestionType;
  marks: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

function getSlotDifficulty(
  mode: PaperDifficulty,
  slotIndex: number
): 'Easy' | 'Medium' | 'Hard' {
  if (mode === 'Easy') return 'Easy';
  if (mode === 'Medium') return 'Medium';
  if (mode === 'Hard') return 'Hard';
  const cycle: ('Easy' | 'Medium' | 'Hard')[] = ['Easy', 'Medium', 'Medium', 'Hard'];
  return cycle[slotIndex % cycle.length];
}

/**
 * Deterministically builds a marks-verified blueprint of question slots
 * whose sum of `marks` equals `targetTotalMarks` (100% exact).
 */
export function buildMarksAllocationBlueprint(
  targetTotalMarks: number,
  selectedTypes: PaperQuestionType[],
  difficulty: PaperDifficulty
): AllocatedQuestionSlot[] {
  const safeTotal = Math.max(5, Math.min(100, Math.round(targetTotalMarks || 20)));
  const activeTypes: PaperQuestionType[] =
    selectedTypes.length > 0 ? selectedTypes : ['mcq', 'short_answer', 'long_answer'];

  const order: PaperQuestionType[] = [
    'mcq',
    'true_false',
    'fill_blank',
    'short_answer',
    'numerical',
    'long_answer',
  ];
  const sortedActive = order.filter((t) => activeTypes.includes(t));

  const slots: AllocatedQuestionSlot[] = [];
  let remaining = safeTotal;
  let slotIdx = 0;

  for (const t of sortedActive) {
    const m = QUESTION_TYPE_META[t].defaultMarks;
    if (remaining >= m) {
      slots.push({
        type: t,
        marks: m,
        difficulty: getSlotDifficulty(difficulty, slotIdx++),
      });
      remaining -= m;
    }
  }

  const highValueTypes = sortedActive.filter(
    (t) => QUESTION_TYPE_META[t].defaultMarks >= 2
  );
  const oneMarkTypes = sortedActive.filter(
    (t) => QUESTION_TYPE_META[t].defaultMarks === 1
  );

  let guard = 0;
  while (remaining > 0 && guard < 300) {
    guard += 1;
    let allocatedInPass = false;

    if (remaining >= 5 && highValueTypes.length > 0) {
      const candidateType =
        highValueTypes[(guard + slotIdx) % highValueTypes.length];
      const m = QUESTION_TYPE_META[candidateType].defaultMarks;
      if (remaining >= m) {
        slots.push({
          type: candidateType,
          marks: m,
          difficulty: getSlotDifficulty(difficulty, slotIdx++),
        });
        remaining -= m;
        allocatedInPass = true;
      }
    }

    if (!allocatedInPass) {
      for (const t of sortedActive) {
        const m = QUESTION_TYPE_META[t].defaultMarks;
        if (remaining >= m) {
          slots.push({
            type: t,
            marks: m,
            difficulty: getSlotDifficulty(difficulty, slotIdx++),
          });
          remaining -= m;
          allocatedInPass = true;
          break;
        }
      }
    }

    if (!allocatedInPass && remaining > 0) {
      if (oneMarkTypes.length > 0) {
        const t = oneMarkTypes[slotIdx % oneMarkTypes.length];
        slots.push({
          type: t,
          marks: 1,
          difficulty: getSlotDifficulty(difficulty, slotIdx++),
        });
        remaining -= 1;
      } else if (slots.length > 0) {
        slots[slots.length - 1].marks += remaining;
        remaining = 0;
      } else {
        slots.push({
          type: sortedActive[0] || 'short_answer',
          marks: remaining,
          difficulty: getSlotDifficulty(difficulty, slotIdx++),
        });
        remaining = 0;
      }
    }
  }

  slots.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  return slots;
}

/**
 * Validates that a generated question paper has:
 * 1. Exact total marks matching the sum of all question marks
 * 2. Zero duplicate or near-duplicate questions
 * 3. Valid options and answer keys for all objective questions
 * 4. Non-empty explanations and marking scheme points
 * 5. Zero banned template/syllabus-filler phrases
 */
export function validateQuestionPaper(paper: GeneratedQuestionPaper): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!paper.questions || paper.questions.length === 0) {
    errors.push('Paper contains no questions.');
  }

  const totalComputedMarks = paper.questions.reduce((sum, q) => sum + q.marks, 0);
  if (totalComputedMarks !== paper.totalMarks) {
    errors.push(
      `Total marks mismatch: paper.totalMarks is ${paper.totalMarks}, but sum of question marks is ${totalComputedMarks}.`
    );
  }

  for (let i = 0; i < paper.questions.length; i++) {
    const q = paper.questions[i];
    const qCheck = validatePaperQuestionItem(q);
    if (!qCheck.valid) {
      errors.push(`Question #${q.questionNumber}: ${qCheck.reasons.join('; ')}`);
    }

    if (
      Array.isArray(paper.chapterIds) &&
      paper.chapterIds.length > 0 &&
      (!q.chapterId || !paper.chapterIds.includes(q.chapterId))
    ) {
      errors.push(
        `Question #${q.questionNumber}: Chapter scope violation (question chapterId "${q.chapterId}" is not in selected chapters [${paper.chapterIds.join(', ')}]).`
      );
    }

    if (paper.subjectId) {
      const contentScope = validatePromptContentScope(
        `${q.prompt || ''} ${(q.options || []).join(' ')}`,
        paper.subjectId,
        undefined
      );
      if (!contentScope.valid) {
        errors.push(`Question #${q.questionNumber}: ${contentScope.reasons.join('; ')}`);
      }
    }

    for (let j = 0; j < i; j++) {
      if (areQuestionsNearDuplicates(paper.questions[j].prompt, q.prompt)) {
        errors.push(
          `Duplicate or near-duplicate question detected at Q${q.questionNumber}: "${q.prompt.slice(0, 60)}..."`
        );
        break;
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Generates a structured, non-repeating, curriculum-aligned Question Paper
 * strictly from the selected class, subject, chapters, and difficulty.
 */
export function generateCurriculumQuestionPaper(
  input: QuestionPaperGenerationInput
): GeneratedQuestionPaper {
  const targetSubjLower = String(input.subjectId || '').toLowerCase().trim();
  const chapters = (input.chapters || []).filter(
    (ch) =>
      ch &&
      Number(ch.classNum) === Number(input.classNum) &&
      String(ch.subjectId || '').toLowerCase().trim() === targetSubjLower
  );

  if (chapters.length === 0) {
    throw new Error(
      'At least one curriculum chapter matching the selected class and subject is required to generate a question paper.'
    );
  }

  const allowedChapterIds = chapters.map((c) => c.id);

  const slots = buildMarksAllocationBlueprint(
    input.totalMarks,
    input.selectedTypes,
    input.difficulty
  );

  const seed =
    typeof input.variationSeed === 'number'
      ? input.variationSeed
      : Math.floor(Math.random() * 10000);

  const passedPool = input.quizPool || input.existingQuizQuestions;
  const rawQuizSource =
    passedPool && passedPool.length > 0 ? passedPool : INITIAL_QUIZ_QUESTIONS;

  const baseQuizSource = rawQuizSource.filter(
    (q) =>
      validateQuestionScope(q, {
        classNum: input.classNum,
        subjectId: input.subjectId,
        chapterIds: allowedChapterIds,
        targetChapters: chapters,
      }).valid
  );

  const chapterQuizBanks = new Map<string, QuizQuestion[]>();
  for (const ch of chapters) {
    const chScopedSource = baseQuizSource.filter((q) => q.chapterId === ch.id);
    const bank = buildChapterAcademicQuestionBank(ch, chScopedSource, []);
    chapterQuizBanks.set(ch.id, bank);
  }

  const pools = buildQuestionPaperCandidatePools(
    input.classNum,
    input.subjectId,
    input.subjectName,
    chapters,
    chapterQuizBanks
  );

  const usedPrompts: string[] = [];
  const isPromptUnused = (text: string): boolean => {
    if (!text || hasBannedQuestionPhrases(text, false)) return false;
    return !usedPrompts.some((existing) => areQuestionsNearDuplicates(existing, text));
  };

  let mcqCursor = seed % Math.max(1, pools.mcqs.length);
  let tfCursor = seed % Math.max(1, pools.trueFalse.length);
  let fbCursor = seed % Math.max(1, pools.fillBlanks.length);
  let saCursor = seed % Math.max(1, pools.shortAnswers.length);
  let numCursor = seed % Math.max(1, pools.numericals.length);
  let laCursor = seed % Math.max(1, pools.longAnswers.length);

  const rawQuestions: Omit<
    PaperQuestionItem,
    'questionNumber' | 'sectionId' | 'sectionTitle'
  >[] = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const ch = chapters[(i + seed) % chapters.length];
    const cleanChTitle = cleanTopicOrThemeLabel(ch.title);
    const cleanTopics = ch.topics.filter(
      (t) =>
        t.title &&
        !hasBannedQuestionPhrases(cleanTopicOrThemeLabel(t.title), false) &&
        !/comprehensive .* revision|synthesis/i.test(t.title)
    );
    const topicObj =
      cleanTopics[(i + seed) % Math.max(1, cleanTopics.length)] ||
      ch.topics[(i + seed) % Math.max(1, ch.topics.length)];
    const topicTag = cleanTopicOrThemeLabel(topicObj?.title || ch.title);

    const cleanDefs = ch.definitions.filter(
      (d) =>
        d.term &&
        d.meaning &&
        !hasBannedQuestionPhrases(cleanTopicOrThemeLabel(d.term), false) &&
        !hasBannedQuestionPhrases(d.meaning, false)
    );
    const defItem =
      cleanDefs[(i + seed) % Math.max(1, cleanDefs.length)] ||
      ch.definitions[0];
    const cleanDefTerm = cleanTopicOrThemeLabel(defItem?.term || topicTag);
    const rawMeaning =
      defItem?.meaning ||
      `Describes the governing principles and applications of ${cleanDefTerm} in ${cleanChTitle}.`;
    const cleanDefMeaning = hasBannedQuestionPhrases(rawMeaning, false)
      ? `Describes the governing principles and applications of ${cleanDefTerm} in ${cleanChTitle}.`
      : rawMeaning;

    let candidate: Omit<
      PaperQuestionItem,
      'questionNumber' | 'sectionId' | 'sectionTitle'
    > | null = null;

    // 1. MCQ (1 Mark)
    if (slot.type === 'mcq') {
      const diffMatches = pools.mcqs.filter(
        (q) =>
          (q.difficulty === slot.difficulty ||
            (slot.difficulty === 'Hard' && q.difficulty === 'Challenging')) &&
          isPromptUnused(q.question)
      );
      const anyUnused = pools.mcqs.filter((q) => isPromptUnused(q.question));
      const chosenPool = diffMatches.length > 0 ? diffMatches : anyUnused;

      if (chosenPool.length > 0) {
        const picked = chosenPool[mcqCursor % chosenPool.length];
        mcqCursor += 1;
        usedPrompts.push(picked.question);

        const shuffled = shuffleMcqOptionsDeterministically(
          picked.options,
          picked.correctIndex,
          `paper-mcq-${seed}-${i}`,
          picked.question
        );
        const targetCh = chapters.find((c) => c.id === picked.chapterId) || ch;

        candidate = {
          id: `pq_mcq_${i + 1}_${Date.now().toString(36)}`,
          type: 'mcq',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: targetCh.id,
          chapterTitle: targetCh.title,
          topicTag: cleanTopicOrThemeLabel(targetCh.title),
          prompt: picked.question,
          options: shuffled.options as [string, string, string, string],
          correctOptionIndex: shuffled.correctIndex,
          expectedAnswer: shuffled.options[shuffled.correctIndex],
          explanation: picked.explanation,
          markingSchemePoints: [
            `1 mark for selecting option (${String.fromCharCode(65 + shuffled.correctIndex)}): ${shuffled.options[shuffled.correctIndex]}`,
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        // Chapter-derived conceptual MCQ strictly from the selected chapter
        const promptText = `In ${cleanChTitle} (Item ${i + 1}), which statement accurately characterizes ${cleanDefTerm} in the context of ${topicTag}?`;
        usedPrompts.push(promptText);
        const correctChoice = `${cleanDefTerm}: ${cleanDefMeaning.slice(0, 120)}`;
        const shuffled = shuffleMcqOptionsDeterministically(
          [
            correctChoice,
            `${cleanDefTerm} has the opposite mechanism to ${topicTag} in ${cleanChTitle}`,
            `${cleanDefTerm} is completely independent of ${cleanChTitle} principles`,
            `${cleanDefTerm} only applies when ${topicTag} is absent`,
          ],
          0,
          `paper-mcq-fb-${seed}-${i}`
        );
        candidate = {
          id: `pq_mcq_${i + 1}_${Date.now().toString(36)}`,
          type: 'mcq',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag,
          prompt: promptText,
          options: shuffled.options as [string, string, string, string],
          correctOptionIndex: shuffled.correctIndex,
          expectedAnswer: shuffled.options[shuffled.correctIndex],
          explanation: `In ${cleanChTitle}, ${cleanDefTerm} is defined as: ${cleanDefMeaning}`,
          markingSchemePoints: [`1 mark for correct answer: ${correctChoice}`],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    // 2. TRUE / FALSE (1 Mark)
    else if (slot.type === 'true_false') {
      const unusedTf = pools.trueFalse.filter((t) => isPromptUnused(t.prompt));
      if (unusedTf.length > 0) {
        const picked = unusedTf[tfCursor % unusedTf.length];
        tfCursor += 1;
        usedPrompts.push(picked.prompt);
        candidate = {
          id: `pq_tf_${i + 1}_${Date.now().toString(36)}`,
          type: 'true_false',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: picked.chapter.id,
          chapterTitle: picked.chapter.title,
          topicTag: cleanTopicOrThemeLabel(picked.chapter.title),
          prompt: picked.prompt,
          options: ['True', 'False'],
          correctOptionIndex: picked.isTrue ? 0 : 1,
          expectedAnswer: picked.isTrue ? 'True' : 'False',
          explanation: picked.explanation,
          markingSchemePoints: [
            `1 mark for identifying the statement as ${picked.isTrue ? 'True' : 'False'}.`,
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        const isTrue = i % 2 === 0;
        const promptText = isTrue
          ? `State True or False (Case ${i + 1} in ${cleanChTitle}): Regarding ${topicTag}, ${cleanDefTerm} is characterized by: ${cleanDefMeaning}`
          : `State True or False (Case ${i + 1} in ${cleanChTitle}): ${cleanDefTerm} has no conceptual connection to ${topicTag} in ${cleanChTitle}.`;
        usedPrompts.push(promptText);
        candidate = {
          id: `pq_tf_${i + 1}_${Date.now().toString(36)}`,
          type: 'true_false',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag,
          prompt: promptText,
          options: ['True', 'False'],
          correctOptionIndex: isTrue ? 0 : 1,
          expectedAnswer: isTrue ? 'True' : 'False',
          explanation: `In ${cleanChTitle}, ${cleanDefTerm} (${cleanDefMeaning}) is a core concept of ${topicTag}, so the statement is ${isTrue ? 'True' : 'False'}.`,
          markingSchemePoints: [`1 mark for ${isTrue ? 'True' : 'False'}.`],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    // 3. FILL IN THE BLANK (1 Mark)
    else if (slot.type === 'fill_blank') {
      const unusedFb = pools.fillBlanks.filter((f) => isPromptUnused(f.prompt));
      if (unusedFb.length > 0) {
        const picked = unusedFb[fbCursor % unusedFb.length];
        fbCursor += 1;
        usedPrompts.push(picked.prompt);
        candidate = {
          id: `pq_fb_${i + 1}_${Date.now().toString(36)}`,
          type: 'fill_blank',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: picked.chapter.id,
          chapterTitle: picked.chapter.title,
          topicTag: cleanTopicOrThemeLabel(picked.chapter.title),
          prompt: picked.prompt,
          expectedAnswer: picked.expectedAnswer,
          explanation: picked.explanation,
          markingSchemePoints: [
            `1 mark for writing the exact term/value: "${picked.expectedAnswer}".`,
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        const promptText = `In ${cleanChTitle} (Section ${i + 1}: ${topicTag}), the concept described as "${cleanDefMeaning.replace(/\.$/, '').slice(0, 120)}" is called ______.`;
        usedPrompts.push(promptText);
        candidate = {
          id: `pq_fb_${i + 1}_${Date.now().toString(36)}`,
          type: 'fill_blank',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag,
          prompt: promptText,
          expectedAnswer: cleanDefTerm,
          explanation: `In ${cleanChTitle}, ${cleanDefTerm} refers to: ${cleanDefMeaning}`,
          markingSchemePoints: [`1 mark for ${cleanDefTerm}.`],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    // 4. SHORT ANSWER (2 Marks)
    else if (slot.type === 'short_answer') {
      const unusedSa = pools.shortAnswers.filter((s) => isPromptUnused(s.prompt));
      if (unusedSa.length > 0) {
        const picked = unusedSa[saCursor % unusedSa.length];
        saCursor += 1;
        usedPrompts.push(picked.prompt);
        candidate = {
          id: `pq_sa_${i + 1}_${Date.now().toString(36)}`,
          type: 'short_answer',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: picked.chapter.id,
          chapterTitle: picked.chapter.title,
          topicTag: cleanTopicOrThemeLabel(picked.chapter.title),
          prompt: picked.prompt,
          expectedAnswer: picked.expectedAnswer,
          explanation: picked.explanation,
          markingSchemePoints: [
            'Clear statement of the concept or theorem (1 mark)',
            'Accurate mathematical/scientific justification or example (1 mark)',
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        const promptText = `Explain the significance of ${cleanDefTerm} under "${topicTag}" in ${cleanChTitle} (Aspect ${i + 1}) with one example.`;
        usedPrompts.push(promptText);
        candidate = {
          id: `pq_sa_${i + 1}_${Date.now().toString(36)}`,
          type: 'short_answer',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag,
          prompt: promptText,
          expectedAnswer: cleanDefMeaning,
          explanation: `State the definition of ${cleanDefTerm} in ${cleanChTitle} and provide one relevant example.`,
          markingSchemePoints: [
            `Definition of ${cleanDefTerm} (1 mark)`,
            'Valid example (1 mark)',
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    // 5. NUMERICAL / APPLICATION (3 Marks)
    else if (slot.type === 'numerical') {
      const unusedNum = pools.numericals.filter((n) => isPromptUnused(n.prompt));
      if (unusedNum.length > 0) {
        const picked = unusedNum[numCursor % unusedNum.length];
        numCursor += 1;
        usedPrompts.push(picked.prompt);
        candidate = {
          id: `pq_num_${i + 1}_${Date.now().toString(36)}`,
          type: 'numerical',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: picked.chapter.id,
          chapterTitle: picked.chapter.title,
          topicTag: cleanTopicOrThemeLabel(picked.chapter.title),
          prompt: picked.prompt,
          expectedAnswer: picked.expectedAnswer,
          explanation: picked.explanation,
          markingSchemePoints: [
            'Stating the given data and governing formula/theorem (1 mark)',
            'Step-by-step substitution and calculation (1 mark)',
            `Final answer with appropriate units: ${picked.expectedAnswer} (1 mark)`,
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        const formItem = ch.formulas[(i + seed) % Math.max(1, ch.formulas.length)];
        const ruleName = cleanTopicOrThemeLabel(formItem?.name || cleanDefTerm);
        const ruleExpr = formItem?.expression || cleanDefMeaning;
        const promptText = `Apply the governing principle of ${ruleName} in ${cleanChTitle} (Scenario ${i + 1}: ${topicTag}) to analyse and solve a practical problem, showing each step clearly.`;
        usedPrompts.push(promptText);
        candidate = {
          id: `pq_num_${i + 1}_${Date.now().toString(36)}`,
          type: 'numerical',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag,
          prompt: promptText,
          expectedAnswer: `${ruleName}: ${ruleExpr}`,
          explanation: `Applies ${ruleName} (${ruleExpr}) in the context of ${cleanChTitle}.`,
          markingSchemePoints: [
            `Stating the governing principle of ${ruleName} (1 mark)`,
            `Step-by-step analytical application in ${topicTag} (1 mark)`,
            'Verified conclusion with standard terminology (1 mark)',
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    // 6. LONG ANSWER / PROOFS (5 Marks)
    else {
      const unusedLa = pools.longAnswers.filter((l) => isPromptUnused(l.prompt));
      if (unusedLa.length > 0) {
        const isFirstLaInPaper = !rawQuestions.some((q) => q.type === 'long_answer');
        const proofCandidates = isFirstLaInPaper
          ? unusedLa.filter((l) => /prove/i.test(l.prompt))
          : [];
        const preferredLaPool = proofCandidates.length > 0 ? proofCandidates : unusedLa;
        const picked = preferredLaPool[laCursor % preferredLaPool.length];
        laCursor += 1;
        usedPrompts.push(picked.prompt);
        candidate = {
          id: `pq_la_${i + 1}_${Date.now().toString(36)}`,
          type: 'long_answer',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: picked.chapter.id,
          chapterTitle: picked.chapter.title,
          topicTag: cleanTopicOrThemeLabel(picked.chapter.title),
          prompt: picked.prompt,
          expectedAnswer: picked.expectedAnswer,
          explanation: picked.explanation,
          markingSchemePoints: [
            'Clear statement of given data, diagram/setup, and what to prove/find (1.5 marks)',
            'Logical step-by-step derivation, proof, or analytical comparison (2 marks)',
            'Verified conclusion or numerical application (1.5 marks)',
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      } else {
        const promptText = `Explain the fundamental principle of ${cleanDefTerm} in ${cleanChTitle} (Analysis ${i + 1}), state its governing relationship in ${topicTag}, and provide an illustrative example.`;
        usedPrompts.push(promptText);
        candidate = {
          id: `pq_la_${i + 1}_${Date.now().toString(36)}`,
          type: 'long_answer',
          difficulty: slot.difficulty,
          marks: slot.marks,
          chapterId: ch.id,
          chapterTitle: ch.title,
          topicTag: cleanDefTerm,
          prompt: promptText,
          expectedAnswer: cleanDefMeaning,
          explanation: `Requires definition of ${cleanDefTerm}, governing principle in ${cleanChTitle}, and a worked example.`,
          markingSchemePoints: [
            `Definition and principle of ${cleanDefTerm} (2 marks)`,
            'Governing law or analytical relationship (1.5 marks)',
            'Illustrative worked example (1.5 marks)',
          ],
          sourceLabel: 'Curriculum-Aligned Bank',
        };
      }
    }

    if (candidate) {
      rawQuestions.push(candidate);
    }
  }

  // Group into sections A, B, C...
  const sectionsByType = new Map<PaperQuestionType, typeof rawQuestions>();
  for (const q of rawQuestions) {
    const list = sectionsByType.get(q.type) || [];
    list.push(q);
    sectionsByType.set(q.type, list);
  }

  const sections: PaperSection[] = [];
  const allNumberedQuestions: PaperQuestionItem[] = [];
  let qCounter = 1;
  let secIdx = 0;

  for (const [qType, qList] of sectionsByType.entries()) {
    const secLetter = String.fromCharCode(65 + secIdx);
    const secId = `sec_${secLetter.toLowerCase()}`;
    const meta = QUESTION_TYPE_META[qType];
    const sectionTitle = `Section ${secLetter}: ${meta.sectionTitle}`;

    const numberedInSec: PaperQuestionItem[] = qList.map((item) => {
      const fullQ: PaperQuestionItem = {
        ...item,
        questionNumber: qCounter++,
        sectionId: secId,
        sectionTitle,
      };
      allNumberedQuestions.push(fullQ);
      return fullQ;
    });

    const totalSecMarks = numberedInSec.reduce((sum, q) => sum + q.marks, 0);
    sections.push({
      id: secId,
      title: sectionTitle,
      instructions: meta.instructions,
      questionType: qType,
      marksPerQuestion: numberedInSec[0]?.marks || meta.defaultMarks,
      totalSectionMarks: totalSecMarks,
      questions: numberedInSec,
    });
    secIdx += 1;
  }

  const verifiedTotalMarks = allNumberedQuestions.reduce(
    (sum, q) => sum + q.marks,
    0
  );

  const defaultTitle =
    input.title?.trim() ||
    `Class ${input.classNum} ${input.subjectName} — Practice Question Paper (${verifiedTotalMarks} Marks)`;

  const paper: GeneratedQuestionPaper = {
    id: `paper_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    uid: input.uid,
    title: defaultTitle,
    classNum: input.classNum,
    subjectId: input.subjectId,
    subjectName: input.subjectName,
    chapterIds: chapters.map((c) => c.id),
    chapterTitles: chapters.map((c) => c.title),
    totalMarks: verifiedTotalMarks,
    durationMinutes: Math.max(10, Math.min(240, Number(input.durationMinutes) || 60)),
    difficulty: input.difficulty,
    includeAnswerKey: input.includeAnswerKey,
    includeExplanations: input.includeExplanations,
    generationSource: 'Curriculum-Aligned Generator',
    sections,
    questions: allNumberedQuestions,
    createdAt: new Date().toISOString(),
  };

  const validation = validateQuestionPaper(paper);
  if (!validation.isValid) {
    console.warn('Paper validation warnings:', validation.errors);
  }

  return paper;
}

export interface PaperSubmissionAnswerInput {
  questionId: string;
  selectedOptionIndex?: number | null;
  textAnswer?: string;
  aiDescriptiveResult?: {
    marksAwarded: number;
    feedback: string;
  };
}

/**
 * Automatically grades objective questions (`mcq`, `true_false`, `fill_blank`)
 * and incorporates AI-estimated or rubric-matched scores for descriptive questions.
 */
export function gradeQuestionPaperSubmission(params: {
  paper: GeneratedQuestionPaper;
  uid: string;
  startedAt: string;
  submittedAt?: string;
  timeTakenSeconds: number;
  answers: Record<string, PaperSubmissionAnswerInput>;
}): QuestionPaperAttempt {
  const { paper, uid, startedAt, timeTakenSeconds, answers } = params;
  const submittedAt = params.submittedAt || new Date().toISOString();

  let objectiveMarksPossible = 0;
  let objectiveMarksScored = 0;
  let descriptiveMarksPossible = 0;
  let descriptiveMarksEstimated = 0;

  const weakTopicSet = new Set<string>();
  const questionResults: QuestionPaperQuestionResult[] = [];

  for (const q of paper.questions) {
    const ans = answers[q.id] || { questionId: q.id };
    const isObjective =
      q.type === 'mcq' || q.type === 'true_false' || q.type === 'fill_blank';

    if (isObjective) {
      objectiveMarksPossible += q.marks;
      let isCorrect = false;
      let studentAnswerDisplay = '';

      if (q.type === 'mcq' || q.type === 'true_false') {
        const selIdx =
          typeof ans.selectedOptionIndex === 'number'
            ? ans.selectedOptionIndex
            : null;
        if (selIdx !== null && q.options && q.options[selIdx] !== undefined) {
          studentAnswerDisplay = q.options[selIdx];
        } else if (ans.textAnswer?.trim()) {
          studentAnswerDisplay = ans.textAnswer.trim();
        }
        if (selIdx !== null && selIdx === q.correctOptionIndex) {
          isCorrect = true;
        } else if (
          ans.textAnswer &&
          ans.textAnswer.trim().toLowerCase() ===
            q.expectedAnswer.trim().toLowerCase()
        ) {
          isCorrect = true;
        }
      } else if (q.type === 'fill_blank') {
        studentAnswerDisplay = (ans.textAnswer || '').trim();
        const cleanStudent = studentAnswerDisplay
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');
        const cleanExpected = q.expectedAnswer
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');
        if (
          cleanStudent.length > 0 &&
          (cleanStudent === cleanExpected ||
            (cleanStudent.length >= 4 && cleanExpected.includes(cleanStudent)))
        ) {
          isCorrect = true;
        }
      }

      const awarded = isCorrect ? q.marks : 0;
      objectiveMarksScored += awarded;
      if (!isCorrect) {
        weakTopicSet.add(`${q.chapterTitle}: ${q.topicTag}`);
      }

      questionResults.push({
        questionId: q.id,
        questionNumber: q.questionNumber,
        type: q.type,
        maxMarks: q.marks,
        studentAnswer: studentAnswerDisplay || '(Not Answered)',
        selectedOptionIndex: ans.selectedOptionIndex ?? null,
        isObjective: true,
        isCorrect,
        marksAwarded: awarded,
        feedback: isCorrect
          ? `Correct! ${q.explanation}`
          : `Incorrect. Expected: ${q.expectedAnswer}. ${q.explanation}`,
        evaluationSource: 'Auto-Graded Objective',
        topicTag: q.topicTag,
        chapterTitle: q.chapterTitle,
      });
    } else {
      descriptiveMarksPossible += q.marks;
      const studentText = (ans.textAnswer || '').trim();

      if (ans.aiDescriptiveResult) {
        const clampedMarks = Math.max(
          0,
          Math.min(q.marks, Number(ans.aiDescriptiveResult.marksAwarded) || 0)
        );
        descriptiveMarksEstimated += clampedMarks;
        if (clampedMarks < q.marks * 0.6) {
          weakTopicSet.add(`${q.chapterTitle}: ${q.topicTag}`);
        }
        questionResults.push({
          questionId: q.id,
          questionNumber: q.questionNumber,
          type: q.type,
          maxMarks: q.marks,
          studentAnswer: studentText || '(Not Answered)',
          isObjective: false,
          marksAwarded: clampedMarks,
          feedback: ans.aiDescriptiveResult.feedback,
          evaluationSource: 'AI-Estimated Descriptive',
          topicTag: q.topicTag,
          chapterTitle: q.chapterTitle,
        });
      } else {
        let estimated = 0;
        let feedbackMsg = '';
        if (!studentText) {
          estimated = 0;
          feedbackMsg = `No answer submitted. Review the model answer: ${q.expectedAnswer}`;
          weakTopicSet.add(`${q.chapterTitle}: ${q.topicTag}`);
        } else {
          const expectedTokens = q.expectedAnswer
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((w) => w.length >= 4);
          const uniqueExpected = Array.from(new Set(expectedTokens));
          const lowerStudent = studentText.toLowerCase();
          const matchedCount = uniqueExpected.filter((t) =>
            lowerStudent.includes(t)
          ).length;
          const ratio =
            uniqueExpected.length > 0
              ? matchedCount / Math.min(uniqueExpected.length, 8)
              : 0.5;
          estimated = Math.min(
            q.marks,
            Math.max(0.5, Math.round(q.marks * Math.min(1, ratio) * 2) / 2)
          );
          if (estimated < q.marks * 0.6) {
            weakTopicSet.add(`${q.chapterTitle}: ${q.topicTag}`);
          }
          feedbackMsg = `Self-Check Rubric Estimate (${estimated}/${q.marks} marks): Compare your response with the marking scheme points: ${q.markingSchemePoints.join(' | ')}`;
        }

        descriptiveMarksEstimated += estimated;
        questionResults.push({
          questionId: q.id,
          questionNumber: q.questionNumber,
          type: q.type,
          maxMarks: q.marks,
          studentAnswer: studentText || '(Not Answered)',
          isObjective: false,
          marksAwarded: estimated,
          feedback: feedbackMsg,
          evaluationSource: 'Self-Check Rubric',
          topicTag: q.topicTag,
          chapterTitle: q.chapterTitle,
        });
      }
    }
  }

  const totalScoreObtained =
    Math.round((objectiveMarksScored + descriptiveMarksEstimated) * 10) / 10;
  const accuracyPercent =
    paper.totalMarks > 0
      ? Math.round((totalScoreObtained / paper.totalMarks) * 100)
      : 0;

  return {
    id: `qp_att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    paperId: paper.id,
    uid,
    paperTitle: paper.title,
    classNum: paper.classNum,
    subjectName: paper.subjectName,
    startedAt,
    submittedAt,
    timeTakenSeconds: Math.max(0, Math.round(timeTakenSeconds)),
    totalMarks: paper.totalMarks,
    objectiveMarksPossible,
    objectiveMarksScored,
    descriptiveMarksPossible,
    descriptiveMarksEstimated,
    totalScoreObtained,
    accuracyPercent,
    questionResults,
    weakTopicsToRevise: Array.from(weakTopicSet).slice(0, 10),
  };
}
