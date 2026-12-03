import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ADSENSE_PUBLISHER_ID,
  ADSENSE_SELLER_RECORD,
  MAX_VISIBLE_ADS_PER_PAGE,
  applyRouteAdSenseHtmlPolicy,
  containsBoilerplateFiller,
  isChapterEligibleForAds,
  isPublicContentRoute,
  isRestrictedAdRoute,
  isRouteAdScriptEligible,
  shouldRenderAdPlacement,
} from './adsensePolicy';
import { applyPublicSsrContentAndMetadata } from './ssrHtmlShell';
import { INITIAL_CHAPTERS } from '../data/curriculumData';
import { buildCompleteCurriculumCatalogue } from '../data/ncertSyllabusCatalogue';

describe('Google AdSense Policy Compliance & Quality Auditing', () => {
  it('strictly restricts AdSlot placements to substantive notes articles only (max 2 ads per page)', () => {
    const catalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
    const fullChapter = catalogue.find((c) => isChapterEligibleForAds(c))!;
    const outlineChapter = catalogue.find((c) => !isChapterEligibleForAds(c))!;

    assert.equal(MAX_VISIBLE_ADS_PER_PAGE, 2);
    assert.ok(fullChapter, 'Expected at least one complete study guide');
    assert.ok(outlineChapter, 'Expected syllabus outline chapters');

    // Eligible: Free user viewing complete notes chapter, max 2 placements (index 0 and 1)
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_inline',
        placementIndex: 0,
        isPremium: false,
        activeChapter: fullChapter,
      }),
      true
    );
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_end',
        placementIndex: 1,
        isPremium: false,
        activeChapter: fullChapter,
      }),
      true
    );
    // 3rd placement must never render
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_end',
        placementIndex: 2,
        isPremium: false,
        activeChapter: fullChapter,
      }),
      false
    );

    // Outline-only chapters, directory views, Premium users, and non-notes screens must render ZERO ads
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_end',
        placementIndex: 0,
        isPremium: false,
        activeChapter: outlineChapter,
      }),
      false
    );
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_end',
        placementIndex: 0,
        isPremium: false,
        activeChapter: null,
      }),
      false
    );
    assert.equal(
      shouldRenderAdPlacement({
        route: 'notes',
        placement: 'notes_inline',
        placementIndex: 0,
        isPremium: true,
        activeChapter: fullChapter,
      }),
      false
    );

    for (const nonArticleRoute of ['home', 'quizzes', 'chat', 'ai-study', 'flashcards', 'planner', 'profile', 'admin', 'pricing']) {
      assert.equal(
        shouldRenderAdPlacement({
          route: nonArticleRoute,
          placement: 'notes_end',
          placementIndex: 0,
          isPremium: false,
          activeChapter: fullChapter,
        }),
        false,
        `Route "${nonArticleRoute}" must NEVER render display ad placements.`
      );
    }
  });

  it('strips AdSense script from HTML responses on restricted/interactive routes', async () => {
    const fs = await import('node:fs/promises');
    const html = await fs.readFile('index.html', 'utf8');

    // Public study notes route retains canonical single AdSense tag
    const notesHtml = applyRouteAdSenseHtmlPolicy(html, 'notes');
    const scriptMatches = notesHtml.match(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g) || [];
    assert.equal(scriptMatches.length, 1, 'Expected exactly 1 AdSense script tag on eligible public route');

    // Interactive/restricted routes must strip AdSense script tag cleanly
    for (const restricted of ['quizzes', 'chat', 'ai-study', 'flashcards', 'planner', 'profile', 'admin', 'pricing', 'papers', 'evaluator', 'rpg', 'offline', 'progress']) {
      assert.equal(isRestrictedAdRoute(restricted), true);
      assert.equal(isRouteAdScriptEligible(restricted), false);
      const stripped = applyRouteAdSenseHtmlPolicy(html, restricted);
      assert.equal(
        stripped.includes('adsbygoogle.js'),
        false,
        `AdSense script must be stripped on restricted route "${restricted}"`
      );
    }
  });

  it('purges boilerplate mad-libs filler across all 363 curriculum chapters', () => {
    const catalogue = buildCompleteCurriculumCatalogue(INITIAL_CHAPTERS);
    const fullCount = catalogue.filter((c) => isChapterEligibleForAds(c)).length;
    assert.ok(fullCount >= 50, `Expected >= 50 complete chapters, got ${fullCount}`);

    for (const ch of catalogue) {
      assert.equal(
        containsBoilerplateFiller(ch),
        false,
        `Boilerplate template text detected in chapter ${ch.id}`
      );
    }
  });

  it('guarantees public educational routes allow guest access without forcing sign-in', () => {
    const publicLegalRoutes = ['about', 'privacy', 'terms', 'contact', 'sources', 'faq', 'sitemap'];
    const publicContentRoutes = ['home', 'notes', 'tools', ...publicLegalRoutes];

    for (const r of publicContentRoutes) {
      assert.equal(isPublicContentRoute(r), true, `Expected "${r}" to be a public content route`);
    }
    assert.equal(isRestrictedAdRoute('pricing'), true, 'Pricing route must remain restricted from ads');
  });

  it('guarantees ads.txt, robots.txt, and sitemap.xml are AdSense & crawler compliant', async () => {
    const fs = await import('node:fs/promises');
    const adsTxt = await fs.readFile('public/ads.txt', 'utf8');
    assert.ok(adsTxt.includes(ADSENSE_SELLER_RECORD));
    assert.ok(ADSENSE_PUBLISHER_ID.includes('ca-pub-2767233334595775'));

    const robotsTxt = await fs.readFile('public/robots.txt', 'utf8');
    assert.ok(robotsTxt.includes('User-agent: *'));
    assert.ok(robotsTxt.includes('User-agent: Mediapartners-Google'));
    assert.ok(robotsTxt.includes('Allow: /'));
    assert.ok(robotsTxt.includes('Sitemap: https://smartstudyhub.ai.studio/sitemap.xml'));

    const sitemapXml = await fs.readFile('public/sitemap.xml', 'utf8');
    assert.ok(sitemapXml.includes('https://smartstudyhub.ai.studio/'));
    assert.equal(sitemapXml.includes('smartstudyhub.edu'), false);
    assert.equal(sitemapXml.includes('route=quizzes'), false);
    assert.equal(sitemapXml.includes('route=chat'), false);
    assert.equal(sitemapXml.includes('route=ai-study'), false);
    assert.equal(sitemapXml.includes('route=flashcards'), false);
    assert.equal(sitemapXml.includes('route=planner'), false);
    assert.equal(sitemapXml.includes('route=legal'), false);
  });

  it('renders route-specific public educational HTML and canonical metadata without blocking splash screens', async () => {
    const fs = await import('node:fs/promises');
    const baseHtml = await fs.readFile('index.html', 'utf8');

    // 1. Homepage '/'
    const homeHtml = applyRouteAdSenseHtmlPolicy(
      applyPublicSsrContentAndMetadata(baseHtml, {}),
      ''
    );
    assert.equal(homeHtml.includes('ssh-initial-splash'), false);
    assert.equal(homeHtml.includes('Taking longer than usual'), false);
    assert.ok(homeHtml.includes('<link rel="canonical" href="https://smartstudyhub.ai.studio/" />'));
    assert.ok(homeHtml.includes('Featured Independent Study Guides'));
    assert.ok(homeHtml.includes('href="/?class=10&amp;route=notes"'));
    assert.ok(homeHtml.includes('adsbygoogle.js'));

    // 2. Public chapter page '/?class=10&route=notes&chapter=c10-sci-ch1'
    const chapterSsr = applyPublicSsrContentAndMetadata(baseHtml, {
      class: '10',
      route: 'notes',
      chapter: 'c10-sci-ch1',
    });
    const chapterHtml = applyRouteAdSenseHtmlPolicy(chapterSsr, 'notes');
    assert.ok(
      chapterHtml.includes(
        '<link rel="canonical" href="https://smartstudyhub.ai.studio/?class=10&amp;route=notes&amp;chapter=c10-sci-ch1" />'
      )
    );
    assert.ok(chapterHtml.includes('Chemical Reactions and Equations'));
    assert.ok(chapterHtml.includes('Key Definitions'));
    assert.ok(chapterHtml.includes('Chapter Topics &amp; Concept Notes'));
    assert.ok(chapterHtml.includes('adsbygoogle.js'));

    // 3. Static public route '/?route=about'
    const aboutHtml = applyRouteAdSenseHtmlPolicy(
      applyPublicSsrContentAndMetadata(baseHtml, { route: 'about' }),
      'about'
    );
    assert.ok(
      aboutHtml.includes(
        '<link rel="canonical" href="https://smartstudyhub.ai.studio/?route=about" />'
      )
    );
    assert.ok(aboutHtml.includes('<h1>') || aboutHtml.includes('About SmartStudy Hub'));

    // 4. Restricted interactive route '/?route=quizzes' strips AdSense & sets noindex
    const quizzesHtml = applyRouteAdSenseHtmlPolicy(
      applyPublicSsrContentAndMetadata(baseHtml, { route: 'quizzes' }),
      'quizzes'
    );
    assert.equal(quizzesHtml.includes('adsbygoogle.js'), false);
    assert.ok(quizzesHtml.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.ok(quizzesHtml.includes('SmartStudy Hub Interactive Student Feature'));
  });
});
