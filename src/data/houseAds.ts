/**
 * Genuine House Promotions for SmartStudy Hub Features.
 * These promote internal educational tools (Notes, Quizzes, Flashcards, Planner, AI Tutor)
 * and are clearly labelled as "SmartStudy Hub" or "Promotion".
 * Never presented as third-party commercial advertisements.
 */

export interface HouseAdItem {
  id: string;
  title: string;
  description: string;
  actionText: string;
  routeTarget: string;
  tag: string;
}

export const HOUSE_ADS: HouseAdItem[] = [
  {
    id: 'house-notes',
    title: 'NCERT & CBSE Chapter Revision Notes',
    description: 'Concise chapter summaries, key scientific definitions, and mathematical formula sheets for Classes 6 to 12 with 100% free PDF download.',
    actionText: 'Explore Notes',
    routeTarget: 'notes',
    tag: 'SmartStudy Hub',
  },
  {
    id: 'house-quiz',
    title: 'Active Recall Topic Quizzes',
    description: 'Reinforce your exam readiness with timed MCQ practice tests, instant score analytics, and step-by-step solution explanations.',
    actionText: 'Start a Quiz',
    routeTarget: 'quizzes',
    tag: 'SmartStudy Hub',
  },
  {
    id: 'house-flashcards',
    title: 'Spaced Repetition Formula Decks',
    description: 'Lock crucial definitions, scientific laws, and math formulas into long-term memory with our SM-2 algorithm flashcard scheduler.',
    actionText: 'Practice Flashcards',
    routeTarget: 'flashcards',
    tag: 'SmartStudy Hub',
  },
  {
    id: 'house-planner',
    title: 'Personalized Daily Study Planner',
    description: 'Set daily revision targets, organize your weekly timetable, and track the countdown to your school and board examinations.',
    actionText: 'Open Study Planner',
    routeTarget: 'planner',
    tag: 'SmartStudy Hub',
  },
  {
    id: 'house-ai-tutor',
    title: 'Instant AI Concept Clarification',
    description: 'Stuck on a tricky math equation or science theorem? Get immediate, natural step-by-step guidance from the SmartStudy AI Tutor.',
    actionText: 'Ask AI Tutor',
    routeTarget: 'chat',
    tag: 'SmartStudy Hub',
  },
];
