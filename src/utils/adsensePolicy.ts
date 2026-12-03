import type { ChapterData } from '../types/study.ts';

export const ADSENSE_PUBLISHER_ID = 'ca-pub-2767233334595775';
export const ADSENSE_SELLER_RECORD =
  'google.com, pub-2767233334595775, DIRECT, f08c47fec0942fa0';
export const MAX_VISIBLE_ADS_PER_PAGE = 2;

/**
 * Interactive, account-gated, empty-state, or utility routes where Google-served
 * advertisements and the AdSense script MUST NOT execute.
 */
export const RESTRICTED_AD_ROUTES = [
  'profile',
  'quizzes',
  'chat',
  'ai-study',
  'flashcards',
  'planner',
  'papers',
  'evaluator',
  'rpg',
  'offline',
  'progress',
  'admin',
  'pricing',
] as const;

/**
 * Public routes accessible to visitors and search crawlers without authentication.
 */
export const PUBLIC_CONTENT_ROUTES = [
  'home',
  'notes',
  'tools',
  'about',
  'privacy',
  'terms',
  'contact',
  'sources',
  'faq',
  'sitemap',
] as const;

export const ALLOWED_AD_PLACEMENTS = ['notes_inline', 'notes_end'] as const;
export type AllowedAdPlacement = (typeof ALLOWED_AD_PLACEMENTS)[number];

/**
 * Phrases produced by legacy mad-libs/boilerplate templates that MUST NEVER appear
 * in published chapter notes or qualify a page for Google AdSense placement.
 */
export const BOILERPLATE_FILLER_PATTERNS: RegExp[] = [
  /Step-by-Step Conceptual Mechanism & Structural Breakdown/i,
  /Real-World Applications, Practical Context & Everyday Examples:\s*NCERT and CBSE competency-based assessments emphasize/i,
  /Cause-and-Effect Relationships & Analytical Reasoning:\s*A common reason students lose marks/i,
  /CBSE Examination Strategy, Marking Scheme & Model Answer Format:\s*When a 2-mark, 3-mark/i,
  /Comprehensive, full-chapter Class \d+ textbook study notes for Chapter \d+/i,
  /Core Concept & Curriculum Context:\s*In Chapter \d+/i,
  /Step-by-Step Mechanism, Process & Structural Analysis:\s*When studying/i,
  /Governing Rules, Terminology & Boundary Conditions:\s*While revising/i,
  /Examination Strategy & Model Answer Presentation:\s*Questions from/i,
  /Complete Concept Hierarchy & Flowchart for/i,
  /Comprehensive Integration \(Comparative Analysis/i,
  /mastering sequential mechanisms, derivations, and cause-effect relationships is essential/i,
];

export function isRestrictedAdRoute(route?: string | null): boolean {
  if (!route) return false;
  const normalized = route.trim().toLowerCase();
  return (RESTRICTED_AD_ROUTES as readonly string[]).includes(normalized);
}

export function isPublicContentRoute(route?: string | null): boolean {
  if (!route || route.trim() === '') return true; // Root URL '/' is 'home'
  const normalized = route.trim().toLowerCase();
  return (PUBLIC_CONTENT_ROUTES as readonly string[]).includes(normalized);
}

/**
 * Determines whether the server should include the official AdSense <script> tag
 * in the initial HTML for a given `?route=` query parameter.
 * Restricted routes (login/profile, quizzes, AI chat, flashcards, planner, etc.)
 * strictly omit the AdSense script so Auto Ads cannot appear on non-content screens.
 */
export function isRouteAdScriptEligible(route?: string | null): boolean {
  if (!route || route.trim() === '') return true; // Homepage '/'
  return !isRestrictedAdRoute(route) && isPublicContentRoute(route);
}

/**
 * Detects whether a text block or chapter contains known repetitive template filler.
 */
export function containsBoilerplateFiller(input: string | ChapterData): boolean {
  if (!input) return false;
  if (typeof input === 'string') {
    return BOILERPLATE_FILLER_PATTERNS.some((pattern) => pattern.test(input));
  }
  const fields: string[] = [input.title, input.overview, input.summary];
  for (const t of input.topics) {
    fields.push(t.title, ...t.explanation, ...t.keyPoints);
  }
  for (const d of input.definitions) {
    fields.push(d.term, d.meaning);
  }
  for (const pq of input.practiceQuestions) {
    fields.push(pq.question, pq.answer, pq.explanation);
  }
  return fields.some(
    (f) => f && BOILERPLATE_FILLER_PATTERNS.some((pattern) => pattern.test(f))
  );
}

/**
 * Counts genuine non-boilerplate words in a chapter's substantive study content.
 */
export function countGenuineChapterWords(chapter: ChapterData): number {
  const parts: string[] = [chapter.title, chapter.overview, chapter.summary];
  for (const t of chapter.topics) {
    parts.push(t.title, ...t.explanation, ...t.keyPoints);
    if (t.examples) {
      for (const ex of t.examples) {
        parts.push(ex.question, ...ex.steps, ex.finalAnswer);
      }
    }
  }
  for (const d of chapter.definitions) {
    parts.push(d.term, d.meaning);
  }
  for (const f of chapter.formulas) {
    parts.push(f.name, f.expression, f.symbols, f.usageNote || '');
  }
  for (const pq of chapter.practiceQuestions) {
    parts.push(pq.question, pq.answer, pq.explanation);
  }

  let total = 0;
  for (const part of parts) {
    const trimmed = (part || '').trim();
    if (!trimmed) continue;
    if (containsBoilerplateFiller(trimmed)) continue;
    total += trimmed.split(/\s+/).length;
  }
  return total;
}

/**
 * Checks whether a chapter has genuinely complete, original, non-boilerplate
 * educational content suitable for Google AdSense display placements.
 * Outline-only chapters, custom empty chapters, and incomplete chapters return false.
 */
export function isChapterEligibleForAds(chapter: ChapterData | null | undefined): boolean {
  if (!chapter) return false;
  if (chapter.isCustom) return false;
  if (
    chapter.status === 'Not Yet Added' ||
    chapter.status === 'Chapter list verified' ||
    chapter.status === 'Notes partially complete'
  ) {
    return false;
  }

  const substantiveTopics = chapter.topics.filter(
    (t) =>
      t.explanation.length >= 1 &&
      t.explanation.some(
        (p) => p.trim().length >= 60 && !containsBoilerplateFiller(p)
      )
  );
  if (substantiveTopics.length < 2) return false;
  if (chapter.definitions.length < 2) return false;
  if (chapter.practiceQuestions.length < 1) return false;

  const genuineWords = countGenuineChapterWords(chapter);
  if (genuineWords < 320) return false;

  // Reject if overview or any topic explanation is boilerplate filler
  if (containsBoilerplateFiller(chapter.overview)) return false;

  return true;
}

export interface AdVisibilityContext {
  route: string;
  placement: string;
  placementIndex: number; // 0-based index on the current page (must be < MAX_VISIBLE_ADS_PER_PAGE)
  isPremium: boolean;
  isAuthGateVisible?: boolean;
  isLoading?: boolean;
  hasError?: boolean;
  activeChapter?: ChapterData | null;
}

/**
 * Single authoritative decision gate for rendering any AdSlot on a screen.
 * Guarantees:
 * - Zero ads for Premium users
 * - Zero ads on login/signup, loading, error, quiz, AI Tutor, flashcard, planner,
 *   settings, profile, navigation-only, or directory screens
 * - Zero ads on incomplete or outline-only chapters
 * - Strictly at most MAX_VISIBLE_ADS_PER_PAGE (2) placements on eligible chapter articles
 */
export function shouldRenderAdPlacement(ctx: AdVisibilityContext): boolean {
  if (ctx.isPremium) return false;
  if (ctx.isAuthGateVisible) return false;
  if (ctx.isLoading || ctx.hasError) return false;
  if (ctx.placementIndex < 0 || ctx.placementIndex >= MAX_VISIBLE_ADS_PER_PAGE) {
    return false;
  }

  // Only render ads on substantive chapter articles inside the 'notes' route
  if (ctx.route !== 'notes') return false;

  if (!(ALLOWED_AD_PLACEMENTS as readonly string[]).includes(ctx.placement)) {
    return false;
  }

  return isChapterEligibleForAds(ctx.activeChapter);
}

/**
 * Server-side HTML policy filter: strips the AdSense script and marks restricted
 * interactive/login routes as `noindex, nofollow` so crawlers never see Google-served
 * ads on screens without publisher content.
 */
export function applyRouteAdSenseHtmlPolicy(
  html: string,
  routeParam?: string | null
): string {
  if (isRouteAdScriptEligible(routeParam)) {
    return html;
  }

  // Remove the AdSense verification/auto-ads script tag on restricted routes
  let result = html.replace(
    /\s*<!--\s*Google AdSense[\s\S]*?-->\s*<script[^>]*adsbygoogle\.js[^>]*><\/script>/gi,
    ''
  );
  result = result.replace(
    /\s*<script[^>]*adsbygoogle\.js[^>]*><\/script>/gi,
    ''
  );

  // Prevent search/ad crawlers from indexing interactive or auth-only app screens
  result = result.replace(
    /<meta\s+name="robots"\s+content="index,\s*follow"\s*\/?>/i,
    '<meta name="robots" content="noindex, nofollow" />'
  );

  return result;
}
