import React, { useState } from 'react';
import {
  ActiveRoute,
  DailyUsageLimitsConfig,
  DailyUsageState,
  UserAccount,
} from '../types/study';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  PREMIUM_PRICE_INR_PER_MONTH,
  evaluateDailyQuota,
  getNextUtcMidnightIso,
} from '../utils/aiStudyEngine';
import { isAccountPremium } from '../firebase';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Lock,
  BookOpen,
  MessageSquare,
  HelpCircle,
  Layers,
  Search,
  FileText,
  FileCheck2,
  Info,
  ArrowRight,
} from 'lucide-react';

interface PricingAndPlansViewProps {
  currentUser: UserAccount | null;
  usageState: DailyUsageState;
  onNavigateRoute: (route: ActiveRoute) => void;
  darkMode: boolean;
}

export const PricingAndPlansView: React.FC<PricingAndPlansViewProps> = ({
  currentUser,
  usageState,
  onNavigateRoute,
  darkMode,
}) => {
  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);

  const freeLimits: DailyUsageLimitsConfig = DEFAULT_DAILY_USAGE_LIMITS;
  const premiumLimits: DailyUsageLimitsConfig = PLANNED_PREMIUM_DAILY_USAGE_LIMITS;
  const currentPlan = isAccountPremium(currentUser) ? 'premium' : 'free';
  const activeLimits = currentPlan === 'premium' ? premiumLimits : freeLimits;
  const quota = evaluateDailyQuota(usageState, activeLimits);
  const resetsAtIso = quota.resetsAt || getNextUtcMidnightIso();

  const handleClickComingSoon = () => {
    setComingSoonNotice(
      `Premium (₹${PREMIUM_PRICE_INR_PER_MONTH}/month) is Coming Soon — Payments are not available yet. No payment gateway or merchant account is connected yet, so your account remains on the Free Plan (₹0/month).`
    );
  };

  const quotaMetrics = [
    {
      id: 'notes',
      label: 'AI Detailed Notes & Revision Sheets',
      used: usageState.notesUsed || 0,
      max: quota.notesMax,
      remaining: quota.notesRemaining,
      plannedPremium: premiumLimits.notesLimitPerDay,
      icon: BookOpen,
      route: 'ai-study' as ActiveRoute,
    },
    {
      id: 'chat',
      label: 'AI Study Tutor Messages',
      used: usageState.chatUsed || 0,
      max: quota.chatMax,
      remaining: quota.chatRemaining,
      plannedPremium: premiumLimits.chatLimitPerDay,
      icon: MessageSquare,
      route: 'chat' as ActiveRoute,
    },
    {
      id: 'quiz',
      label: 'Practice & AI Quiz Generations',
      used: usageState.quizUsed || 0,
      max: quota.quizMax,
      remaining: quota.quizRemaining,
      plannedPremium: premiumLimits.quizLimitPerDay,
      icon: HelpCircle,
      route: 'quizzes' as ActiveRoute,
    },
    {
      id: 'flashcards',
      label: 'AI & Custom Flashcard Decks',
      used: usageState.flashcardsUsed || 0,
      max: quota.flashcardsMax,
      remaining: quota.flashcardsRemaining,
      plannedPremium: premiumLimits.flashcardsLimitPerDay,
      icon: Layers,
      route: 'flashcards' as ActiveRoute,
    },
    {
      id: 'paper',
      label: 'Question Paper Creator',
      used: usageState.paperUsed || 0,
      max: quota.paperMax,
      remaining: quota.paperRemaining,
      plannedPremium: premiumLimits.paperLimitPerDay ?? 50,
      icon: FileText,
      route: 'papers' as ActiveRoute,
    },
    {
      id: 'evaluator',
      label: 'AI Answer Writing Evaluator',
      used: usageState.evaluatorUsed || 0,
      max: quota.evaluatorMax,
      remaining: quota.evaluatorRemaining,
      plannedPremium: premiumLimits.evaluatorLimitPerDay ?? 50,
      icon: FileCheck2,
      route: 'evaluator' as ActiveRoute,
    },
    {
      id: 'search',
      label: 'AI Fact-Check & Search Grounding',
      used: usageState.searchGroundingUsed || 0,
      max: quota.searchGroundingMax,
      remaining: quota.searchGroundingRemaining,
      plannedPremium: premiumLimits.searchGroundingLimitPerDay,
      icon: Search,
      route: 'chat' as ActiveRoute,
    },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <header
        className={`rounded-3xl border p-6 sm:p-8 ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200/90 text-slate-900 shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SmartStudy Hub Plans &amp; Daily AI Usage Quota</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Free Plan vs Premium (₹{PREMIUM_PRICE_INR_PER_MONTH}/month — Coming Soon)
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Every student account starts on the <strong>Free Plan (₹0/month)</strong> with generous daily study limits that reset automatically at <strong>00:00 UTC</strong> every day. Premium subscriptions at <strong>₹{PREMIUM_PRICE_INR_PER_MONTH}/month</strong> are currently in preparation and will launch once payment gateway integration is complete.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 min-w-[240px] ${
              darkMode
                ? 'bg-slate-950/70 border-slate-800'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Your Active Subscription
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {currentPlan === 'premium' ? 'Premium Plan' : 'Free Plan (₹0/mo)'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                Current Plan
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Status: <code className="font-semibold">{currentPlan === 'premium' ? 'active' : 'free'}</code>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Resets: {new Date(resetsAtIso).toUTCString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Coming Soon Informational Banner when user clicks the Premium button */}
      {comingSoonNotice && (
        <div
          role="status"
          className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
            darkMode
              ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <strong className="font-bold block mb-0.5">
                Premium (₹{PREMIUM_PRICE_INR_PER_MONTH}/month) — Coming Soon
              </strong>
              {comingSoonNotice}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setComingSoonNotice(null)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-500/40 hover:bg-amber-500/10 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Plan Comparison Cards: Free Plan vs Premium Plan */}
      <section
        aria-label="Subscription Plans Comparison"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
      >
        {/* Card 1: Free Plan — ₹0/month */}
        <div
          className={`rounded-3xl border-2 p-6 sm:p-8 flex flex-col justify-between transition-all ${
            darkMode
              ? 'bg-slate-900 border-emerald-500/50 text-slate-100'
              : 'bg-white border-emerald-500/70 text-slate-900 shadow-sm'
          }`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {currentPlan === 'free' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Current Plan · Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-400/30">
                  <span>Standard Free Tier</span>
                </span>
              )}
              <span className="text-xs font-semibold text-slate-500">
                Default for all registered students
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">
                Free Student Plan
              </h2>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold font-mono-tabular">
                  ₹0
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / month
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2">
                Full access to curriculum chapters, practice quizzes, flashcards, study planner, and daily AI study quotas.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Included in Free Plan (Server-Enforced Daily Limits)
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{freeLimits.notesLimitPerDay} AI Note / Revision Packs per day</strong> — Custom topic notes, formulas, definitions, and PDF downloads ({quota.notesRemaining} remaining today)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{freeLimits.chatLimitPerDay} AI Study Tutor messages per day</strong> — Step-by-step problem solving &amp; concept explanations ({quota.chatRemaining} remaining today)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{freeLimits.quizLimitPerDay} AI Custom Quiz generations per day</strong> — Instant-scoring MCQs with detailed explanations ({quota.quizRemaining} remaining today)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{freeLimits.flashcardsLimitPerDay} AI Flashcard decks per day</strong> — Active-recall cards saved to your personal deck ({quota.flashcardsRemaining} remaining today)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{freeLimits.searchGroundingLimitPerDay} AI Fact-Check &amp; Search queries per day</strong> ({quota.searchGroundingRemaining} remaining today)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Unlimited browsing of built-in NCERT/CBSE Notes, Flashcards &amp; Study Planner</strong> (Classes 6–12)
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled
              aria-label="Current Plan: Free Student Plan"
              className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-2 cursor-default"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Current Plan (Active — ₹0/month)</span>
            </button>
          </div>
        </div>

        {/* Card 2: Premium Plan — ₹99/month (Coming Soon) */}
        <div
          className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden transition-all ${
            darkMode
              ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border-indigo-500/40 text-slate-100'
              : 'bg-gradient-to-br from-indigo-50/50 via-white to-teal-50/30 border-indigo-200 text-slate-900 shadow-sm'
          }`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {currentPlan === 'premium' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Current Plan · Premium Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Coming Soon — Payments Not Available Yet</span>
                </span>
              )}
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {currentPlan === 'premium' ? 'Unlocked Tier' : 'Planned Upgrade Tier'}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">
                SmartStudy Hub Premium
              </h2>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold font-mono-tabular text-indigo-600 dark:text-indigo-400">
                  ₹{PREMIUM_PRICE_INR_PER_MONTH}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / month
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2">
                Designed for intensive board exam, JEE, NEET, and Olympiad preparation with 10× higher daily AI generation quotas.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">
                Planned Premium Benefits (₹{PREMIUM_PRICE_INR_PER_MONTH}/month)
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{premiumLimits.notesLimitPerDay} AI Note &amp; Revision Sheet generations per day</strong> (10× Free tier limit)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{premiumLimits.chatLimitPerDay} AI Study Tutor messages per day</strong> for deep multi-step problem solving
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{premiumLimits.quizLimitPerDay} AI Custom Quiz generations per day</strong> for intensive exam practice
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{premiumLimits.flashcardsLimitPerDay} AI Flashcard decks per day</strong> &amp;{' '}
                    <strong>{premiumLimits.searchGroundingLimitPerDay} AI Fact-Check searches per day</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Unlimited PDF Exports</strong> of custom AI study packs and chapter revision sheets
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            {currentPlan === 'premium' ? (
              <button
                type="button"
                disabled
                className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-2 cursor-default"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Premium Plan Active (10× Daily AI Quotas Unlocked)</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleClickComingSoon}
                  className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    darkMode
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-300'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Coming Soon — ₹{PREMIUM_PRICE_INR_PER_MONTH}/month (Payments Unavailable)</span>
                </button>
                <p className="text-[11px] text-center text-slate-500">
                  Payment gateway integration is not enabled yet. Clicking above will never charge you or auto-activate Premium.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Live Daily Usage & Remaining Quota Breakdown */}
      <section
        aria-label="Your Today's Live Usage and Remaining Quota"
        className={`rounded-3xl border p-6 sm:p-8 ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200/90 text-slate-900 shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              Your Live Daily Quota Usage ({usageState.dateKey} UTC)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tracked on the backend server per authenticated UID. Refreshing the page or signing out does not reset daily usage.
            </p>
          </div>
          <div className="text-xs font-mono-tabular px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            Next Reset: {new Date(resetsAtIso).toUTCString()}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quotaMetrics.map((m) => {
            const Icon = m.icon;
            const pct = m.max > 0 ? Math.min(100, Math.round((m.used / m.max) * 100)) : 0;
            const isExhausted = m.remaining <= 0;
            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  isExhausted
                    ? darkMode
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : 'bg-rose-50/50 border-rose-200'
                    : darkMode
                    ? 'bg-slate-800/60 border-slate-700'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span className="text-xs font-bold">{m.label}</span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isExhausted
                          ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {m.remaining} left
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between text-xs mb-1.5">
                    <span className="font-mono-tabular font-semibold">
                      Used today: {m.used} / {m.max}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Premium: {m.plannedPremium}/day
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isExhausted
                          ? 'bg-rose-600'
                          : pct >= 80
                          ? 'bg-amber-500'
                          : 'bg-indigo-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px]">
                  <span className="text-slate-500">
                    {isExhausted
                      ? 'Daily Free limit reached'
                      : 'Available on Free Plan'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute(m.route)}
                    className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Tool</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <span>
            <strong>Server-Verified Entitlements:</strong> Subscription status and daily usage counters are verified on the backend using your authenticated Firebase UID (<code>{currentUser?.id || 'Local Student Session'}</code>). Reopening saved notes, reviewing existing flashcards, or downloading PDFs of already-saved study material consumes <strong>0 daily credits</strong>.
          </span>
        </div>
      </section>
    </div>
  );
};
