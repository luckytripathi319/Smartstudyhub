import {
  ChapterData,
  DefinitionItem,
  FormulaItem,
  TopicSection,
} from '../types/study';

export interface StructuredBulletNote {
  label: string;
  point: string;
}

export interface StructuredTopicNotes {
  topicNumberLabel: string;
  cleanTopicTitle: string;
  aboutTopicBullets: StructuredBulletNote[];
  stepByStepMechanism: string[];
  relevantFormulas: FormulaItem[];
  relevantDefinitions: DefinitionItem[];
  realWorldAndCauseEffect: StructuredBulletNote[];
  examTakeaways: string[];
}

const BULLET_LABELS = [
  'Core Definition & Scope',
  'Governing Principle',
  'Step-by-Step Mechanism',
  'Real-World Application',
  'Cause & Effect Relation',
  'Comparison & Distinction',
  'CBSE Exam Strategy',
  'Key Concept Point',
];

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  '₊': '+',
  '₋': '-',
  '₌': '=',
  '₍': '(',
  '₎': ')',
  'ₐ': 'a',
  'ₑ': 'e',
  'ₒ': 'o',
  'ₓ': 'x',
  'ₕ': 'h',
  'ₖ': 'k',
  'ₗ': 'l',
  'ₘ': 'm',
  'ₙ': 'n',
  'ₚ': 'p',
  'ₛ': 's',
  'ₜ': 't',
  'ᵢ': 'i',
  'ⱼ': 'j',
};

const SUBSCRIPT_REGEX =
  /([A-Za-z])([₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼ]+)/g;

export function formatMathNotation(input: string): string {
  if (!input) return input;
  const converted = input.replace(SUBSCRIPT_REGEX, (_match, base, subs) => {
    const asciiSub = Array.from(subs as string)
      .map((ch) => SUBSCRIPT_MAP[ch] ?? ch)
      .join('');
    return asciiSub.length > 1 ? `${base}_{${asciiSub}}` : `${base}_${asciiSub}`;
  });
  return Array.from(converted)
    .map((ch) => SUBSCRIPT_MAP[ch] ?? ch)
    .join('');
}

/**
 * Splits dense textbook paragraphs into clean, scannable, single-idea study note bullets
 * with clear semantic labels so notes read like structured classroom notes rather than a book paragraph.
 */
export function formatTopicIntoStructuredNotes(
  topic: TopicSection,
  chapter: ChapterData,
  topicIndex: number
): StructuredTopicNotes {
  const rawTitle = topic.title.trim();
  const numMatch = rawTitle.match(/^(\d+\.\d+|\d+\.)\s*(.*)$/);
  const topicNumberLabel = numMatch
    ? `Topic ${numMatch[1].replace(/\.$/, '')}`
    : `Topic ${chapter.chapterNumber}.${topicIndex + 1}`;
  const cleanTopicTitle = numMatch && numMatch[2] ? numMatch[2] : rawTitle;

  const aboutTopicBullets: StructuredBulletNote[] = [];
  const stepByStepMechanism: string[] = [];
  const realWorldAndCauseEffect: StructuredBulletNote[] = [];

  topic.explanation.forEach((para, idx) => {
    const trimmed = para.trim();
    if (!trimmed) return;

    // Check if the paragraph starts with a known lead-in label like "Core Concept Overview:" or "Step-by-Step Mechanism:"
    const colonIdx = trimmed.indexOf(':');
    let explicitLabel = '';
    let bodyText = trimmed;

    if (colonIdx > 2 && colonIdx < 65) {
      explicitLabel = trimmed.slice(0, colonIdx).trim();
      bodyText = trimmed.slice(colonIdx + 1).trim();
    } else {
      explicitLabel = BULLET_LABELS[idx % BULLET_LABELS.length];
    }

    // Split multi-sentence paragraphs into crisp 1-2 sentence study bullets
    const sentences = bodyText
      .split(/(?<=[.?!])\s+(?=[A-Z0-9(])/)
      .map((s) => s.trim())
      .filter(Boolean);

    const lowerLabel = explicitLabel.toLowerCase();

    if (
      lowerLabel.includes('mechanism') ||
      lowerLabel.includes('process') ||
      lowerLabel.includes('stage') ||
      lowerLabel.includes('step')
    ) {
      sentences.forEach((sent) => {
        stepByStepMechanism.push(sent);
      });
      aboutTopicBullets.push({
        label: explicitLabel,
        point: sentences[0] || bodyText,
      });
    } else if (
      lowerLabel.includes('real-world') ||
      lowerLabel.includes('application') ||
      lowerLabel.includes('cause') ||
      lowerLabel.includes('effect') ||
      lowerLabel.includes('comparative')
    ) {
      realWorldAndCauseEffect.push({
        label: explicitLabel,
        point: sentences.slice(0, 2).join(' '),
      });
      if (sentences.length > 2) {
        aboutTopicBullets.push({
          label: `${explicitLabel} (Detail)`,
          point: sentences.slice(2).join(' '),
        });
      }
    } else {
      // Group into concise 1-2 sentence bullet notes so no bullet looks like a long book paragraph
      for (let i = 0; i < sentences.length; i += 2) {
        const chunk = sentences.slice(i, i + 2).join(' ');
        const subLabel =
          i === 0
            ? explicitLabel
            : i === 2
            ? 'Key Property & Rule'
            : 'Important Detail';
        aboutTopicBullets.push({
          label: subLabel,
          point: chunk,
        });
      }
    }
  });

  // Match formulas relevant to this topic (or assign chapter formulas cyclically so every topic surfaces key formulas/rules)
  const topicKeywords = cleanTopicTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

  let relevantFormulas = chapter.formulas.filter((f) => {
    const hay = `${f.name} ${f.expression} ${f.symbols}`.toLowerCase();
    return topicKeywords.some((kw) => hay.includes(kw));
  });

  if (relevantFormulas.length === 0 && chapter.formulas.length > 0) {
    relevantFormulas = [
      chapter.formulas[topicIndex % chapter.formulas.length],
    ];
  }

  let relevantDefinitions = chapter.definitions.filter((d) => {
    const hay = `${d.term} ${d.meaning}`.toLowerCase();
    return topicKeywords.some((kw) => hay.includes(kw));
  });

  if (relevantDefinitions.length === 0 && chapter.definitions.length > 0) {
    relevantDefinitions = [
      chapter.definitions[topicIndex % chapter.definitions.length],
    ];
  }

  return {
    topicNumberLabel,
    cleanTopicTitle,
    aboutTopicBullets,
    stepByStepMechanism,
    relevantFormulas,
    relevantDefinitions,
    realWorldAndCauseEffect,
    examTakeaways: topic.keyPoints,
  };
}
