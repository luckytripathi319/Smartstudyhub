export interface CalcResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/**
 * 1. Percentage Calculator
 */
export function calculatePercentageOf(percentStr: string, totalStr: string): CalcResult<{ result: number; formula: string }> {
  const p = Number(percentStr.trim());
  const t = Number(totalStr.trim());
  if (percentStr.trim() === '' || totalStr.trim() === '' || Number.isNaN(p) || Number.isNaN(t)) {
    return { ok: false, error: 'Please enter valid numeric values for both percentage and total.' };
  }
  const result = Number(((p / 100) * t).toFixed(4));
  return {
    ok: true,
    data: {
      result,
      formula: `(${p} / 100) × ${t} = ${result}`,
    },
  };
}

export function calculateWhatPercent(partStr: string, wholeStr: string): CalcResult<{ percentage: number; formula: string }> {
  const part = Number(partStr.trim());
  const whole = Number(wholeStr.trim());
  if (partStr.trim() === '' || wholeStr.trim() === '' || Number.isNaN(part) || Number.isNaN(whole)) {
    return { ok: false, error: 'Please enter valid numbers for obtained marks/part and total/whole.' };
  }
  if (whole === 0) {
    return { ok: false, error: 'Total / whole value cannot be zero (division by zero).' };
  }
  const percentage = Number(((part / whole) * 100).toFixed(2));
  return {
    ok: true,
    data: {
      percentage,
      formula: `(${part} ÷ ${whole}) × 100 = ${percentage}%`,
    },
  };
}

export function calculatePercentageChange(fromStr: string, toStr: string): CalcResult<{ changePercent: number; direction: 'Increase' | 'Decrease' | 'No Change'; formula: string }> {
  const fromVal = Number(fromStr.trim());
  const toVal = Number(toStr.trim());
  if (fromStr.trim() === '' || toStr.trim() === '' || Number.isNaN(fromVal) || Number.isNaN(toVal)) {
    return { ok: false, error: 'Please enter valid initial and final numbers.' };
  }
  if (fromVal === 0) {
    return { ok: false, error: 'Initial value cannot be zero when calculating percentage change.' };
  }
  const diff = toVal - fromVal;
  const changePercent = Number(((Math.abs(diff) / Math.abs(fromVal)) * 100).toFixed(2));
  const direction = diff > 0 ? 'Increase' : diff < 0 ? 'Decrease' : 'No Change';
  return {
    ok: true,
    data: {
      changePercent,
      direction,
      formula: `((${toVal} - ${fromVal}) ÷ |${fromVal}|) × 100 = ${diff >= 0 ? '+' : '-'}${changePercent}%`,
    },
  };
}

/**
 * 2. Subject Marks & Average Calculator
 */
export interface SubjectMarkInput {
  subject: string;
  obtained: number;
  maxMarks: number;
}

export interface MarksSummaryResult {
  totalObtained: number;
  totalMax: number;
  overallPercentage: number;
  averageObtained: number;
  highestSubject: string;
  lowestSubject: string;
  gradeBand: string;
}

export function calculateMarksSummary(entries: SubjectMarkInput[]): CalcResult<MarksSummaryResult> {
  if (!entries || entries.length === 0) {
    return { ok: false, error: 'Add at least one subject with marks to calculate your summary.' };
  }

  for (const item of entries) {
    if (!item.subject.trim()) {
      return { ok: false, error: 'Every subject row must have a subject name.' };
    }
    if (Number.isNaN(item.obtained) || Number.isNaN(item.maxMarks)) {
      return { ok: false, error: `Invalid numeric marks entered for "${item.subject}".` };
    }
    if (item.maxMarks <= 0) {
      return { ok: false, error: `Maximum marks for "${item.subject}" must be greater than 0.` };
    }
    if (item.obtained < 0) {
      return { ok: false, error: `Obtained marks for "${item.subject}" cannot be negative.` };
    }
    if (item.obtained > item.maxMarks) {
      return { ok: false, error: `Obtained marks (${item.obtained}) cannot exceed maximum marks (${item.maxMarks}) in "${item.subject}".` };
    }
  }

  const totalObtained = Number(entries.reduce((acc, e) => acc + e.obtained, 0).toFixed(2));
  const totalMax = Number(entries.reduce((acc, e) => acc + e.maxMarks, 0).toFixed(2));
  const overallPercentage = Number(((totalObtained / totalMax) * 100).toFixed(2));
  const averageObtained = Number((totalObtained / entries.length).toFixed(2));

  const sortedByRatio = [...entries].sort((a, b) => b.obtained / b.maxMarks - a.obtained / a.maxMarks);
  const highestSubject = `${sortedByRatio[0].subject} (${((sortedByRatio[0].obtained / sortedByRatio[0].maxMarks) * 100).toFixed(1)}%)`;
  const lowestSubject = `${sortedByRatio[sortedByRatio.length - 1].subject} (${((sortedByRatio[sortedByRatio.length - 1].obtained / sortedByRatio[sortedByRatio.length - 1].maxMarks) * 100).toFixed(1)}%)`;

  let gradeBand = 'Needs Improvement';
  if (overallPercentage >= 91) gradeBand = 'A1 (Outstanding)';
  else if (overallPercentage >= 81) gradeBand = 'A2 (Excellent)';
  else if (overallPercentage >= 71) gradeBand = 'B1 (Very Good)';
  else if (overallPercentage >= 61) gradeBand = 'B2 (Good)';
  else if (overallPercentage >= 51) gradeBand = 'C1 (Satisfactory)';
  else if (overallPercentage >= 41) gradeBand = 'C2 (Acceptable)';
  else if (overallPercentage >= 33) gradeBand = 'D (Pass)';
  else gradeBand = 'E (Below Pass Threshold)';

  return {
    ok: true,
    data: {
      totalObtained,
      totalMax,
      overallPercentage,
      averageObtained,
      highestSubject,
      lowestSubject,
      gradeBand,
    },
  };
}

/**
 * 3. Target Marks Calculator
 */
export interface TargetMarksOutput {
  requiredMarks: number;
  requiredPercentageInRemaining: number;
  achievable: boolean;
  message: string;
  formulaUsed: string;
}

export function calculateTargetMarks(
  currentObtainedStr: string,
  currentMaxStr: string,
  remainingMaxStr: string,
  targetOverallPercentStr: string
): CalcResult<TargetMarksOutput> {
  const currentObtained = Number(currentObtainedStr.trim());
  const currentMax = Number(currentMaxStr.trim());
  const remainingMax = Number(remainingMaxStr.trim());
  const targetPercent = Number(targetOverallPercentStr.trim());

  if (
    currentObtainedStr.trim() === '' ||
    currentMaxStr.trim() === '' ||
    remainingMaxStr.trim() === '' ||
    targetOverallPercentStr.trim() === '' ||
    Number.isNaN(currentObtained) ||
    Number.isNaN(currentMax) ||
    Number.isNaN(remainingMax) ||
    Number.isNaN(targetPercent)
  ) {
    return { ok: false, error: 'Please fill in all four numeric fields.' };
  }

  if (currentMax < 0 || remainingMax <= 0) {
    return { ok: false, error: 'Remaining maximum marks must be greater than zero, and completed max marks cannot be negative.' };
  }
  if (currentObtained < 0 || currentObtained > currentMax) {
    return { ok: false, error: 'Current obtained marks must be between 0 and completed maximum marks.' };
  }
  if (targetPercent <= 0 || targetPercent > 100) {
    return { ok: false, error: 'Target overall percentage must be between 0.1% and 100%.' };
  }

  const totalMax = currentMax + remainingMax;
  const totalRequiredMarks = (targetPercent / 100) * totalMax;
  const requiredMarks = Number((totalRequiredMarks - currentObtained).toFixed(2));
  const requiredPercentageInRemaining = Number(((requiredMarks / remainingMax) * 100).toFixed(2));

  const formulaUsed = `Required = (${targetPercent}% of ${totalMax}) - ${currentObtained} = ${totalRequiredMarks.toFixed(2)} - ${currentObtained} = ${requiredMarks}`;

  if (requiredMarks <= 0) {
    return {
      ok: true,
      data: {
        requiredMarks: 0,
        requiredPercentageInRemaining: 0,
        achievable: true,
        message: 'You have already secured enough marks to reach this target!',
        formulaUsed,
      },
    };
  }

  if (requiredMarks > remainingMax) {
    return {
      ok: true,
      data: {
        requiredMarks,
        requiredPercentageInRemaining,
        achievable: false,
        message: `Target requires ${requiredMarks} out of ${remainingMax} (${requiredPercentageInRemaining}%), which exceeds 100% of remaining marks.`,
        formulaUsed,
      },
    };
  }

  return {
    ok: true,
    data: {
      requiredMarks,
      requiredPercentageInRemaining,
      achievable: true,
      message: `You need ${requiredMarks} out of ${remainingMax} (${requiredPercentageInRemaining}%) in your remaining assessments.`,
      formulaUsed,
    },
  };
}

/**
 * 4. Unit Converter
 */
export type UnitCategory = 'Length' | 'Mass' | 'Temperature' | 'Time' | 'Area';

const UNIT_FACTORS_TO_BASE: Record<Exclude<UnitCategory, 'Temperature'>, Record<string, number>> = {
  Length: {
    Millimetre: 0.001,
    Centimetre: 0.01,
    Metre: 1,
    Kilometre: 1000,
    Inch: 0.0254,
    Foot: 0.3048,
  },
  Mass: {
    Milligram: 0.001,
    Gram: 1,
    Kilogram: 1000,
    MetricTon: 1000000,
    Pound: 453.59237,
  },
  Time: {
    Second: 1,
    Minute: 60,
    Hour: 3600,
    Day: 86400,
  },
  Area: {
    'Sq Centimetre': 0.0001,
    'Sq Metre': 1,
    Hectare: 10000,
    'Sq Kilometre': 1000000,
  },
};

export function getUnitsForCategory(category: UnitCategory): string[] {
  if (category === 'Temperature') {
    return ['Celsius', 'Fahrenheit', 'Kelvin'];
  }
  return Object.keys(UNIT_FACTORS_TO_BASE[category]);
}

export function convertUnitValue(
  valueStr: string,
  category: UnitCategory,
  fromUnit: string,
  toUnit: string
): CalcResult<{ converted: number; explanation: string }> {
  const val = Number(valueStr.trim());
  if (valueStr.trim() === '' || Number.isNaN(val)) {
    return { ok: false, error: 'Please enter a valid number to convert.' };
  }

  if (category === 'Temperature') {
    let celsius = val;
    if (fromUnit === 'Fahrenheit') celsius = ((val - 32) * 5) / 9;
    else if (fromUnit === 'Kelvin') celsius = val - 273.15;

    if (celsius < -273.15) {
      return { ok: false, error: 'Temperature cannot be below absolute zero (-273.15 °C / 0 K).' };
    }

    let out = celsius;
    if (toUnit === 'Fahrenheit') out = (celsius * 9) / 5 + 32;
    else if (toUnit === 'Kelvin') out = celsius + 273.15;

    const converted = Number(out.toFixed(4));
    return {
      ok: true,
      data: {
        converted,
        explanation: `${val} ${fromUnit} = ${converted} ${toUnit}`,
      },
    };
  }

  const table = UNIT_FACTORS_TO_BASE[category];
  const fromFactor = table[fromUnit];
  const toFactor = table[toUnit];
  if (!fromFactor || !toFactor) {
    return { ok: false, error: 'Unsupported unit selection.' };
  }

  const baseValue = val * fromFactor;
  const converted = Number((baseValue / toFactor).toFixed(6));
  return {
    ok: true,
    data: {
      converted,
      explanation: `${val} ${fromUnit} × (${fromFactor} ÷ ${toFactor}) = ${converted} ${toUnit}`,
    },
  };
}

/**
 * 5. Word & Character Counter
 */
export interface WordCountMetrics {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
}

export function analyzeTextMetrics(text: string): WordCountMetrics {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      words: 0,
      charactersWithSpaces: text.length,
      charactersWithoutSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const charactersWithSpaces = text.length;
  const charactersWithoutSpaces = text.replace(/\s/g, '').length;
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 180));

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
  };
}

/**
 * 6. Quiz Scoring Helper
 */
export function evaluateQuizSubmission(
  questions: { id: string; correctIndex: number }[],
  selectedAnswers: Record<string, number | null>
) {
  let correctCount = 0;
  const details = questions.map((q) => {
    const selectedIndex = selectedAnswers[q.id] ?? null;
    const isCorrect = selectedIndex !== null && selectedIndex === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const totalQuestions = questions.length;
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    correctCount,
    scorePercent,
    details,
  };
}
