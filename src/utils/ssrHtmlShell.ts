import { INITIAL_CHAPTERS, SUBJECTS } from '../data/curriculumData.ts';
import { buildCompleteCurriculumCatalogue } from '../data/ncertSyllabusCatalogue.ts';
import type { ChapterData, ClassNumber } from '../types/study.ts';
import {
  isChapterEligibleForAds,
  isPublicContentRoute,
  isRestrictedAdRoute,
} from './adsensePolicy.ts';

const SITE_ORIGIN = 'https://smartstudyhub.ai.studio';
const DEFAULT_TITLE =
  'SmartStudy Hub — Free CBSE & NCERT Study Platform (Classes 6–12)';
const DEFAULT_DESCRIPTION =
  'Free mobile-first CBSE and NCERT educational platform for Classes 6 to 12. Access chapter-wise notes, 2026-27 updated Class 9 syllabus, Ganita Prakash, practice quizzes, flashcards, and study planner.';

let cachedCatalogue: ChapterData[] | null = null;

function getCatalogue(): ChapterData[] {
  if (!cachedCatalogue) {
    cachedCatalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
  }
  return cachedCatalogue;
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeQueryString(raw?: unknown): string {
  if (typeof raw === 'string') return raw.trim();
  if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0].trim();
  return '';
}

function parseValidClass(raw?: string): ClassNumber | null {
  const num = Number(raw);
  if ([6, 7, 8, 9, 10, 11, 12].includes(num)) {
    return num as ClassNumber;
  }
  return null;
}

function buildCanonicalUrl(params: {
  route?: string;
  classNum?: ClassNumber | null;
  chapterId?: string;
  subjectId?: string;
}): string {
  const search = new URLSearchParams();
  if (params.classNum) {
    search.set('class', String(params.classNum));
  }
  if (params.route && params.route !== 'home') {
    search.set('route', params.route);
  }
  if (params.chapterId) {
    search.set('chapter', params.chapterId);
  } else if (params.subjectId && params.subjectId !== 'mathematics') {
    search.set('subject', params.subjectId);
  }
  const qs = search.toString();
  return qs ? `${SITE_ORIGIN}/?${qs}` : `${SITE_ORIGIN}/`;
}

function renderShellWrapper(innerHtml: string): string {
  return `
<div id="ssh-ssr-shell" style="min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;">
  <header style="background:#ffffff;border-bottom:1px solid #e2e8f0;padding:12px 16px;">
    <div style="max-width:1200px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
      <a href="/" style="font-size:18px;font-weight:800;color:#4f46e5;text-decoration:none;">SmartStudy Hub <span style="font-size:12px;font-weight:600;color:#64748b;">· CBSE &amp; NCERT Classes 6–12</span></a>
      <nav aria-label="Primary Public Navigation" style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;font-weight:600;">
        <a href="/" style="color:#0f172a;text-decoration:none;">Home</a>
        <a href="/?route=notes" style="color:#0f172a;text-decoration:none;">Curriculum Notes</a>
        <a href="/?route=tools" style="color:#0f172a;text-decoration:none;">Calculators</a>
        <a href="/?route=about" style="color:#0f172a;text-decoration:none;">About</a>
        <a href="/?route=sources" style="color:#0f172a;text-decoration:none;">Sources</a>
        <a href="/?route=privacy" style="color:#0f172a;text-decoration:none;">Privacy</a>
        <a href="/?route=contact" style="color:#0f172a;text-decoration:none;">Contact</a>
      </nav>
    </div>
  </header>
  <main style="max-width:1100px;margin:0 auto;padding:24px 16px 48px 16px;">
    ${innerHtml}
  </main>
  <footer style="background:#ffffff;border-top:1px solid #e2e8f0;padding:20px 16px;font-size:13px;color:#475569;">
    <div style="max-width:1100px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;">
      <p style="margin:0;">© 2026 SmartStudy Hub. Independent CBSE &amp; NCERT educational study resource (not affiliated with CBSE or NCERT).</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <a href="/?route=about" style="color:#0f766e;">About</a>
        <a href="/?route=sources" style="color:#0f766e;">Content Sources</a>
        <a href="/?route=faq" style="color:#0f766e;">FAQ</a>
        <a href="/?route=privacy" style="color:#0f766e;">Privacy Policy</a>
        <a href="/?route=terms" style="color:#0f766e;">Terms</a>
        <a href="/?route=contact" style="color:#0f766e;">Contact</a>
        <a href="/sitemap.xml" style="color:#0f766e;">Sitemap</a>
      </div>
    </div>
  </footer>
</div>`.trim();
}

function renderHomeBody(catalogue: ChapterData[], activeClass: ClassNumber): string {
  const fullGuides = catalogue.filter((c) => isChapterEligibleForAds(c));
  const classChapters = catalogue.filter((c) => c.classNum === activeClass);
  const featured = fullGuides.slice(0, 12);

  return `
    <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;margin-bottom:24px;">
      <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;color:#4f46e5;text-transform:uppercase;">CBSE &amp; NCERT Framework · Classes 6–12 · ${fullGuides.length} Full Study Guides · ${catalogue.length} Syllabus Chapters</p>
      <h1 style="margin:0 0 12px 0;font-size:28px;line-height:1.25;color:#0f172a;">SmartStudy Hub — Free CBSE &amp; NCERT Study Notes, Formulas &amp; Practice (Classes 6–12)</h1>
      <p style="margin:0 0 16px 0;font-size:15px;color:#334155;">
        Explore independent, NCERT-aligned chapter-wise study guides, definitions, worked examples, formula sheets, academic calculators, and board exam preparation resources for Classes 6, 7, 8, 9, 10, 11, and 12—100% open to read without login.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${([6, 7, 8, 9, 10, 11, 12] as ClassNumber[])
          .map(
            (cls) =>
              `<a href="/?class=${cls}&amp;route=notes" style="display:inline-block;padding:8px 14px;border-radius:10px;font-size:13px;font-weight:700;text-decoration:none;${
                cls === activeClass
                  ? 'background:#4f46e5;color:#ffffff;'
                  : 'background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1;'
              }">Class ${cls} Notes</a>`
          )
          .join('')}
      </div>
    </section>

    <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;margin-bottom:24px;">
      <h2 style="margin:0 0 12px 0;font-size:20px;color:#0f172a;">Featured Independent Study Guides</h2>
      <p style="margin:0 0 16px 0;font-size:14px;color:#475569;">Complete chapter notes with conceptual explanations, key definitions, formulas, solved problems, and revision checklists:</p>
      <ul style="margin:0;padding-left:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;">
        ${featured
          .map(
            (ch) =>
              `<li><a href="/?class=${ch.classNum}&amp;route=notes&amp;chapter=${encodeURIComponent(ch.id)}" style="color:#0f766e;font-weight:700;text-decoration:none;">Class ${ch.classNum} · Ch ${ch.chapterNumber}: ${escapeHtml(ch.title)}</a><br /><span style="font-size:13px;color:#475569;">${escapeHtml(ch.overview.slice(0, 140))}${ch.overview.length > 140 ? '…' : ''}</span></li>`
          )
          .join('')}
      </ul>
    </section>

    <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
      <h2 style="margin:0 0 12px 0;font-size:20px;color:#0f172a;">Class ${activeClass} Curriculum Directory (${classChapters.length} Chapters)</h2>
      <ul style="margin:0;padding-left:20px;">
        ${classChapters
          .slice(0, 24)
          .map(
            (ch) =>
              `<li style="margin-bottom:8px;"><a href="/?class=${ch.classNum}&amp;route=notes&amp;chapter=${encodeURIComponent(ch.id)}" style="color:#4f46e5;font-weight:600;text-decoration:none;">Ch ${ch.chapterNumber}: ${escapeHtml(ch.title)}</a> (${escapeHtml(ch.bookTitle)}) — <span style="font-size:13px;color:#475569;">${escapeHtml(ch.overview.slice(0, 160))}</span></li>`
          )
          .join('')}
      </ul>
    </section>
  `;
}

function renderChapterBody(chapter: ChapterData): string {
  const subjectObj = SUBJECTS.find((s) => s.id === chapter.subjectId);
  const subjectName = subjectObj?.name || chapter.subjectId;
  const isComplete = isChapterEligibleForAds(chapter);

  return `
    <nav aria-label="Breadcrumb" style="margin-bottom:14px;font-size:13px;">
      <a href="/" style="color:#4f46e5;">Home</a> ›
      <a href="/?class=${chapter.classNum}&amp;route=notes" style="color:#4f46e5;">Class ${chapter.classNum} Notes</a> ›
      <span>${escapeHtml(subjectName)}</span>
    </nav>
    <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
      <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;color:#0f766e;">Class ${chapter.classNum} · ${escapeHtml(subjectName)} · ${escapeHtml(chapter.bookTitle)} · ${isComplete ? 'Independent Full Study Guide' : 'Syllabus Outline'}</p>
      <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;color:#0f172a;">Chapter ${chapter.chapterNumber}: ${escapeHtml(chapter.title)}</h1>
      <p style="margin:0 0 16px 0;font-size:15px;color:#334155;">${escapeHtml(chapter.overview)}</p>

      ${
        chapter.learningObjectives.length > 0
          ? `<section style="margin-bottom:20px;">
              <h2 style="font-size:18px;margin:0 0 8px 0;color:#0f172a;">Learning Objectives</h2>
              <ul style="margin:0;padding-left:20px;">
                ${chapter.learningObjectives.map((obj) => `<li>${escapeHtml(obj)}</li>`).join('')}
              </ul>
            </section>`
          : ''
      }

      ${
        chapter.definitions.length > 0
          ? `<section style="margin-bottom:20px;">
              <h2 style="font-size:18px;margin:0 0 8px 0;color:#0f172a;">Key Definitions</h2>
              <dl style="margin:0;">
                ${chapter.definitions
                  .map(
                    (d) =>
                      `<dt style="font-weight:700;margin-top:8px;">${escapeHtml(d.term)}</dt><dd style="margin:2px 0 0 16px;color:#334155;">${escapeHtml(d.meaning)}</dd>`
                  )
                  .join('')}
              </dl>
            </section>`
          : ''
      }

      ${
        chapter.formulas.length > 0
          ? `<section style="margin-bottom:20px;">
              <h2 style="font-size:18px;margin:0 0 8px 0;color:#0f172a;">Important Formulas &amp; Rules</h2>
              <ul style="margin:0;padding-left:20px;">
                ${chapter.formulas
                  .map(
                    (f) =>
                      `<li style="margin-bottom:6px;"><strong>${escapeHtml(f.name)}:</strong> <code>${escapeHtml(f.expression)}</code> — ${escapeHtml(f.symbols)}</li>`
                  )
                  .join('')}
              </ul>
            </section>`
          : ''
      }

      ${
        chapter.topics.length > 0
          ? `<section style="margin-bottom:20px;">
              <h2 style="font-size:18px;margin:0 0 10px 0;color:#0f172a;">Chapter Topics &amp; Concept Notes</h2>
              ${chapter.topics
                .map(
                  (t, idx) => `
                  <section style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:14px;">
                    <h3 style="font-size:17px;margin:0 0 8px 0;color:#1e293b;">${chapter.chapterNumber}.${idx + 1} ${escapeHtml(t.title)}</h3>
                    ${t.explanation.map((p) => `<p style="margin:0 0 8px 0;color:#334155;">${escapeHtml(p)}</p>`).join('')}
                    ${
                      t.keyPoints.length > 0
                        ? `<ul style="margin:6px 0 0 0;padding-left:20px;">${t.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join('')}</ul>`
                        : ''
                    }
                  </section>`
                )
                .join('')}
            </section>`
          : ''
      }

      ${
        chapter.summary
          ? `<section style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:16px;">
              <h2 style="font-size:18px;margin:0 0 8px 0;color:#0f172a;">Chapter Summary</h2>
              <p style="margin:0;color:#334155;">${escapeHtml(chapter.summary)}</p>
            </section>`
          : ''
      }
    </article>
  `;
}

function renderNotesDirectoryBody(
  catalogue: ChapterData[],
  activeClass: ClassNumber,
  activeSubjectId?: string
): string {
  const classSubjects = SUBJECTS.filter((s) => s.classes.includes(activeClass));
  const filtered = catalogue.filter(
    (c) =>
      c.classNum === activeClass &&
      (!activeSubjectId || c.subjectId === activeSubjectId)
  );
  return `
    <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
      <h1 style="margin:0 0 10px 0;font-size:26px;color:#0f172a;">Class ${activeClass} NCERT &amp; CBSE Curriculum Study Notes</h1>
      <p style="margin:0 0 16px 0;font-size:14px;color:#475569;">Browse all ${filtered.length} curriculum chapters for Class ${activeClass}. All notes and syllabus outlines are completely free and open without registration.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px;">
        ${([6, 7, 8, 9, 10, 11, 12] as ClassNumber[])
          .map(
            (cls) =>
              `<a href="/?class=${cls}&amp;route=notes" style="padding:6px 12px;border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;${
                cls === activeClass
                  ? 'background:#4f46e5;color:#ffffff;'
                  : 'background:#f1f5f9;color:#1e293b;'
              }">Class ${cls}</a>`
          )
          .join('')}
      </div>
      ${classSubjects
        .filter((s) => !activeSubjectId || s.id === activeSubjectId)
        .map((sub) => {
          const subChs = filtered.filter((c) => c.subjectId === sub.id);
          if (subChs.length === 0) return '';
          return `
            <section style="margin-bottom:20px;border-top:1px solid #e2e8f0;padding-top:16px;">
              <h2 style="margin:0 0 10px 0;font-size:19px;color:#0f766e;">${escapeHtml(sub.name)} (${subChs.length} Chapters)</h2>
              <ul style="margin:0;padding-left:20px;">
                ${subChs
                  .map(
                    (ch) =>
                      `<li style="margin-bottom:8px;"><a href="/?class=${ch.classNum}&amp;route=notes&amp;chapter=${encodeURIComponent(ch.id)}" style="font-weight:700;color:#1e293b;">Chapter ${ch.chapterNumber}: ${escapeHtml(ch.title)}</a> — <span style="font-size:13px;color:#475569;">${escapeHtml(ch.overview.slice(0, 180))}</span></li>`
                  )
                  .join('')}
              </ul>
            </section>
          `;
        })
        .join('')}
    </section>
  `;
}

function renderStaticPageBody(route: string, catalogue: ChapterData[]): string {
  switch (route) {
    case 'about':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">About SmartStudy Hub</h1>
          <p>SmartStudy Hub is a free, mobile-first educational platform built for CBSE and NCERT students across Classes 6 to 12. Our mission is to make structured study guides, formula sheets, worked examples, practice quizzes, flashcards, and academic planning tools openly accessible.</p>
          <p>All 53 original Full Study Guides and 363 curriculum syllabus outlines can be read immediately without creating an account. SmartStudy Hub is an independent educational resource and is not affiliated with or endorsed by CBSE or NCERT.</p>
        </article>`;
    case 'privacy':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Privacy Policy — SmartStudy Hub</h1>
          <p>SmartStudy Hub respects student privacy. Core curriculum notes and study calculators are available without registration. Study progress (selected class, bookmarks, flashcards, and planner tasks) is stored in your browser's local storage and optionally synced to Firebase Authentication &amp; Cloud Firestore if you sign in.</p>
          <p>On eligible complete study-guide articles only (maximum 2 placements per article), Google AdSense may serve non-intrusive ads subject to your Cookie &amp; Advertising Preferences.</p>
        </article>`;
    case 'terms':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Terms of Service — SmartStudy Hub</h1>
          <p>SmartStudy Hub provides independent NCERT-aligned educational explanations, worked examples, and practice assessments for personal academic study across Classes 6–12.</p>
        </article>`;
    case 'sources':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Curriculum Sources &amp; Academic References</h1>
          <p>Curriculum structure aligns with official NCERT Rationalised and 2024–27 textbooks including Ganita Prakash (Class 6), Curiosity, Poorvi, Ganita Manjari, and senior secondary Class 11–12 textbooks (<a href="https://ncert.nic.in/textbook.php" rel="noopener noreferrer">ncert.nic.in</a>).</p>
        </article>`;
    case 'contact':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Contact &amp; Academic Support</h1>
          <p>Need to report a content correction, formula typo, or technical issue? Contact SmartStudy Hub support at <a href="mailto:luckytripathi319@gmail.com">luckytripathi319@gmail.com</a> or use the interactive Report Error form once loaded.</p>
        </article>`;
    case 'faq':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Frequently Asked Questions</h1>
          <p>Find answers about SmartStudy Hub's free Class 6–12 curriculum guides, offline study support, spaced-repetition flashcards, and Firebase account synchronization.</p>
        </article>`;
    case 'tools':
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">Student Calculators &amp; Study Utilities</h1>
          <p>Calculate CBSE percentage, CGPA/grade conversion, subject attendance percentage, Pomodoro focus intervals, and daily study target projections.</p>
        </article>`;
    case 'sitemap': {
      const fullGuides = catalogue.filter((c) => isChapterEligibleForAds(c));
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">SmartStudy Hub HTML Sitemap</h1>
          <p>Browse all open public study guides across Classes 6–12 (${fullGuides.length} complete study guides and ${catalogue.length} total syllabus chapters):</p>
          <ul>
            ${fullGuides
              .map(
                (ch) =>
                  `<li><a href="/?class=${ch.classNum}&amp;route=notes&amp;chapter=${encodeURIComponent(ch.id)}">Class ${ch.classNum} · Ch ${ch.chapterNumber}: ${escapeHtml(ch.title)}</a></li>`
              )
              .join('')}
          </ul>
        </article>`;
    }
    default:
      return `
        <article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h1 style="margin:0 0 12px 0;font-size:26px;">SmartStudy Hub Interactive Student Feature</h1>
          <p>Loading interactive SmartStudy Hub workspace. All <a href="/?route=notes">Classes 6–12 Curriculum Study Notes</a> remain publicly accessible without login.</p>
        </article>`;
  }
}

export function applyPublicSsrContentAndMetadata(
  html: string,
  query: Record<string, unknown> = {}
): string {
  const rawRoute = normalizeQueryString(query.route).toLowerCase() || 'home';
  const rawChapter = normalizeQueryString(query.chapter);
  const rawSubject = normalizeQueryString(query.subject).toLowerCase();
  const parsedClass = parseValidClass(normalizeQueryString(query.class));

  const catalogue = getCatalogue();
  const matchedChapter = rawChapter
    ? catalogue.find((c) => c.id === rawChapter) || null
    : null;

  const effectiveClass: ClassNumber = matchedChapter
    ? matchedChapter.classNum
    : parsedClass || 10;
  const effectiveSubjectId = matchedChapter
    ? matchedChapter.subjectId
    : rawSubject || undefined;

  let pageTitle = DEFAULT_TITLE;
  let pageDescription = DEFAULT_DESCRIPTION;
  let canonicalUrl = buildCanonicalUrl({
    route: rawRoute,
    classNum: parsedClass,
    chapterId: matchedChapter?.id,
    subjectId: rawSubject || undefined,
  });

  let bodyHtml = '';

  if (matchedChapter && (rawRoute === 'notes' || rawRoute === 'home')) {
    const subName =
      SUBJECTS.find((s) => s.id === matchedChapter.subjectId)?.name ||
      matchedChapter.subjectId;
    pageTitle = `Class ${matchedChapter.classNum} ${subName} Ch ${matchedChapter.chapterNumber}: ${matchedChapter.title} | SmartStudy Hub`;
    pageDescription = matchedChapter.overview.slice(0, 158);
    canonicalUrl = buildCanonicalUrl({
      route: 'notes',
      classNum: matchedChapter.classNum,
      chapterId: matchedChapter.id,
    });
    bodyHtml = renderChapterBody(matchedChapter);
  } else if (rawRoute === 'notes') {
    pageTitle = `Class ${effectiveClass} CBSE & NCERT Study Notes | SmartStudy Hub`;
    pageDescription = `Browse chapter-wise Class ${effectiveClass} CBSE & NCERT study guides, formulas, definitions, and solved examples on SmartStudy Hub.`;
    canonicalUrl = buildCanonicalUrl({
      route: 'notes',
      classNum: effectiveClass,
      subjectId: effectiveSubjectId,
    });
    bodyHtml = renderNotesDirectoryBody(
      catalogue,
      effectiveClass,
      effectiveSubjectId
    );
  } else if (rawRoute === 'home') {
    canonicalUrl = buildCanonicalUrl({
      route: 'home',
      classNum: parsedClass,
    });
    bodyHtml = renderHomeBody(catalogue, effectiveClass);
  } else if (isPublicContentRoute(rawRoute)) {
    const titlePrefix: Record<string, string> = {
      about: 'About SmartStudy Hub',
      privacy: 'Privacy Policy — SmartStudy Hub',
      terms: 'Terms of Service — SmartStudy Hub',
      sources: 'Curriculum Sources & NCERT Alignment — SmartStudy Hub',
      contact: 'Contact & Support — SmartStudy Hub',
      faq: 'Frequently Asked Questions — SmartStudy Hub',
      tools: 'Student Calculators & Study Tools — SmartStudy Hub',
      sitemap: 'HTML Sitemap — SmartStudy Hub',
    };
    pageTitle = titlePrefix[rawRoute] || DEFAULT_TITLE;
    canonicalUrl = buildCanonicalUrl({ route: rawRoute });
    bodyHtml = renderStaticPageBody(rawRoute, catalogue);
  } else if (isRestrictedAdRoute(rawRoute)) {
    pageTitle = `Student Workspace — SmartStudy Hub`;
    canonicalUrl = buildCanonicalUrl({ route: rawRoute });
    bodyHtml = renderStaticPageBody(rawRoute, catalogue);
  } else {
    bodyHtml = renderHomeBody(catalogue, effectiveClass);
  }

  let updated = html;

  const escapedTitle = escapeHtml(pageTitle);
  const escapedDesc = escapeHtml(pageDescription);
  const escapedCanonical = escapeHtml(canonicalUrl);

  updated = updated.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapedTitle}</title>`
  );
  updated = updated.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapedDesc}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapedDesc}" />`
  );
  updated = updated.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapedCanonical}" />`
  );

  const ssrWrapped = `<!-- SSR_ROOT_START -->\n${renderShellWrapper(bodyHtml)}\n<!-- SSR_ROOT_END -->`;
  if (
    updated.includes('<!-- SSR_ROOT_START -->') &&
    updated.includes('<!-- SSR_ROOT_END -->')
  ) {
    updated = updated.replace(
      /<!-- SSR_ROOT_START -->[\s\S]*?<!-- SSR_ROOT_END -->/,
      () => ssrWrapped
    );
  }

  return updated;
}
