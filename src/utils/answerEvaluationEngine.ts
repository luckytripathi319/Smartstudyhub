import type { AnswerEvaluationRecord, ClassNumber } from '../types/study.ts';

export const ALLOWED_EVALUATOR_MAX_MARKS = [2, 3, 5, 10] as const;
export type EvaluatorMaxMarks = (typeof ALLOWED_EVALUATOR_MAX_MARKS)[number];

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
] as const;

export const MAX_HANDWRITTEN_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

export interface AnswerEvaluationRequestInput {
  uid: string;
  classNum: ClassNumber;
  subjectId: string;
  subjectName: string;
  chapterId?: string;
  chapterTitle?: string;
  questionText: string;
  maxMarks: number;
  studentAnswerText?: string;
  handwrittenImageBase64?: string;
  handwrittenImageMimeType?: string;
  modelAnswerOrRubric?: string;
}

export function validateAnswerEvaluationInput(
  input: Partial<AnswerEvaluationRequestInput>
): { valid: boolean; error?: string; normalizedMaxMarks: 2 | 3 | 5 | 10 } {
  const rawMarks = Number(input.maxMarks) || 5;
  const normalizedMaxMarks: 2 | 3 | 5 | 10 = (
    [2, 3, 5, 10].includes(rawMarks) ? rawMarks : 5
  ) as 2 | 3 | 5 | 10;

  const qText = String(input.questionText || '').trim();
  if (qText.length < 5) {
    return {
      valid: false,
      error: 'Please enter the exam question (at least 5 characters).',
      normalizedMaxMarks,
    };
  }
  if (qText.length > 2000) {
    return {
      valid: false,
      error: 'Question text is too long (maximum 2,000 characters).',
      normalizedMaxMarks,
    };
  }

  const ansText = String(input.studentAnswerText || '').trim();
  const hasImage = Boolean(
    input.handwrittenImageBase64 && input.handwrittenImageBase64.trim().length > 0
  );

  if (!ansText && !hasImage) {
    return {
      valid: false,
      error:
        'Please enter your written answer or upload a clear photo of your handwritten answer.',
      normalizedMaxMarks,
    };
  }

  if (ansText.length > 8000) {
    return {
      valid: false,
      error: 'Student answer text exceeds the 8,000-character limit.',
      normalizedMaxMarks,
    };
  }

  if (hasImage) {
    const mime = String(input.handwrittenImageMimeType || '')
      .trim()
      .toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mime as any)) {
      return {
        valid: false,
        error:
          'Unsupported image file format. Please upload a PNG, JPEG, or WebP image.',
        normalizedMaxMarks,
      };
    }
    const base64Clean = String(input.handwrittenImageBase64 || '').replace(
      /^data:[^;]+;base64,/,
      ''
    );
    const approxBytes = Math.ceil((base64Clean.length * 3) / 4);
    if (approxBytes > MAX_HANDWRITTEN_IMAGE_BYTES) {
      return {
        valid: false,
        error: 'Uploaded image exceeds the 4 MB maximum file size.',
        normalizedMaxMarks,
      };
    }
  }

  return { valid: true, normalizedMaxMarks };
}

export function buildAnswerEvaluationPrompt(
  input: AnswerEvaluationRequestInput,
  maxMarks: 2 | 3 | 5 | 10
): string {
  const hasRubric = Boolean(
    input.modelAnswerOrRubric && input.modelAnswerOrRubric.trim().length > 0
  );
  const chapterCtx = input.chapterTitle
    ? `Chapter: ${input.chapterTitle}`
    : 'General Subject Curriculum';

  return [
    `You are an experienced school exam evaluator for Class ${input.classNum} ${input.subjectName} (${chapterCtx}).`,
    `Evaluate the student's answer strictly according to the question, the maximum marks (${maxMarks} marks), the Class ${input.classNum} academic level, and the marking scheme if provided.`,
    '',
    '=== EVALUATION RULES ===',
    `1. Maximum Marks: ${maxMarks}. Give fair partial credit where justified (use 0.5 mark increments if appropriate).`,
    '2. Do NOT reward irrelevant extra length, filler sentences, or unnecessarily complicated vocabulary.',
    '3. For Science and Mathematics: prioritize conceptual correctness, accurate definitions/laws, formulas, units, and valid step-by-step working.',
    '4. For Language and Humanities subjects: evaluate relevance to the prompt, structure, clarity, grammar, and key points.',
    '5. Never claim that this score is officially NCERT-verified or teacher-approved; it is an AI-estimated practice evaluation.',
    hasRubric
      ? `6. Supplied Model Answer / Marking Rubric:\n${input.modelAnswerOrRubric!.trim()}`
      : '6. No official model answer or marking rubric was supplied by the student; evaluate as an informed curriculum estimate.',
    '',
    `=== EXAM QUESTION (${maxMarks} Marks) ===`,
    input.questionText.trim(),
    '',
    '=== STUDENT ANSWER ===',
    input.studentAnswerText?.trim()
      ? input.studentAnswerText.trim()
      : '(Refer to the attached handwritten answer image and transcribe/evaluate its content accurately.)',
  ].join('\n');
}

export function normalizeAiEvaluationOutput(params: {
  rawJson: Record<string, any>;
  input: AnswerEvaluationRequestInput;
  maxMarks: 2 | 3 | 5 | 10;
  evaluatorModel: string;
}): AnswerEvaluationRecord {
  const { rawJson, input, maxMarks, evaluatorModel } = params;
  const rawScore = Number(rawJson.estimatedScore);
  const clampedScore = Number.isNaN(rawScore)
    ? 0
    : Math.max(0, Math.min(maxMarks, Math.round(rawScore * 2) / 2));

  const hasRubric = Boolean(
    input.modelAnswerOrRubric && input.modelAnswerOrRubric.trim().length > 0
  );

  const toStringList = (val: unknown, fallback: string[]): string[] => {
    if (!Array.isArray(val)) return fallback;
    const cleaned = val
      .map((item) => String(item || '').trim())
      .filter((s) => s.length > 0)
      .slice(0, 8);
    return cleaned.length > 0 ? cleaned : fallback;
  };

  return {
    id: `eval_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    uid: input.uid,
    classNum: input.classNum,
    subjectId: input.subjectId,
    subjectName: input.subjectName,
    chapterId: input.chapterId,
    chapterTitle: input.chapterTitle,
    questionText: input.questionText.trim(),
    maxMarks,
    studentAnswerText:
      input.studentAnswerText?.trim() ||
      String(rawJson.transcribedHandwrittenText || '(Handwritten Image Submitted)').trim(),
    hasHandwrittenImage: Boolean(input.handwrittenImageBase64),
    imageMimeType: input.handwrittenImageMimeType,
    modelAnswerOrRubric: input.modelAnswerOrRubric?.trim() || undefined,
    estimatedScore: clampedScore,
    scoreLabel: hasRubric
      ? 'Estimated AI Score based on supplied rubric (Not an official teacher-assigned score)'
      : 'Estimated AI Score — No marking rubric supplied (Not an official teacher-assigned or NCERT-verified score)',
    isEstimateWithoutRubric: !hasRubric,
    keyPointsCovered: toStringList(rawJson.keyPointsCovered, [
      'Attempted the question on the stated topic.',
    ]),
    missingPoints: toStringList(rawJson.missingPoints, [
      'No additional missing points flagged.',
    ]),
    mistakesIdentified: toStringList(rawJson.mistakesIdentified, [
      'No major factual or conceptual errors detected.',
    ]),
    improvementSuggestions: toStringList(rawJson.improvementSuggestions, [
      'Structure your answer with clear bullet points and underline key terms.',
    ]),
    sampleModelAnswer:
      String(rawJson.sampleModelAnswer || '').trim() ||
      'Please review your chapter notes for the complete model response.',
    conciseRevisionTip:
      String(rawJson.conciseRevisionTip || '').trim() ||
      'Revise the core definitions, formulas, and key points for this chapter before your exam.',
    evaluatorModel,
    createdAt: new Date().toISOString(),
  };
}
