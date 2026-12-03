import React, { useState, useEffect } from 'react';
import {
  ActiveRoute,
  ClassNumber,
  ErrorReportItem,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import { ExternalLink, CheckCircle2 } from 'lucide-react';

interface LegalAndSupportViewProps {
  activePage:
    | 'about'
    | 'privacy'
    | 'terms'
    | 'contact'
    | 'sources'
    | 'faq'
    | 'sitemap';
  onNavigate: (route: ActiveRoute) => void;
  errorReports: ErrorReportItem[];
  onAddErrorReport: (report: ErrorReportItem) => void;
  darkMode: boolean;
  onOpenCookieSettings?: () => void;
  selectedClass?: ClassNumber;
}

export const LegalAndSupportView: React.FC<LegalAndSupportViewProps> = ({
  activePage,
  onNavigate,
  errorReports,
  onAddErrorReport,
  darkMode,
  onOpenCookieSettings,
  selectedClass,
}) => {
  // Contact / Report Error state
  const [category, setCategory] = useState<ErrorReportItem['category']>('Content Correction');
  const [repClass, setRepClass] = useState<ClassNumber>(selectedClass || 10);

  useEffect(() => {
    if (selectedClass) {
      setRepClass(selectedClass);
    }
  }, [selectedClass]);

  const [repSubject, setRepSubject] = useState('Mathematics');
  const [repChapter, setRepChapter] = useState('');
  const [repDesc, setRepDesc] = useState('');
  const [submittedBanner, setSubmittedBanner] = useState(false);


  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repDesc.trim()) return;
    const item: ErrorReportItem = {
      id: `rep-${Date.now()}`,
      createdAt: new Date().toISOString(),
      category,
      classNum: repClass,
      subject: repSubject.trim(),
      chapterTitle: repChapter.trim() || undefined,
      description: repDesc.trim(),
      status: 'Saved Locally',
    };
    onAddErrorReport(item);
    setRepDesc('');
    setSubmittedBanner(true);
    setTimeout(() => setSubmittedBanner(false), 4000);
  };

  const cardClass = `rounded-2xl border p-6 sm:p-8 ${
    darkMode
      ? 'bg-slate-900 border-slate-800 text-slate-100'
      : 'bg-white border-slate-200 text-slate-900'
  }`;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Sub-navigation for Legal, Support & Admin Pages */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {(
          [
            { id: 'about', label: 'About SmartStudy Hub' },
            { id: 'sources', label: 'Content Sources (NCERT)' },
            { id: 'faq', label: 'Help & FAQ' },
            { id: 'contact', label: 'Contact & Report Error' },
            { id: 'privacy', label: 'Privacy Policy' },
            { id: 'terms', label: 'Terms & Conditions' },
            { id: 'sitemap', label: 'Sitemap' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activePage === tab.id
                ? 'bg-teal-700 text-white'
                : darkMode
                ? 'bg-slate-900 border border-slate-800 text-slate-300'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activePage === 'about' && (
        <div className={cardClass}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">
            About SmartStudy Hub
          </h1>
          <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <p>
              <strong>SmartStudy Hub</strong> is a free, mobile-first educational learning platform designed for students in <strong>Classes 6 to 12</strong> following the CBSE and NCERT curriculum framework.
            </p>
            <p>
              Our mission is to make well-structured chapter notes, worked examples, formula sheets, practice MCQs, flashcards, study planning tools, and educational calculators accessible on any Android phone, tablet, or desktop browser without subscriptions or paywalls.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Independent Educational Disclaimer
            </h2>
            <p>
              SmartStudy Hub is not affiliated with or endorsed by CBSE/NCERT.
            </p>
            <p>
              SmartStudy Hub is an independent educational study resource. All study notes, explanations, worked examples, and practice questions are original educational explanations written to align with the prescribed curriculum framework.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              100% Free Core Curriculum Access
            </h2>
            <p>
              All core NCERT-aligned chapter notes, custom chapters, PDF/print export, objective quizzes, flashcards, and educational calculators remain 100% free without locked chapters or paywalls. An optional upcoming Premium plan (₹99/month, currently marked Coming Soon) is planned only to expand daily server-side AI generation quotas for heavy users.
            </p>
          </div>
        </div>
      )}

      {activePage === 'privacy' && (
        <div className={cardClass}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold">
              Privacy Policy &amp; Cookie Disclosure
            </h1>
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Manage Cookie &amp; Ad Preferences
              </button>
            )}
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <p className="text-xs text-slate-500">
              <strong>Last Updated:</strong> November 2026 · <strong>Publisher ID:</strong> <code>ca-pub-2767233334595775</code>
            </p>

            <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-medium">
              Disclaimer: SmartStudy Hub is an independent free educational study platform and is not affiliated with or endorsed by CBSE or NCERT.
            </div>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                1. Educational Mission &amp; Data Storage
              </h2>
              <p>
                SmartStudy Hub provides 100% free curriculum resources for students in Classes 6 to 12. Your active class selection, chapter bookmarks, completed topics, flashcard spaced repetition data (SM-2), quiz attempts, and study planner tasks are stored locally on your device via <code>localStorage</code> or synchronized through Firebase Authentication and Firestore when you log into your student account.
              </p>
              <p>
                You can export your complete educational progress as a JSON file or clear your stored data at any time from the <strong>Progress</strong> page.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                2. Advertising Technologies, Google AdSense &amp; Cookies
              </h2>
              <p>
                To maintain free educational access for all students without paywalls, subscriptions, or locked study modules, SmartStudy Hub integrates with <strong>Google AdSense</strong> (operated by Google LLC and Google Ireland Limited).
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li>
                  <strong>DoubleClick DART Cookies:</strong> Third-party vendors, including Google, use cookies and similar technologies to serve ads based on a user's prior visits to SmartStudy Hub or other websites across the Internet.
                </li>
                <li>
                  <strong>Personalized vs. Non-Personalized Advertising:</strong>
                  <br />
                  - When you grant consent (&ldquo;Accept All&rdquo;), Google and authorized partners may serve personalized advertisements tailored to your general interests based on past browsing activity.
                  <br />
                  - When you decline marketing cookies or choose &ldquo;Essential Only&rdquo;, SmartStudy Hub instructs the AdSense library (<code>requestNonPersonalizedAds = 1</code>) to serve only non-personalized or contextual ads. Non-personalized ads use contextual information (such as the general subject page being viewed) rather than past user browsing history.
                </li>
                <li>
                  <strong>Authorized Digital Sellers (ads.txt):</strong> In compliance with IAB standards and Google requirements, our official authorized seller declaration is maintained at <code>/ads.txt</code> on our root domain (Publisher ID: <code>pub-2767233334595775</code>).
                </li>
                <li>
                  <strong>Strict Publisher-Content Ad Placement Policy:</strong> Advertisements are restricted exclusively to complete, full-length study-notes articles (at most two non-intrusive placements per article) for non-Premium visitors. Ads are <em>never</em> displayed on login or signup screens, loading/error screens, outline-only syllabus pages, active quizzes or quiz results, flashcard review sessions, AI Tutor conversations, study planner views, or account settings.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                3. Your Privacy Choices &amp; Opt-Out Mechanisms
              </h2>
              <p>
                You have full control over your advertising and cookie preferences:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li>
                  <strong>In-App Preference Center:</strong> Use the &ldquo;Manage Cookie &amp; Ad Preferences&rdquo; button above or the permanent &ldquo;Cookie &amp; Ad Settings&rdquo; link in the website footer to adjust your choices anytime.
                </li>
                <li>
                  <strong>Google Ad Settings:</strong> You can opt out of personalized advertising by visiting Google&apos;s ad settings at{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 dark:text-teal-400 underline font-medium"
                  >
                    https://adssettings.google.com
                  </a>.
                </li>
                <li>
                  <strong>Industry Opt-Out Portals:</strong> You can opt out of third-party interest-based advertising via the Digital Advertising Alliance at{' '}
                  <a
                    href="https://optout.aboutads.info"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 dark:text-teal-400 underline font-medium"
                  >
                    optout.aboutads.info
                  </a>{' '}
                  or the Network Advertising Initiative at{' '}
                  <a
                    href="https://optout.networkadvertising.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 dark:text-teal-400 underline font-medium"
                  >
                    optout.networkadvertising.org
                  </a>.
                </li>
                <li>
                  <strong>Browser Controls:</strong> Most web browsers allow you to block third-party cookies or enable &ldquo;Do Not Track&rdquo; / Global Privacy Control. SmartStudy Hub continues to function normally even if an ad blocker or strict cookie restriction is active.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                4. Child Safety &amp; Student Privacy Commitment
              </h2>
              <p>
                SmartStudy Hub is an educational resource for secondary and senior school students. We strictly adhere to child privacy best practices:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <li>We do not sell, rent, or trade student personal information to any third parties.</li>
                <li>No student identity documents, phone numbers, or physical addresses are required or requested to study.</li>
                <li>AI Tutor tutoring interactions are processed server-side through secure rate-limited API endpoints without building behavioral marketing profiles.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                5. Privacy Questions &amp; Data Inquiries
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                If you have questions about this Privacy Policy, your stored data, or cookie preferences, please contact our administrative team via email at{' '}
                <a
                  href="mailto:luckytripathi319@gmail.com"
                  className="text-teal-600 dark:text-teal-400 underline font-semibold"
                >
                  luckytripathi319@gmail.com
                </a>{' '}
                or submit a ticket through the Contact &amp; Report an Error tab.
              </p>
            </section>
          </div>
        </div>
      )}

      {activePage === 'terms' && (
        <div className={cardClass}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">
            Terms and Conditions
          </h1>
          <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Educational Use &amp; Accuracy Limitations
            </h2>
            <p>
              SmartStudy Hub provides original study notes, summaries, worked examples, and calculators as supplementary learning aids. While every verified chapter is carefully checked against official curriculum outlines, students should always consult their official NCERT textbooks and school teachers as the primary authoritative reference for board and school examinations.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Intellectual Property &amp; Copyright Respect
            </h2>
            <p>
              Textbook titles and curriculum chapter sequences are referenced for educational identification under fair-dealing guidelines. SmartStudy Hub does not reproduce copyrighted NCERT textbooks verbatim and does not claim ownership over third-party trademarks or official board publications.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. User-Created Custom Notes
            </h2>
            <p>
              Users may create custom chapters, topics, flashcards, and quiz questions. User-created content is labeled <strong>Custom</strong> so it is never confused with verified NCERT syllabus material.
            </p>
          </div>
        </div>
      )}

      {activePage === 'sources' && (
        <div className={cardClass}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">
            Official Curriculum References &amp; Content Sources
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            SmartStudy Hub verifies chapter titles and syllabus structure against official NCERT publications. Below are the direct reference links to official NCERT textbook portals:
          </p>

          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="font-bold">
                Class 6 Mathematics — Ganita Prakash (NCERT 2024–25 Edition, Chapters 1 to 10)
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Status: All 10 chapters individually verified and populated with original notes.
              </div>
              <a
                href="https://ncert.nic.in/textbook.php?fegp1=5-10"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline mt-2"
              >
                https://ncert.nic.in/textbook.php?fegp1=5-10
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="font-bold">
                NCERT Official Textbooks Portal (Classes 1 to 12)
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Official repository for Curiosity (Class 6 Science), Poorvi (Class 6 English), Malhar (Class 6 Hindi),Exploring Society, and Rationalised NCERT textbooks for Classes 7–12.
              </div>
              <a
                href="https://ncert.nic.in/textbook.php"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline mt-2"
              >
                https://ncert.nic.in/textbook.php
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {activePage === 'faq' && (
        <div className={cardClass}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">
            Help &amp; Frequently Asked Questions (FAQ)
          </h1>
          <div className="space-y-4 text-sm">
            <div>
              <h2 className="font-bold text-base mb-1">
                1. Is SmartStudy Hub completely free?
              </h2>
              <p className="text-slate-600 dark:text-slate-300">
                Yes. All chapter notes, quizzes, flashcards, study planner tasks, PDF/print exports, and educational calculators are 100% free with no subscriptions or locked chapters.
              </p>
            </div>
            <div>
              <h2 className="font-bold text-base mb-1">
                2. How do I download or print chapter notes as a PDF on Android or Desktop?
              </h2>
              <p className="text-slate-600 dark:text-slate-300">
                Open any chapter in the <strong>Notes</strong> section and tap the <strong>Print / Save PDF</strong> button in the top toolbar. In your browser’s print dialog, select "Save as PDF" to save a clean, margin-formatted PDF without navigation bars.
              </p>
            </div>
            <div>
              <h2 className="font-bold text-base mb-1">
                3. Where are my custom notes, bookmarks, and study tasks saved?
              </h2>
              <p className="text-slate-600 dark:text-slate-300">
                Your bookmarks, study progress, flashcards, and planner tasks are saved locally in your browser&apos;s <code>localStorage</code> for immediate access and synchronize to Firebase Firestore when you sign in to your verified student account. You can also export a JSON backup file anytime from the <strong>Progress</strong> page.
              </p>
            </div>
          </div>
        </div>
      )}

      {activePage === 'contact' && (
        <div className={cardClass}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Contact, Feedback &amp; Report an Error
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Support, curriculum suggestions, textbook corrections, and technical inquiries.
          </p>

          <div className="mb-6 p-4 rounded-xl border border-teal-500/30 bg-teal-500/10 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
            <div className="font-bold text-teal-800 dark:text-teal-300 text-sm">
              Official Publisher &amp; Administrative Support
            </div>
            <p>
              Direct Email:{' '}
              <a
                href="mailto:luckytripathi319@gmail.com"
                className="font-semibold text-teal-700 dark:text-teal-400 underline"
              >
                luckytripathi319@gmail.com
              </a>{' '}
              · Typical turnaround: 24–48 hours for textbook errata and verified syllabus suggestions.
            </p>
          </div>

          {submittedBanner && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Your report has been saved to your browser&apos;s feedback log. For urgent inquiries, email luckytripathi319@gmail.com directly.
            </div>
          )}

          <form onSubmit={handleReportSubmit} className="space-y-4 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Report Type
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ErrorReportItem['category'])
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  <option value="Content Correction">Content Correction</option>
                  <option value="Technical Bug">Technical Bug</option>
                  <option value="Question Suggestion">Question Suggestion</option>
                  <option value="General Feedback">General Feedback</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Class</label>
                <select
                  value={repClass}
                  onChange={(e) =>
                    setRepClass(Number(e.target.value) as ClassNumber)
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  {CLASS_LIST.map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={repSubject}
                  onChange={(e) => setRepSubject(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Chapter / Topic Reference (optional)
              </label>
              <input
                type="text"
                value={repChapter}
                onChange={(e) => setRepChapter(e.target.value)}
                placeholder="e.g., Ganita Prakash Chapter 5 Prime Time"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Detailed Description * (Do not include sensitive personal information)
              </label>
              <textarea
                rows={3}
                required
                value={repDesc}
                onChange={(e) => setRepDesc(e.target.value)}
                placeholder="Describe the formula, typo, or suggestion clearly..."
                className={`w-full px-3 py-2 rounded-lg border text-sm ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
            >
              Save Feedback / Error Report
            </button>
          </form>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold mb-3">
              Recorded Feedback &amp; Error Reports ({errorReports.length})
            </h2>
            {errorReports.length === 0 ? (
              <p className="text-xs text-slate-500">
                No error reports submitted in this browser yet.
              </p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {errorReports.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <div className="font-semibold">
                      {r.category} · Class {r.classNum} {r.subject}{' '}
                      {r.chapterTitle ? `(${r.chapterTitle})` : ''}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">
                      {r.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activePage === 'sitemap' && (
        <div className={cardClass}>
          <h1 className="text-2xl font-bold mb-4">
            SmartStudy Hub — Complete Sitemap
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <h2 className="font-bold text-teal-700 dark:text-teal-400 mb-2">
                Core Student Modules
              </h2>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="hover:underline"
                  >
                    Home Dashboard &amp; Global Search
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('notes')}
                    className="hover:underline"
                  >
                    Classes 6–12 Chapter-Wise Notes &amp; Custom Notes Builder
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('quizzes')}
                    className="hover:underline"
                  >
                    Practice MCQ Quizzes &amp; Answer Explanations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('flashcards')}
                    className="hover:underline"
                  >
                    Flashcards &amp; Spaced Revision Deck
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('planner')}
                    className="hover:underline"
                  >
                    Study Planner, Daily Goals &amp; Exam Countdown
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('progress')}
                    className="hover:underline"
                  >
                    Progress Tracking, Bookmarks &amp; JSON Backup
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('tools')}
                    className="hover:underline"
                  >
                    8 Educational Calculators &amp; Study Utilities
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-bold text-teal-700 dark:text-teal-400 mb-2">
                Information, Legal &amp; Configuration Pages
              </h2>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="hover:underline"
                  >
                    About SmartStudy Hub
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('sources')}
                    className="hover:underline"
                  >
                    Official NCERT Content Sources
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('faq')}
                    className="hover:underline"
                  >
                    Help &amp; FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="hover:underline"
                  >
                    Contact &amp; Report an Error
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy')}
                    className="hover:underline"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('terms')}
                    className="hover:underline"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
