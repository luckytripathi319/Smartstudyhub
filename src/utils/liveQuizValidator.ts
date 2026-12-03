import type { ChapterData, ClassNumber, QuizQuestion } from '../types/study.ts';
import {
  areQuestionsNearDuplicates,
  hasBannedQuestionPhrases,
  isAssertionReasonPrompt,
  validateAcademicQuestion,
  validateQuestionScope,
  type QuestionValidationResult,
} from './questionQualityEngine.ts';

const ROBOTIC_TEMPLATE_PATTERNS: RegExp[] = [
  /when analysing the subtopic/i,
  /\(case\s+\d+\.\d+\)/i,
  /evaluate the following two statements from/i,
  /check the accuracy of these two claims/i,
  /which statement accurately summarizes the core principle of/i,
  /how should a class \d+ student apply the rules of/i,
  /why is mastering .* important for board and school examinations/i,
  /in a standard class \d+ examination question on/i,
  /which option best represents its primary academic application/i,
  /is defined by the opposite mechanism of/i,
  /applies exclusively to .* and contradicts/i,
  /is excluded when applying/i,
  /^(prove that|derive the expression|write a detailed note|state and prove|explain in detail)\b/i,
];

export interface LiveQuizValidationOptions {
  classNum: ClassNumber;
  subjectId: string;
  chapterId: string;
  chapter?: ChapterData;
  recentQuestions?: string[];
  acceptedBatch?: QuizQuestion[];
}

/**
 * Validates a single MCQ generated for an ordinary interactive quiz session.
 * Enforces concise school-level question length, short plausible options of balanced length,
 * strict chapter/subject isolation, no answer leaked in prompt, and no duplicate/recent repeat.
 */
export function validateLiveQuizMcq(
  q: Partial<QuizQuestion> | null | undefined,
  opts: LiveQuizValidationOptions
): QuestionValidationResult {
  const baseCheck = validateAcademicQuestion(q);
  const reasons = [...baseCheck.reasons];

  if (!q || typeof q.question !== 'string' || !Array.isArray(q.options)) {
    return { valid: false, reasons: ['Missing question or options'] };
  }

  const prompt = q.question.trim();
  const words = prompt.split(/\s+/).filter(Boolean);
  const isAR = isAssertionReasonPrompt(prompt);

  // 1. Concise school-level MCQ length check (avoid paragraph-long theoretical stems)
  const maxWords = isAR ? 55 : 42;
  const maxChars = isAR ? 340 : 250;
  if (words.length < 4) {
    reasons.push('Question stem is too short (< 4 words)');
  }
  if (words.length > maxWords || prompt.length > maxChars) {
    reasons.push(
      `Question stem is too long for a concise school MCQ (${words.length} words, ${prompt.length} chars)`
    );
  }

  // 2. Reject robotic/template or descriptive paper-style questions
  for (const pat of ROBOTIC_TEMPLATE_PATTERNS) {
    if (pat.test(prompt)) {
      reasons.push(`Question matches robotic or descriptive template pattern: ${pat.source}`);
      break;
    }
  }

  // 3. Option length & plausibility checks
  if (q.options.length === 4 && !isAR) {
    const optLengths = q.options.map((o) => String(o || '').trim().length);
    for (let i = 0; i < 4; i++) {
      const optText = String(q.options[i] || '').trim();
      const optWords = optText.split(/\s+/).filter(Boolean).length;
      if (optText.length > 110 || optWords > 20) {
        reasons.push(`Option ${i + 1} is overly long (${optWords} words, ${optText.length} chars)`);
      }
      for (const pat of ROBOTIC_TEMPLATE_PATTERNS) {
        if (pat.test(optText)) {
          reasons.push(`Option ${i + 1} contains robotic template phrasing`);
          break;
        }
      }
    }

    // Reject if the correct option is drastically longer (> 3.2x and > 45 chars) than the average distractor
    const correctIdx = Number(q.correctIndex);
    if (correctIdx >= 0 && correctIdx <= 3) {
      const correctLen = optLengths[correctIdx];
      const distractorAvg =
        optLengths.filter((_, idx) => idx !== correctIdx).reduce((a, b) => a + b, 0) / 3;
      if (correctLen > 45 && distractorAvg > 0 && correctLen > distractorAvg * 3.2) {
        reasons.push('Correct option is disproportionately longer than distractors');
      }
    }
  }

  // 4. Reject if the correct answer is directly leaked verbatim in the question stem
  const correctIdx = Number(q.correctIndex);
  if (q.options.length === 4 && correctIdx >= 0 && correctIdx <= 3 && !isAR) {
    const correctOpt = String(q.options[correctIdx] || '').trim();
    const allOptionsShortTerms = q.options.every(
      (o) => String(o || '').trim().split(/\s+/).length <= 4
    );
    if (
      allOptionsShortTerms &&
      correctOpt.length >= 5 &&
      !/^[\d\s.,+\-*/=^°%()a-zA-Z]{1,4}$/.test(correctOpt) &&
      /[a-zA-Z]{4,}/.test(correctOpt)
    ) {
      const escaped = correctOpt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const leakRegex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (
        /\b(which|what|name the|identify the)\b/i.test(prompt) &&
        leakRegex.test(prompt) &&
        !q.options.some(
          (o, idx) =>
            idx !== correctIdx &&
            new RegExp(
              `\\b${String(o || '')
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
              'i'
            ).test(prompt)
        )
      ) {
        reasons.push('Question stem directly reveals the correct option text');
      }
    }
  }

  // 5. Strict Class + Subject + Chapter Scope Check
  const fullCandidate: QuizQuestion = {
    id: q.id || 'temp-id',
    classNum: opts.classNum,
    subjectId: opts.subjectId,
    chapterId: opts.chapterId,
    difficulty: (q.difficulty as any) || 'Medium',
    category: q.category || 'Concept',
    question: prompt,
    options: (q.options as [string, string, string, string]) || ['', '', '', ''],
    correctIndex: (correctIdx as 0 | 1 | 2 | 3) || 0,
    explanation: String(q.explanation || '').trim(),
  };

  const scopeRes = validateQuestionScope(fullCandidate, {
    classNum: opts.classNum,
    subjectId: opts.subjectId,
    chapterIds: [opts.chapterId],
    targetChapters: opts.chapter ? [opts.chapter] : [],
  });
  if (!scopeRes.valid) {
    reasons.push(...scopeRes.reasons);
  }

  // 6. Deduplication against recent user history for this chapter
  if (Array.isArray(opts.recentQuestions) && opts.recentQuestions.length > 0) {
    for (const recentPrompt of opts.recentQuestions) {
      if (
        recentPrompt &&
        areQuestionsNearDuplicates(prompt, String(recentPrompt))
      ) {
        reasons.push('Question repeats or closely paraphrases a recently seen question');
        break;
      }
    }
  }

  // 7. Deduplication against already accepted questions in the current quiz batch
  if (Array.isArray(opts.acceptedBatch) && opts.acceptedBatch.length > 0) {
    for (const existing of opts.acceptedBatch) {
      if (
        areQuestionsNearDuplicates(
          prompt,
          existing.question
        )
      ) {
        reasons.push('Near-duplicate of another question in the same quiz batch');
        break;
      }
    }
  }

  return {
    valid: reasons.length === 0,
    reasons,
  };
}

/**
 * Builds a structured NCERT curriculum grounding summary from a ChapterData object
 * so Gemini generates questions strictly aligned with the selected chapter's real syllabus.
 */
export function buildChapterGroundingContext(chapter?: ChapterData | null): string {
  if (!chapter) return '';
  const lines: string[] = [];
  lines.push(`Chapter Number & Title: Chapter ${chapter.chapterNumber} — ${chapter.title}`);
  if (chapter.overview) {
    lines.push(`Overview: ${chapter.overview}`);
  }
  if (Array.isArray(chapter.topics) && chapter.topics.length > 0) {
    const topicSummaries = chapter.topics.slice(0, 8).map((t) => {
      const kps = (t.keyPoints || [])
        .filter((kp) => !hasBannedQuestionPhrases(kp, false))
        .slice(0, 3)
        .join('; ');
      return kps ? `${t.title} (${kps})` : t.title;
    });
    lines.push(`Core Syllabus Topics: ${topicSummaries.join(' | ')}`);
  }
  if (Array.isArray(chapter.definitions) && chapter.definitions.length > 0) {
    const defs = chapter.definitions
      .filter((d) => d.term && d.meaning && !hasBannedQuestionPhrases(d.meaning, false))
      .slice(0, 10)
      .map((d) => `${d.term}: ${d.meaning}`);
    if (defs.length > 0) {
      lines.push(`Key Definitions & Concepts: ${defs.join(' | ')}`);
    }
  }
  if (Array.isArray(chapter.formulas) && chapter.formulas.length > 0) {
    const forms = chapter.formulas
      .filter((f) => f.name && f.expression && !hasBannedQuestionPhrases(f.expression, false))
      .slice(0, 8)
      .map((f) => `${f.name}: ${f.expression} (${f.symbols || ''})`);
    if (forms.length > 0) {
      lines.push(`Formulas & Equations: ${forms.join(' | ')}`);
    }
  }
  if (Array.isArray(chapter.importantFacts) && chapter.importantFacts.length > 0) {
    const facts = chapter.importantFacts
      .filter((f) => !hasBannedQuestionPhrases(f, false))
      .slice(0, 6);
    if (facts.length > 0) {
      lines.push(`Important NCERT Facts: ${facts.join(' | ')}`);
    }
  }
  return lines.join('\n');
}
