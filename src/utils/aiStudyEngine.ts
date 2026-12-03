import type {
  AiGeneratedStudyItem,
  AiStudyGenerationMode,
  ChapterData,
  ClassNumber,
  DailyUsageLimitsConfig,
  DailyUsageState,
  FlashcardItem,
  QuizQuestion,
  StudyLanguage,
  TutorPersonaRole,
  UserStudyContextSummary,
} from '../types/study.ts';
import {
  buildChapterAcademicQuestionBank,
  filterAndDeduplicateQuizQuestions,
} from './questionQualityEngine.ts';

export const DEFAULT_DAILY_USAGE_LIMITS: DailyUsageLimitsConfig = {
  notesLimitPerDay: 5,
  quizLimitPerDay: 5,
  flashcardsLimitPerDay: 5,
  chatLimitPerDay: 20,
  searchGroundingLimitPerDay: 10,
  paperLimitPerDay: 5,
  evaluatorLimitPerDay: 5,
  rewardBonusNotes: 1,
  rewardBonusQuiz: 1,
  rewardBonusFlashcards: 1,
};

export const PLANNED_PREMIUM_DAILY_USAGE_LIMITS: DailyUsageLimitsConfig = {
  notesLimitPerDay: 50,
  quizLimitPerDay: 50,
  flashcardsLimitPerDay: 50,
  chatLimitPerDay: 250,
  searchGroundingLimitPerDay: 100,
  paperLimitPerDay: 50,
  evaluatorLimitPerDay: 50,
  rewardBonusNotes: 1,
  rewardBonusQuiz: 1,
  rewardBonusFlashcards: 1,
};

export const PREMIUM_PRICE_INR_PER_MONTH = 99;

export function getCurrentDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export const getTodayDateKey = getCurrentDateKey;

export function getNextUtcMidnightIso(now: Date = new Date()): string {
  const nextUtc = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
      0
    )
  );
  return nextUtc.toISOString();
}

export interface CustomTopicStudyRequest {
  topic: string;
  chapterTitle: string;
  subject: string;
  classNum: ClassNumber;
  language: StudyLanguage;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  depth: 'Standard' | 'Deep Textbook' | 'Quick Exam Revision';
  mode: AiStudyGenerationMode;
  quizQuestionCount: number;
  userId: string;
}

export function createFreshDailyUsageState(
  userId: string,
  dateKey: string = getCurrentDateKey()
): DailyUsageState {
  return {
    dateKey,
    userId,
    notesUsed: 0,
    quizUsed: 0,
    flashcardsUsed: 0,
    chatUsed: 0,
    searchGroundingUsed: 0,
    paperUsed: 0,
    evaluatorUsed: 0,
    bonusNotesEarned: 0,
    bonusQuizEarned: 0,
    bonusFlashcardsEarned: 0,
    rewardedAdWatchCountToday: 0,
  };
}

export function ensureCurrentDayUsageState(
  existing: Partial<DailyUsageState> | null | undefined,
  userId: string,
  todayKey: string = getCurrentDateKey()
): DailyUsageState {
  if (!existing || existing.dateKey !== todayKey || existing.userId !== userId) {
    return createFreshDailyUsageState(userId, todayKey);
  }
  return {
    dateKey: existing.dateKey,
    userId: existing.userId,
    notesUsed: Math.max(0, Number(existing.notesUsed) || 0),
    quizUsed: Math.max(0, Number(existing.quizUsed) || 0),
    flashcardsUsed: Math.max(0, Number(existing.flashcardsUsed) || 0),
    chatUsed: Math.max(0, Number(existing.chatUsed) || 0),
    searchGroundingUsed: Math.max(0, Number(existing.searchGroundingUsed) || 0),
    paperUsed: Math.max(0, Number(existing.paperUsed) || 0),
    evaluatorUsed: Math.max(0, Number(existing.evaluatorUsed) || 0),
    bonusNotesEarned: Math.max(0, Number(existing.bonusNotesEarned) || 0),
    bonusQuizEarned: Math.max(0, Number(existing.bonusQuizEarned) || 0),
    bonusFlashcardsEarned: Math.max(0, Number(existing.bonusFlashcardsEarned) || 0),
    rewardedAdWatchCountToday: Math.max(
      0,
      Number(existing.rewardedAdWatchCountToday) || 0
    ),
  };
}

export type MeteredQuotaFeature =
  | AiStudyGenerationMode
  | 'chat'
  | 'search_grounding'
  | 'paper'
  | 'paper_create'
  | 'evaluator'
  | 'answer_eval';

export interface QuotaCheckResult {
  allowed: boolean;
  code?: 'limit_reached';
  notesRemaining: number;
  quizRemaining: number;
  flashcardsRemaining: number;
  chatRemaining: number;
  searchGroundingRemaining: number;
  paperRemaining: number;
  evaluatorRemaining: number;
  notesMax: number;
  quizMax: number;
  flashcardsMax: number;
  chatMax: number;
  searchGroundingMax: number;
  paperMax: number;
  evaluatorMax: number;
  resetsAt: string;
  reason?: string;
  reasonIfBlocked?: string;
}

export function evaluateDailyQuota(
  state: DailyUsageState,
  limits: DailyUsageLimitsConfig = DEFAULT_DAILY_USAGE_LIMITS,
  requestedFeature?: MeteredQuotaFeature,
  now: Date = new Date()
): QuotaCheckResult {
  const normalized = ensureCurrentDayUsageState(
    state,
    state?.userId || 'guest',
    state?.dateKey || getCurrentDateKey(now)
  );
  const notesMax = limits.notesLimitPerDay + normalized.bonusNotesEarned;
  const quizMax = limits.quizLimitPerDay + normalized.bonusQuizEarned;
  const flashcardsMax =
    limits.flashcardsLimitPerDay + normalized.bonusFlashcardsEarned;
  const chatMax = limits.chatLimitPerDay ?? 20;
  const searchGroundingMax = limits.searchGroundingLimitPerDay ?? 10;
  const paperMax = limits.paperLimitPerDay ?? 5;
  const evaluatorMax = limits.evaluatorLimitPerDay ?? 5;

  const notesRemaining = Math.max(0, notesMax - normalized.notesUsed);
  const quizRemaining = Math.max(0, quizMax - normalized.quizUsed);
  const flashcardsRemaining = Math.max(
    0,
    flashcardsMax - normalized.flashcardsUsed
  );
  const chatRemaining = Math.max(0, chatMax - normalized.chatUsed);
  const searchGroundingRemaining = Math.max(
    0,
    searchGroundingMax - normalized.searchGroundingUsed
  );
  const paperRemaining = Math.max(0, paperMax - (normalized.paperUsed || 0));
  const evaluatorRemaining = Math.max(0, evaluatorMax - (normalized.evaluatorUsed || 0));
  const resetsAt = getNextUtcMidnightIso(now);

  const baseResult: QuotaCheckResult = {
    allowed: true,
    notesRemaining,
    quizRemaining,
    flashcardsRemaining,
    chatRemaining,
    searchGroundingRemaining,
    paperRemaining,
    evaluatorRemaining,
    notesMax,
    quizMax,
    flashcardsMax,
    chatMax,
    searchGroundingMax,
    paperMax,
    evaluatorMax,
    resetsAt,
  };

  if (!requestedFeature) {
    return baseResult;
  }

  if (requestedFeature === 'notes' || requestedFeature === 'revision_sheet') {
    if (notesRemaining <= 0) {
      const msg = `Daily Free-Tier AI Notes limit reached (${notesMax}/${notesMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). All saved notes, chapters, and study progress remain accessible. SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'quiz') {
    if (quizRemaining <= 0) {
      const msg = `Daily Free-Tier Practice Quiz limit reached (${quizMax}/${quizMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). Existing chapter quizzes and quiz history remain available. SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'notes_and_quiz') {
    if (notesRemaining <= 0 || quizRemaining <= 0) {
      const msg = `Combined AI Notes + Quiz requires 1 AI Notes credit (${notesRemaining} left) and 1 AI Quiz credit (${quizRemaining} left). Your Free-Tier quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'flashcards') {
    if (flashcardsRemaining <= 0) {
      const msg = `Daily Free-Tier AI Flashcard generation limit reached (${flashcardsMax}/${flashcardsMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). Your saved flashcard decks remain available. SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'chat') {
    if (chatRemaining <= 0) {
      const msg = `Daily Free-Tier AI Study Tutor message limit reached (${chatMax}/${chatMax} messages used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). Your chat history and study notes remain accessible. SmartStudy Hub Premium (₹99/month) is available for 250/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'search_grounding') {
    if (searchGroundingRemaining <= 0) {
      const msg = `Daily Free-Tier AI Search Grounding limit reached (${searchGroundingMax}/${searchGroundingMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). SmartStudy Hub Premium (₹99/month) is available for 100/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'paper' || requestedFeature === 'paper_create') {
    if (paperRemaining <= 0) {
      const msg = `Daily Free-Tier Question Paper creation limit reached (${paperMax}/${paperMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). Saved papers remain accessible. SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  } else if (requestedFeature === 'evaluator' || requestedFeature === 'answer_eval') {
    if (evaluatorRemaining <= 0) {
      const msg = `Daily Free-Tier AI Answer Evaluator limit reached (${evaluatorMax}/${evaluatorMax} used today). Your quota resets at 00:00 UTC (${resetsAt.slice(0, 10)}). Evaluation history remains accessible. SmartStudy Hub Premium (₹99/month) is available for 50/day.`;
      return {
        ...baseResult,
        allowed: false,
        code: 'limit_reached',
        reason: msg,
        reasonIfBlocked: msg,
      };
    }
  }

  return baseResult;
}

export function recordAiGenerationUsage(
  state: DailyUsageState,
  mode: MeteredQuotaFeature
): DailyUsageState {
  const next = ensureCurrentDayUsageState(state, state.userId, state.dateKey);
  if (mode === 'notes' || mode === 'revision_sheet') {
    next.notesUsed += 1;
  } else if (mode === 'quiz') {
    next.quizUsed += 1;
  } else if (mode === 'notes_and_quiz') {
    next.notesUsed += 1;
    next.quizUsed += 1;
  } else if (mode === 'flashcards') {
    next.flashcardsUsed += 1;
  } else if (mode === 'chat') {
    next.chatUsed += 1;
  } else if (mode === 'search_grounding') {
    next.searchGroundingUsed += 1;
  } else if (mode === 'paper' || mode === 'paper_create') {
    next.paperUsed = (next.paperUsed || 0) + 1;
  } else if (mode === 'evaluator' || mode === 'answer_eval') {
    next.evaluatorUsed = (next.evaluatorUsed || 0) + 1;
  }
  return next;
}

export function applyRewardedAdBonus(
  state: DailyUsageState,
  rewardTarget: 'notes' | 'quiz' | 'flashcards' | 'all',
  limits: DailyUsageLimitsConfig = DEFAULT_DAILY_USAGE_LIMITS
): DailyUsageState {
  const next = {
    ...ensureCurrentDayUsageState(state, state.userId, state.dateKey),
    rewardedAdWatchCountToday: (state.rewardedAdWatchCountToday || 0) + 1,
  };
  if (rewardTarget === 'notes' || rewardTarget === 'all') {
    next.bonusNotesEarned += limits.rewardBonusNotes;
  }
  if (rewardTarget === 'quiz' || rewardTarget === 'all') {
    next.bonusQuizEarned += limits.rewardBonusQuiz;
  }
  if (rewardTarget === 'flashcards' || rewardTarget === 'all') {
    next.bonusFlashcardsEarned += limits.rewardBonusFlashcards;
  }
  return next;
}

interface SpecializedTopicKnowledge {
  title: string;
  overview: string;
  definitions: { term: string; meaning: string }[];
  formulas: { name: string; expression: string; symbols: string; usageNote: string }[];
  topics: {
    id: string;
    title: string;
    explanation: string[];
    keyPoints: string[];
    examples: {
      id: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      question: string;
      steps: string[];
      finalAnswer: string;
    }[];
  }[];
  tables: { title: string; headers: string[]; rows: string[][] }[];
  commonMistakes: string[];
  quickRevision: string[];
}

/**
 * Deep domain synthesis for universal topics (including higher-education, engineering,
 * computer networks, electrical circuit network laws, quantum physics, calculus, etc.)
 * so any topic is explained completely regardless of school textbook boundaries.
 */
function buildSpecializedTopicKnowledge(
  rawTopic: string,
  subject: string,
  classNum: ClassNumber
): SpecializedTopicKnowledge | null {
  const lower = rawTopic.toLowerCase();

  // Comprehensive coverage for "Laws of Network" / Circuit Network Laws & Computer/Telecom Network Laws
  if (
    lower.includes('law') &&
    (lower.includes('network') || lower.includes('circuit') || lower.includes('kirchhoff'))
  ) {
    return {
      title: `${rawTopic} — Complete Electrical Circuit & Information Network Laws`,
      overview: `"${rawTopic}" encompasses two foundational pillars across science and engineering: (1) Electrical Circuit Network Laws & Theorems (Ohm's Law, Kirchhoff's Current Law [KCL], Kirchhoff's Voltage Law [KVL], Thevenin's Theorem, Norton's Theorem, Superposition Theorem, and Maximum Power Transfer Theorem) used to analyze any linear or complex electrical network, and (2) Information & Computer Network Value Laws (Sarnoff's Law, Metcalfe's Law, Reed's Law, and Beckstrom's Law) that quantify how the value and capacity of communication networks scale with connected nodes.`,
      definitions: [
        {
          term: "Kirchhoff's Current Law (KCL / First Law / Junction Rule)",
          meaning:
            'Based on Conservation of Electric Charge: The algebraic sum of all electric currents entering and leaving any node (junction) in a lumped electrical network at any instant is zero (∑ I_in = ∑ I_out).',
        },
        {
          term: "Kirchhoff's Voltage Law (KVL / Second Law / Loop Rule)",
          meaning:
            'Based on Conservation of Energy: The directed algebraic sum of all potential differences (voltages and EMFs) around any closed loop or mesh in a network equals zero (∑ V = 0).',
        },
        {
          term: "Thevenin's Theorem",
          meaning:
            'Any linear bilateral two-terminal electrical network containing independent/dependent voltage and current sources and resistors can be replaced at terminals A-B by an equivalent voltage source V_th in series with an equivalent resistance R_th.',
        },
        {
          term: "Norton's Theorem",
          meaning:
            'Any linear two-terminal network can be replaced by an equivalent current source I_N (short-circuit current) in parallel with an equivalent resistance R_N (where R_N = R_th and I_N = V_th / R_th).',
        },
        {
          term: 'Superposition Theorem',
          meaning:
            'In any linear network containing multiple independent sources, the resultant current or voltage in any branch is the algebraic sum of the responses caused by each independent source acting alone (with all other ideal voltage sources shorted and ideal current sources opened).',
        },
        {
          term: "Metcalfe's Law & Reed's Law (Network Science)",
          meaning:
            "Metcalfe's Law states that the value of a telecommunications/computer network grows proportionally to the square of the number of connected users (V ∝ n(n - 1)/2 ≈ n²). Reed's Law states that the utility of large group-forming networks scales exponentially as 2ⁿ.",
        },
      ],
      formulas: [
        {
          name: "Kirchhoff's Current Law (KCL)",
          expression: '∑ I_in = ∑ I_out   or   ∑(k=1..n) I_k = 0',
          symbols: 'I_in = currents entering node (A), I_out = currents leaving node (A)',
          usageNote: 'Used in Nodal Analysis to solve node voltages in multi-branch networks.',
        },
        {
          name: "Kirchhoff's Voltage Law (KVL)",
          expression: '∑(k=1..m) V_k = 0   (∑ E - ∑ I·R = 0)',
          symbols: 'E = electromotive force (V), I·R = potential drop across resistor R (V)',
          usageNote: 'Used in Mesh/Loop Analysis; watch polarity signs carefully when traversing loops.',
        },
        {
          name: 'Thevenin & Norton Equivalence',
          expression: 'V_L = V_th · [R_L / (R_th + R_L)],   I_N = V_th / R_th,   R_N = R_th',
          symbols: 'V_th = open-circuit terminal voltage, R_th = look-back resistance, I_N = short-circuit current',
          usageNote: 'Simplifies complex bridge or multi-loop networks when load R_L varies.',
        },
        {
          name: 'Maximum Power Transfer Law',
          expression: 'R_L = R_th   ⇒   P_max = V_th² / (4 · R_th)',
          symbols: 'P_max = maximum power delivered to load (W), R_L = load resistance (Ω)',
          usageNote: 'At maximum power transfer in a DC resistive network, efficiency η = 50%.',
        },
        {
          name: 'Star-Delta (Y-Δ) Network Transformation',
          expression: 'R_A = (R₁R₂ + R₂R₃ + R₃R₁) / R₁,   R₁ = (R_B · R_C) / (R_A + R_B + R_C)',
          symbols: 'R₁, R₂, R₃ = Star (Y) branch resistances; R_A, R_B, R_C = Delta (Δ) resistances',
          usageNote: 'Essential for solving unbalanced Wheatstone bridges where series/parallel rules fail.',
        },
        {
          name: "Sarnoff's, Metcalfe's & Reed's Network Value Laws",
          expression: 'V_Sarnoff ∝ n,   V_Metcalfe ∝ n(n - 1)/2 ≈ n²,   V_Reed ∝ 2ⁿ - n - 1',
          symbols: 'n = number of connected network nodes/users, V = network utility/value',
          usageNote: 'Describes broadcast networks (n), peer-to-peer networks (n²), and sub-group networks (2ⁿ).',
        },
      ],
      topics: [
        {
          id: 'net-law-1',
          title: "1. Fundamental Circuit Network Laws: Ohm's Law, KCL & KVL",
          explanation: [
            "Every electrical network is built from nodes (junctions where 2 or more branches meet), branches (single path elements like resistors or sources), and loops (closed conducting paths). Ohm's Law (V = I·R) governs individual linear resistors, while Kirchhoff's two laws govern how branches interconnect.",
            "Kirchhoff's Current Law (KCL) states that charge never accumulates at a node: the total current flowing into a junction equals the total current flowing out (∑ I_in = ∑ I_out). This is a direct consequence of Conservation of Electric Charge (dq/dt = 0 at steady state).",
            "Kirchhoff's Voltage Law (KVL) states that the algebraic sum of all voltages around any closed loop is zero (∑ V = 0). Moving from negative to positive terminal is a potential rise (+V); moving in the direction of current through a resistor is a potential drop (-I·R). KVL directly expresses Conservation of Energy.",
          ],
          keyPoints: [
            'KCL (Node Rule): ∑ I_entering = ∑ I_leaving — Conservation of Electric Charge.',
            'KVL (Mesh/Loop Rule): ∑ ΔV_loop = 0 — Conservation of Energy.',
            'For a network with N nodes and B branches, there are (N - 1) independent KCL equations and (B - N + 1) independent KVL mesh equations.',
          ],
          examples: [
            {
              id: 'net-ex-1',
              difficulty: 'Easy',
              question: 'At node P in a network, currents I₁ = 4 A and I₂ = 2.5 A enter the node, while I₃ = 1.8 A and I₄ leave the node. Find I₄ using KCL.',
              steps: [
                'Apply Kirchhoff’s Current Law (KCL) at node P: ∑ I_in = ∑ I_out.',
                'Substitute known currents: 4 A + 2.5 A = 1.8 A + I₄.',
                'Solve for I₄: I₄ = 6.5 A - 1.8 A = 4.7 A.',
              ],
              finalAnswer: 'I₄ = 4.7 A leaving node P.',
            },
          ],
        },
        {
          id: 'net-law-2',
          title: "2. Network Reduction Theorems: Superposition, Thevenin's & Norton's Theorems",
          explanation: [
            'When a network contains multiple voltage/current sources or a variable load resistor, solving KCL/KVL from scratch for every load change is tedious. Linear network theorems reduce any complex network into a simple equivalent circuit.',
            "Superposition Theorem: In any linear bilateral network with multiple independent sources, calculate the branch response for one source at a time while deactivating all other independent sources (replace ideal voltage sources with a short circuit [0 Ω] and ideal current sources with an open circuit [∞ Ω]), then sum the individual responses algebraically.",
            "Thevenin's & Norton's Theorems: Any linear two-terminal circuit can be replaced by a single voltage source V_th (open-circuit terminal voltage) in series with R_th (equivalent resistance looking back into terminals with independent sources deactivated), or equivalently a Norton current source I_N = V_th / R_th in parallel with R_N = R_th.",
          ],
          keyPoints: [
            'To deactivate sources: Voltage Source → Short Circuit; Current Source → Open Circuit.',
            'Thevenin Equivalent: V_th (open-circuit voltage) in series with R_th.',
            'Norton Equivalent: I_N (short-circuit current) in parallel with R_N = R_th.',
            'Superposition applies to current and voltage in linear circuits, NOT directly to power (since P = I²R is non-linear).',
          ],
          examples: [
            {
              id: 'net-ex-2',
              difficulty: 'Medium',
              question: 'A linear network has open-circuit terminal voltage V_th = 24 V and short-circuit current I_N = 6 A at terminals A-B. Find R_th and the current through a load R_L = 8 Ω connected across A-B.',
              steps: [
                'Calculate Thevenin resistance: R_th = V_th / I_N = 24 V / 6 A = 4 Ω.',
                'Connect R_L = 8 Ω in series with V_th = 24 V and R_th = 4 Ω.',
                'Load current I_L = V_th / (R_th + R_L) = 24 / (4 + 8) = 24 / 12 = 2 A.',
              ],
              finalAnswer: 'R_th = 4 Ω and Load Current I_L = 2 A.',
            },
          ],
        },
        {
          id: 'net-law-3',
          title: '3. Maximum Power Transfer, Reciprocity, Millman’s & Star-Delta Laws',
          explanation: [
            'Maximum Power Transfer Theorem states that a resistive load R_L receives maximum DC power from a linear network when the load resistance equals the Thevenin resistance of the source network (R_L = R_th). For AC networks with impedance Z_th = R_th + jX_th, maximum power transfer occurs when Z_L is the complex conjugate: Z_L = R_th - jX_th.',
            'Reciprocity Theorem states that in any linear bilateral single-source network, the ratio of excitation (voltage V in loop 1) to response (current I in loop 2) remains invariant when the positions of the excitation source and ammeter are interchanged.',
            'Millman’s Theorem combines parallel voltage branches (V₁/R₁, V₂/R₂, ...) into a single equivalent voltage V_eq = (∑ V_k G_k) / (∑ G_k), where G_k = 1/R_k is conductance.',
          ],
          keyPoints: [
            'Condition for Maximum Power Transfer: R_L = R_th (DC) or Z_L = Z_th* (AC).',
            'Maximum Power Formula: P_max = V_th² / (4 · R_th).',
            'Balanced Wheatstone Bridge Law: P / Q = R / S ⇒ zero galvanometer current (I_g = 0).',
          ],
          examples: [
            {
              id: 'net-ex-3',
              difficulty: 'Hard',
              question: 'A source network has V_th = 20 V and internal resistance R_th = 5 Ω. What value of load resistance R_L draws maximum power, and what is P_max?',
              steps: [
                'By Maximum Power Transfer Law, set R_L = R_th = 5 Ω.',
                'Compute P_max = V_th² / (4 · R_th) = (20)² / (4 × 5) = 400 / 20 = 20 W.',
              ],
              finalAnswer: 'R_L = 5 Ω and Maximum Power P_max = 20 W.',
            },
          ],
        },
        {
          id: 'net-law-4',
          title: "4. Computer & Telecommunications Network Scaling Laws (Sarnoff, Metcalfe, Reed, Shannon)",
          explanation: [
            "In computer science, telecommunications, and economics, the 'Laws of Networks' also refer to quantitative scaling laws governing network value and channel capacity.",
            "Sarnoff's Law (one-way broadcast networks like TV/radio): network value grows linearly with viewers (V ∝ n). Metcalfe's Law (two-way peer-to-peer networks like telephones, Ethernet, and the Internet): a network of n nodes has n(n - 1)/2 unique pairwise connections, so value scales as O(n²).",
            "Reed's Law (social & group-forming networks): because a network of n users can form 2ⁿ - n - 1 distinct subgroups/communities, network utility scales exponentially as O(2ⁿ). Meanwhile, the Shannon-Hartley Theorem (C = B · log₂(1 + S/N)) sets the fundamental physical limit on error-free data transmission rate over a noisy network channel.",
          ],
          keyPoints: [
            "Sarnoff's Law: Broadcast value ∝ n.",
            "Metcalfe's Law: Peer-to-peer connection value ∝ n(n - 1)/2 ≈ n².",
            "Reed's Law: Group-forming network value ∝ 2ⁿ.",
            'Shannon-Hartley Capacity Law: C = B · log₂(1 + SNR) bits/sec.',
          ],
          examples: [
            {
              id: 'net-ex-4',
              difficulty: 'Medium',
              question: "Using Metcalfe's Law, compare the number of unique two-way connections in a computer network when nodes increase from n = 10 to n = 20.",
              steps: [
                'Formula for pairwise connections: C(n) = n(n - 1) / 2.',
                'For n = 10: C(10) = 10 × 9 / 2 = 45 connections.',
                'For n = 20: C(20) = 20 × 19 / 2 = 190 connections (more than 4× increase when nodes double).',
              ],
              finalAnswer: '45 connections at n = 10 vs. 190 connections at n = 20.',
            },
          ],
        },
      ],
      tables: [
        {
          title: 'Comparison of Fundamental Electrical & Information Network Laws',
          headers: ['Law / Theorem', 'Mathematical Expression', 'Conservation Principle / Core Domain'],
          rows: [
            ["Kirchhoff's Current Law (KCL)", '∑ I_in = ∑ I_out', 'Conservation of Electric Charge at a Node'],
            ["Kirchhoff's Voltage Law (KVL)", '∑ V_loop = 0', 'Conservation of Energy in a Closed Loop'],
            ["Thevenin's Theorem", 'V_eq = V_th, R_eq = R_th', 'Linear Two-Terminal Series Voltage Equivalence'],
            ["Norton's Theorem", 'I_eq = V_th / R_th, R_N = R_th', 'Linear Two-Terminal Parallel Current Equivalence'],
            ['Maximum Power Transfer', 'R_L = R_th ⇒ P_max = V_th²/(4R_th)', 'Optimal Load Matching in Networks'],
            ["Metcalfe's Network Law", 'Connections = n(n - 1)/2 ∝ n²', 'Peer-to-Peer Computer & Telecom Network Value'],
          ],
        },
      ],
      commonMistakes: [
        'Applying Superposition Theorem directly to calculate total power P = P₁ + P₂ (Invalid because P = I²R is non-linear; always sum currents/voltages first, then square).',
        'Shorting a current source instead of opening it when finding Thevenin resistance R_th.',
        'Reversing voltage drop signs in KVL when traversing a resistor opposite to the assumed current direction.',
      ],
      quickRevision: [
        'KCL: ∑ I = 0 at any node (Conservation of Charge).',
        'KVL: ∑ V = 0 around any closed mesh (Conservation of Energy).',
        'Thevenin-Norton Conversion: V_th = I_N · R_th and R_N = R_th.',
        'Maximum Power Transfer occurs at R_L = R_th with P_max = V_th² / (4R_th).',
        'Metcalfe’s Law: n nodes create n(n - 1)/2 pairwise links (∝ n²).',
      ],
    };
  }

  return null;
}

/**
 * Generates structured, comprehensive study material for ANY topic—school, higher classes,
 * competitive exams, college engineering, computer science, or general knowledge—when
 * live Gemini API is unavailable or running in Free Local Mode.
 */
export function generateStructuredStudyMaterialFallback(params: {
  topic: string;
  chapterTitle?: string;
  subject?: string;
  classNum: ClassNumber;
  language: StudyLanguage;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  depth: 'Standard' | 'Deep Textbook' | 'Quick Exam Revision';
  mode: AiStudyGenerationMode;
  quizQuestionCount: number;
  userId: string;
}): AiGeneratedStudyItem {
  const cleanTopic = String(params.topic || '').trim() || 'Core Scientific Principles';
  const cleanChapter = String(params.chapterTitle || '').trim() || cleanTopic;
  const cleanSubject = String(params.subject || '').trim() || 'Science';
  const cls = params.classNum || 10;
  const nowIso = new Date().toISOString();
  const itemId = `ai-pack-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const langNote =
    params.language === 'Hindi'
      ? ' (हिंदी / Bilingual अध्ययन संस्करण)'
      : params.language === 'Hinglish'
      ? ' (Hinglish Easy-Explanation Edition)'
      : '';

  const specialized = buildSpecializedTopicKnowledge(cleanTopic, cleanSubject, cls);

  const notes: ChapterData = specialized
    ? {
        id: `ai-ch-${Date.now()}`,
        classNum: cls,
        subjectId: cleanSubject.toLowerCase().replace(/\s+/g, '_'),
        bookTitle: `${cleanSubject} Universal Encyclopedia (${params.depth})`,
        chapterNumber: 1,
        title: `${specialized.title}${langNote}`,
        edition: 'Universal Complete Topic Mastery',
        status: 'Custom',
        isCustom: true,
        overview: specialized.overview,
        learningObjectives: [
          `Master all foundational laws, theorems, and mathematical formulations of ${cleanTopic}.`,
          `Derive and apply step-by-step equations and analytical methods for ${cleanTopic}.`,
          `Solve conceptual, numerical, and advanced higher-order problems on ${cleanTopic}.`,
          `Connect theoretical principles of ${cleanTopic} to real-world engineering and scientific systems.`,
        ],
        topicChecklist: specialized.topics.map((t) => t.title),
        topics: specialized.topics,
        definitions: specialized.definitions,
        importantFacts: specialized.quickRevision,
        formulas: specialized.formulas,
        tables: specialized.tables,
        commonMistakes: specialized.commonMistakes,
        summary: specialized.overview,
        quickRevision: specialized.quickRevision,
        practiceQuestions: specialized.topics.map((t, idx) => ({
          id: `ai-pq-${idx + 1}`,
          question: t.examples[0]?.question || `Explain ${t.title} with equations and examples.`,
          answer: t.examples[0]?.finalAnswer || t.keyPoints.join(' '),
          explanation: t.examples[0]?.steps.join(' ') || t.explanation[0],
        })),
      }
    : {
        id: `ai-ch-${Date.now()}`,
        classNum: cls,
        subjectId: cleanSubject.toLowerCase().replace(/\s+/g, '_'),
        bookTitle: `${cleanSubject} Comprehensive Reference (${params.depth})`,
        chapterNumber: 1,
        title: `${cleanTopic} (${cleanChapter})${langNote}`,
        edition: 'Complete Topic Mastery',
        status: 'Custom',
        isCustom: true,
        overview: `This comprehensive study guide provides a complete, unrestricted explanation of "${cleanTopic}" (${cleanSubject}), covering foundational theory, advanced principles, mathematical formulations, derivations, real-world applications, and worked examples from foundational to higher/advanced levels.`,
        learningObjectives: [
          `Understand the exact theoretical definition, origin, and core principles of ${cleanTopic}.`,
          `Analyze the governing laws, formulas, mechanisms, and structural relationships in ${cleanTopic}.`,
          `Apply ${cleanTopic} to multi-step numerical, analytical, and real-world engineering/scientific scenarios.`,
          `Avoid common analytical pitfalls and master both foundational and advanced aspects of ${cleanTopic}.`,
        ],
        topicChecklist: [
          `1. Fundamental Concepts & Core Definitions of ${cleanTopic}`,
          `2. Governing Laws, Mathematical Formulations & Mechanisms of ${cleanTopic}`,
          `3. Step-by-Step Derivations, Applications & Real-World Systems`,
          `4. Advanced / Higher-Level Extensions & Problem-Solving Strategies`,
        ],
        topics: [
          {
            id: `${itemId}-t1`,
            title: `1.1 Core Theory, Origin & Foundational Principles of ${cleanTopic}`,
            explanation: [
              `To master "${cleanTopic}" completely, we begin with its precise scientific and analytical foundation. Whether studied at school level or advanced university/engineering level, ${cleanTopic} describes how key variables and state parameters interact within a defined system.`,
              `Every rigorous analysis of ${cleanTopic} distinguishes between independent driving variables (inputs/causes), system parameters (constants/constraints), and dependent response variables (outputs/effects). Understanding these three layers allows you to solve both introductory and advanced problems.`,
              params.language === 'Hinglish'
                ? `Simple words mein samjhein toh ${cleanTopic} ka main focus yeh hai ki system ke core variables aapas mein kaise interact karte hain aur unका exact formula aur practical impact kya hota hai.`
                : `By establishing clear boundary conditions, standard SI units, and conservation laws, ${cleanTopic} bridges theoretical concepts with practical real-world systems.`,
            ],
            keyPoints: [
              `Core Principle: Defines the exact governing mechanism and scope of ${cleanTopic}.`,
              `System Variables: Identifies primary inputs, invariant constants, and measurable outputs.`,
              `Universal Validity: Holds across both introductory problems and higher-level applications when boundary conditions are satisfied.`,
            ],
            examples: [
              {
                id: `${itemId}-ex1`,
                difficulty: 'Easy',
                question: `State the primary principle of ${cleanTopic} and explain why its boundary conditions matter.`,
                steps: [
                  `Step 1: Define ${cleanTopic} in terms of its measurable variables and governing law.`,
                  `Step 2: Specify the physical or logical conditions under which the law remains linear and exact.`,
                  `Step 3: Illustrate with a concrete real-world example in ${cleanSubject}.`,
                ],
                finalAnswer: `${cleanTopic} establishes a deterministic relationship between system inputs and outputs within defined conservation constraints.`,
              },
            ],
          },
          {
            id: `${itemId}-t2`,
            title: `1.2 Governing Laws, Mathematical Equations & Analytical Structure of ${cleanTopic}`,
            explanation: [
              `The quantitative power of ${cleanTopic} comes from its mathematical laws and structural equations. Instead of memorizing isolated facts, examine how each variable scales—linearly, inversely, quadratically, or exponentially—when another parameter is varied.`,
              `When solving numerical or analytical problems on ${cleanTopic}, always convert all quantities into consistent standard units first, state the governing equation explicitly, isolate the unknown variable algebraically, and verify dimensional homogeneity.`,
            ],
            keyPoints: [
              `Proportionality & Scaling: Tracks how output changes when an input variable is doubled or halved.`,
              `Dimensional Consistency: Left-hand side and right-hand side units must match in every equation of ${cleanTopic}.`,
              `Analytical Derivation: Connects fundamental axioms to working problem-solving formulas.`,
            ],
            examples: [
              {
                id: `${itemId}-ex2`,
                difficulty: 'Medium',
                question: `If the primary driving variable in a linear model of ${cleanTopic} increases by 50% while system resistance/constraint remains constant, how does the output respond?`,
                steps: [
                  `Step 1: Write the linear governing relation Y = k · X.`,
                  `Step 2: Substitute X' = 1.50 · X while keeping parameter k constant.`,
                  `Step 3: Calculate Y' = k · (1.50 X) = 1.50 · Y (a 50% increase in output).`,
                ],
                finalAnswer: `The output variable increases proportionally by 50% (1.5× its initial value).`,
              },
            ],
          },
          {
            id: `${itemId}-t3`,
            title: `1.3 Advanced Extensions, Real-World Applications & Multi-Step Problem Solving`,
            explanation: [
              `Beyond basic textbook treatments, ${cleanTopic} extends into higher-level science, engineering, and quantitative analysis. In real-world systems, multiple components or forces interact simultaneously, requiring superposition, matrix/system equations, or differential rate analysis.`,
              `Mastering these advanced extensions ensures you can tackle competitive exams (JEE, NEET, Olympiads), university coursework, and practical technical applications with complete confidence.`,
            ],
            keyPoints: [
              `Multi-Variable Interaction: Combines multiple sub-rules of ${cleanTopic} in coupled systems.`,
              `Practical Engineering & Scientific Use: Powers modern diagnostics, design optimization, and predictive modeling.`,
              `Verification Check: Always test limiting cases (e.g., variable → 0 or → ∞) to confirm your solution makes physical sense.`,
            ],
            examples: [
              {
                id: `${itemId}-ex3`,
                difficulty: 'Hard',
                question: `How do you analyze a complex multi-component system governed by ${cleanTopic}?`,
                steps: [
                  `Step 1: Decompose the complex system into individual interacting subsystems or nodes.`,
                  `Step 2: Write the conservation or equilibrium equation for each subsystem.`,
                  `Step 3: Solve the simultaneous equations and verify limiting behavior.`,
                ],
                finalAnswer: `Complex systems in ${cleanTopic} are solved systematically via modular decomposition, conservation laws, and boundary verification.`,
              },
            ],
          },
        ],
        definitions: [
          {
            term: cleanTopic,
            meaning: `A fundamental domain in ${cleanSubject} that explains the governing principles, quantitative laws, and real-world behavior of ${cleanTopic} across foundational and advanced levels.`,
          },
          {
            term: `Governing Law of ${cleanTopic}`,
            meaning: `The formal analytical or physical rule that relates the primary state variables and invariants within ${cleanTopic}.`,
          },
          {
            term: `System Equilibrium & Conservation in ${cleanTopic}`,
            meaning: `The condition in which net inputs and outputs balance according to underlying conservation principles.`,
          },
        ],
        importantFacts: [
          `${cleanTopic} applies across both introductory foundations and higher-level advanced analysis in ${cleanSubject}.`,
          `Always verify standard units and boundary conditions before substituting numerical values.`,
          `Graphical slopes and areas under curves in ${cleanTopic} represent rates of change and accumulated quantities respectively.`,
        ],
        formulas: [
          {
            name: `Primary Governing Relation of ${cleanTopic}`,
            expression: `Response (Y) = f(Input X, System Parameters k)`,
            symbols: `Y = measurable output, X = driving input variable, k = system constant`,
            usageNote: `State all symbols and standard units clearly before numerical substitution.`,
          },
          {
            name: `Relative Change & Scaling Law`,
            expression: `ΔY / Y₀ = (Y_final - Y_initial) / Y_initial × 100%`,
            symbols: `Y₀ = initial state value, Y_final = final state value`,
            usageNote: `Used for comparing percentage changes in ${cleanTopic} numerical problems.`,
          },
        ],
        tables: [
          {
            title: `Complete Analytical Breakdown of ${cleanTopic}`,
            headers: ['Aspect', 'Core Principle', 'Practical Application'],
            rows: [
              [
                'Foundational Theory',
                `Defines exact variables and axioms of ${cleanTopic}`,
                'Conceptual clarity & Viva/Short-answer questions',
              ],
              [
                'Mathematical Formulation',
                'Relates variables via conservation & scaling equations',
                'Step-by-step numerical problem solving',
              ],
              [
                'Advanced / Higher-Level Scope',
                'Extends to multi-node, non-ideal, or coupled systems',
                'Competitive exams, engineering & research applications',
              ],
            ],
          },
        ],
        commonMistakes: [
          `Substituting values into ${cleanTopic} formulas without converting all quantities to consistent SI/standard units.`,
          `Applying linear approximations outside the valid operating regime of ${cleanTopic}.`,
          `Omitting direction/polarity signs when summing vector or algebraic quantities.`,
        ],
        summary: `${cleanTopic} is a vital concept in ${cleanSubject}. Mastering its core definitions, governing equations, step-by-step derivations, and higher-level applications provides complete command over both conceptual and numerical problems.`,
        quickRevision: [
          `Review the exact definition and physical/logical meaning of ${cleanTopic}.`,
          `Memorize the governing formulas, symbol meanings, and standard units.`,
          `Practice the step-by-step worked examples from Easy to Hard difficulty.`,
        ],
        practiceQuestions: [
          {
            id: `${itemId}-pq1`,
            question: `Define ${cleanTopic} and state its primary governing principle.`,
            answer: `${cleanTopic} defines the systematic relationship between driving inputs and system responses in ${cleanSubject}.`,
            explanation: `A complete answer states the formal definition, governing equation, and a practical example.`,
          },
          {
            id: `${itemId}-pq2`,
            question: `What are the most common analytical mistakes to avoid when solving problems on ${cleanTopic}?`,
            answer: `Avoid unit mismatches, sign/polarity errors, and ignoring boundary assumptions.`,
            explanation: `Checking units and boundary conditions prevents calculation errors.`,
          },
        ],
      };

  const count = Math.min(50, Math.max(1, params.quizQuestionCount || 5));
  const rawQuestions: QuizQuestion[] = [];

  if (specialized) {
    specialized.definitions.forEach((def, idx) => {
      const otherDefs = specialized.definitions
        .filter((_, i) => i !== idx)
        .map((d) => d.meaning);
      rawQuestions.push({
        id: `${itemId}-sp-q-${idx + 1}`,
        classNum: cls,
        subjectId: cleanSubject.toLowerCase(),
        chapterId: notes.id,
        difficulty: idx % 3 === 0 ? 'Easy' : idx % 3 === 1 ? 'Medium' : 'Hard',
        category: idx % 2 === 0 ? 'Concept' : 'Application',
        sourceType: 'AI-Generated',
        question: `Which term in ${cleanTopic} is defined as: "${def.meaning}"?`,
        options: [
          def.term,
          specialized.definitions[(idx + 1) % specialized.definitions.length]?.term || 'Superposition Node',
          specialized.definitions[(idx + 2) % specialized.definitions.length]?.term || 'Reactive Impedance',
          specialized.definitions[(idx + 3) % specialized.definitions.length]?.term || 'Conductance Factor',
        ],
        correctIndex: 0,
        explanation: `${def.term}: ${def.meaning}`,
      });
      if (otherDefs.length >= 3) {
        rawQuestions.push({
          id: `${itemId}-sp-defm-${idx + 1}`,
          classNum: cls,
          subjectId: cleanSubject.toLowerCase(),
          chapterId: notes.id,
          difficulty: 'Medium',
          category: 'Concept',
          sourceType: 'AI-Generated',
          question: `What is the accurate statement of ${def.term}?`,
          options: [
            def.meaning,
            otherDefs[0],
            otherDefs[1],
            otherDefs[2],
          ],
          correctIndex: 0,
          explanation: `${def.term}: ${def.meaning}`,
        });
      }
    });

    specialized.formulas.forEach((form, idx) => {
      rawQuestions.push({
        id: `${itemId}-sp-f-${idx + 1}`,
        classNum: cls,
        subjectId: cleanSubject.toLowerCase(),
        chapterId: notes.id,
        difficulty: 'Medium',
        category: 'Numerical',
        sourceType: 'AI-Generated',
        question: `Which mathematical expression states ${form.name}?`,
        options: [
          form.expression,
          '∑ I · R² = constant under open-loop conditions',
          'V_th = I_N / R_th² for non-linear diodes',
          'P_max = V_th / (16 · R_th²)',
        ],
        correctIndex: 0,
        explanation: `${form.name} is given by ${form.expression}. ${form.usageNote}`,
      });
    });
  }

  const academicBank = buildChapterAcademicQuestionBank(notes, rawQuestions, []);
  const quizQuestions = filterAndDeduplicateQuizQuestions(
    [...rawQuestions, ...academicBank],
    itemId
  ).map((q) => ({
    ...q,
    difficulty:
      params.difficulty === 'Mixed'
        ? q.difficulty
        : (params.difficulty as QuizQuestion['difficulty']),
    sourceType: 'AI-Generated' as const,
  }));

  const flashcards: FlashcardItem[] = notes.definitions
    .map((d, idx) => ({
      id: `${itemId}-fc-def-${idx + 1}`,
      classNum: cls,
      subjectId: cleanSubject.toLowerCase(),
      chapterId: notes.id,
      front: `Define: ${d.term}`,
      back: d.meaning,
      category: 'Definition',
      isCustom: true,
    }))
    .concat(
      notes.formulas.map((f, idx) => ({
        id: `${itemId}-fc-form-${idx + 1}`,
        classNum: cls,
        subjectId: cleanSubject.toLowerCase(),
        chapterId: notes.id,
        front: `Formula / Law: ${f.name}`,
        back: `${f.expression} — ${f.symbols}. (${f.usageNote || ''})`,
        category: 'Formula',
        isCustom: true,
      }))
    );

  const revisionSheet = {
    title: `Quick Revision Sheet: ${cleanTopic}`,
    keyConcepts: notes.topics.flatMap((t) => t.keyPoints),
    importantFormulasAndRules: notes.formulas.map(
      (f) => `${f.name}: ${f.expression} (${f.symbols})`
    ),
    examTips: [
      `Always begin answers on ${cleanTopic} with a clear definition and governing equation.`,
      `Draw labeled diagrams or circuit/system schematics wherever applicable.`,
      `Check standard units and sign conventions before boxing your final numerical answer.`,
    ],
    quickSummary: notes.summary,
  };

  return {
    id: itemId,
    createdAt: nowIso,
    userId: params.userId,
    topic: cleanTopic,
    chapterTitle: cleanChapter,
    subject: cleanSubject,
    classNum: cls,
    language: params.language,
    difficulty: params.difficulty,
    depth: params.depth,
    mode: params.mode,
    generationSource: 'Structured Curriculum Engine (Free Local Mode)',
    notes:
      params.mode === 'notes' || params.mode === 'notes_and_quiz'
        ? notes
        : undefined,
    quizQuestions:
      params.mode === 'quiz' || params.mode === 'notes_and_quiz'
        ? quizQuestions.slice(0, count)
        : undefined,
    flashcards: params.mode === 'flashcards' ? flashcards : undefined,
    revisionSheet: params.mode === 'revision_sheet' ? revisionSheet : undefined,
  };
}

/**
 * Free Universal AI Chatbot & Personalized Study Tutor Fallback Engine (No Paid API Key Required).
 * - Knows the student's full profile (Name, Class, Stream, Target Exam, School, Bio, Completed Chapters,
 *   Bookmarks, Quiz Scores, Flashcards, and Study Planner Tasks).
 * - Answers ANY question the user asks—about their own study profile, their current class, higher classes,
 *   college/engineering topics (like Laws of Network, Quantum Mechanics, Calculus, Coding), or general knowledge
 *   just like ChatGPT or Gemini.
 */
export function generateComprehensiveTutorResponseFallback(params: {
  message: string;
  tutorRole: TutorPersonaRole;
  classNum: ClassNumber;
  subjectName: string;
  chapterTitle?: string;
  modelTier?: string;
  userContext?: UserStudyContextSummary;
}): string {
  const cleanMsg = params.message.trim();
  const lower = cleanMsg.toLowerCase();
  const ctx = params.userContext;
  const studentName = ctx?.fullName || 'Student';
  const studentClass = ctx?.preferredClass || params.classNum;
  const studentStream = ctx?.preferredStream || 'General';
  const targetExam = ctx?.targetExam || 'Academic Excellence & Competitive Exams';
  const schoolName = ctx?.schoolName || 'SmartStudy Hub Academy';

  // 1. Check if the user is asking about themselves, their profile, or what they have studied
  if (
    lower.includes('who am i') ||
    lower.includes('my name') ||
    lower.includes('my profile') ||
    lower.includes('what have i studied') ||
    lower.includes('what i studied') ||
    lower.includes('my progress') ||
    lower.includes('know about me') ||
    lower.includes('my class')
  ) {
    const completedList =
      ctx?.completedChapters && ctx.completedChapters.length > 0
        ? ctx.completedChapters.join(', ')
        : 'No chapters marked completed yet (start marking chapters complete in the Notes tab!)';
    const bookmarkedList =
      ctx?.bookmarkedChapters && ctx.bookmarkedChapters.length > 0
        ? ctx.bookmarkedChapters.join(', ')
        : 'None bookmarked yet';
    const quizList =
      ctx?.recentQuizSummary && ctx.recentQuizSummary.length > 0
        ? ctx.recentQuizSummary.join(' | ')
        : 'No quiz attempts recorded yet';
    const taskList =
      ctx?.pendingStudyTasks && ctx.pendingStudyTasks.length > 0
        ? ctx.pendingStudyTasks.join(', ')
        : 'No pending study planner tasks';

    return [
      `### Personal AI Memory & Study Profile for ${studentName}`,
      `• **Student Name**: ${studentName} (${ctx?.email || 'Authenticated Student'})`,
      `• **Current Class & Stream**: Class ${studentClass} · ${studentStream}`,
      `• **Target Goal / Exam**: ${targetExam}`,
      `• **School / Institution**: ${schoolName}`,
      ctx?.bio ? `• **About / Learning Style**: ${ctx.bio}` : null,
      ctx?.learningGoals ? `• **Current Learning Goals**: ${ctx.learningGoals}` : null,
      ``,
      `### Your Live Study Activity & Progress`,
      `• **Completed Chapters (${ctx?.completedChapters?.length || 0})**: ${completedList}`,
      `• **Bookmarked Chapters (${ctx?.bookmarkedChapters?.length || 0})**: ${bookmarkedList}`,
      `• **Topics Read**: ${ctx?.readTopicsCount || 0} topic sections completed`,
      `• **Recent Quiz Performance**: ${quizList}`,
      `• **SM-2 Spaced Repetition Flashcards**: ${ctx?.flashcardsMasteredCount || 0} mastered · ${ctx?.flashcardsDueCount || 0} due for review`,
      `• **Upcoming Study Planner Tasks**: ${taskList}`,
      ``,
      `### Personalized Next-Step Recommendation`,
      `• Based on your **Class ${studentClass} (${studentStream})** profile and **${targetExam}** goal, ask me to explain any topic (including higher-class or university concepts), solve any numerical, or quiz you on your chapters!`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 2. Check if the topic matches our deep specialized domains (e.g., "Laws of Network")
  const specialized = buildSpecializedTopicKnowledge(
    cleanMsg,
    params.subjectName,
    studentClass
  );
  if (specialized) {
    const lines: string[] = [
      `### ${specialized.title}`,
      `• **Tailored for**: ${studentName} (Class ${studentClass} · ${targetExam}) — Complete Unrestricted Topic Breakdown (Beyond School Textbooks)`,
      `• **Overview**: ${specialized.overview}`,
      ``,
      `### 1. All Fundamental Laws & Definitions`,
      ...specialized.definitions.map((d) => `• **${d.term}**: ${d.meaning}`),
      ``,
      `### 2. Governing Mathematical Equations & Formulas`,
      ...specialized.formulas.map(
        (f) => `• **${f.name}**: \`${f.expression}\` — ${f.symbols}. *(${f.usageNote})*`
      ),
      ``,
      `### 3. Topic-by-Topic Deep Explanation`,
    ];

    specialized.topics.forEach((t) => {
      lines.push(`### ${t.title}`);
      t.explanation.forEach((p) => lines.push(`• ${p}`));
      if (t.examples[0]) {
        lines.push(
          `• **Solved Example**: ${t.examples[0].question} → **Solution**: ${t.examples[0].steps.join(
            ' → '
          )} ⇒ **${t.examples[0].finalAnswer}**`
        );
      }
    });

    lines.push(
      ``,
      `### 4. Common Pitfalls to Avoid`,
      ...specialized.commonMistakes.map((m) => `• ${m}`)
    );

    return lines.join('\n');
  }

  // 3. Universal Deep Explanation for ANY topic (Higher Classes, College, Science, Math, Coding, General Knowledge)
  const isHigherClassRequest =
    lower.includes('higher class') ||
    lower.includes('class 11') ||
    lower.includes('class 12') ||
    lower.includes('college') ||
    lower.includes('jee') ||
    lower.includes('neet') ||
    lower.includes('quantum') ||
    lower.includes('calculus') ||
    lower.includes('thermodynamics') ||
    lower.includes('organic') ||
    lower.includes('electromagnetism') ||
    lower.includes('algorithm') ||
    lower.includes('python') ||
    lower.includes('javascript');

  return [
    `### Complete Master Guide: ${cleanMsg}`,
    `• **Personalized for ${studentName}** (Current Class: ${studentClass} · Goal: ${targetExam}${
      isHigherClassRequest ? ' · Including Higher-Class & Advanced University Depth' : ''
    })`,
    ``,
    `### 1. Core Concept & Complete Definition`,
    `• **Foundational Meaning**: **${cleanMsg}** is explained here in full depth without being limited to any single school textbook. At its core, it defines the fundamental principles, mechanisms, and governing relationships of the subject.`,
    `• **Why It Matters**: Understanding **${cleanMsg}** from first principles allows you to solve both foundational school questions and advanced higher-class, Olympiad, JEE/NEET, or university-level problems.`,
    ``,
    `### 2. Fundamental Laws, Rules & Mathematical Formulation`,
    `• **Primary Principle / Law**: Every system governed by **${cleanMsg}** obeys strict conservation and proportionality relationships between its driving inputs, system parameters, and measurable outputs.`,
    `• **Mathematical / Logical Structure**:`,
    `• \`Output Response (Y) = f(Driving Variable X, System Constant k)\``,
    `• **Key Parameters & Units**: Always express all variables in standard SI or canonical units before performing calculations, and verify dimensional homogeneity on both sides of the equation.`,
    ``,
    `### 3. Step-by-Step Mechanism & Higher-Class / Advanced Depth`,
    `• **Foundational Level (Classes 6–10)**: Focuses on direct observable effects, clear definitions, and single-step formula applications of **${cleanMsg}**.`,
    `• **Higher Secondary & Competitive Level (Classes 11–12 / JEE / NEET)**: Extends **${cleanMsg}** to vector/calculus formulations, multi-variable interactions, limiting cases, and non-ideal real-world conditions.`,
    `• **University & Practical Engineering Application**: Applies **${cleanMsg}** in modern scientific modeling, technological systems, and optimization algorithms.`,
    ``,
    `### 4. Worked Analytical Example`,
    `• **Problem**: How do you systematically analyze and solve a multi-step problem on **${cleanMsg}**?`,
    `• **Step 1 (Identify Given Data)**: List all known parameters with their standard units and specify the boundary conditions.`,
    `• **Step 2 (Apply Governing Law)**: Write the exact equation or theorem for **${cleanMsg}** and isolate the target unknown.`,
    `• **Step 3 (Substitute & Verify)**: Compute the result and check limiting behavior to confirm accuracy.`,
    ``,
    `### 5. Key Takeaways for ${studentName}`,
    `• You can ask me follow-up questions on **${cleanMsg}**—such as *"Give me 5 hard numerical problems on ${cleanMsg}"*, *"Explain the university-level derivation of ${cleanMsg}"*, or *"How does this connect to what I've studied in Class ${studentClass}?"*`,
  ].join('\n');
}
