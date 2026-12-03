import React from 'react';
import { Sparkles, Crown, Zap, ArrowRight, AlertCircle } from 'lucide-react';

interface QuotaIndicatorProps {
  featureName: string;
  used: number;
  max: number;
  isPremium?: boolean;
  onOpenPricing?: () => void;
  onWatchAdReward?: () => void;
  rewardedAdWatchCountToday?: number;
  darkMode?: boolean;
  compact?: boolean;
}

export const QuotaIndicator: React.FC<QuotaIndicatorProps> = ({
  featureName,
  used,
  max,
  isPremium = false,
  onOpenPricing,
  darkMode = false,
  compact = false,
}) => {
  const safeUsed = Math.max(0, Math.floor(Number(used) || 0));
  const safeMax = Math.max(1, Math.floor(Number(max) || 1));
  const remaining = Math.max(0, safeMax - safeUsed);
  const percentUsed = Math.min(100, Math.round((safeUsed / safeMax) * 100));
  const isLimitReached = remaining <= 0;
  const isNearLimit = remaining === 1 && !isLimitReached;

  // Compact indicator (for header pills or tight card footers)
  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border ${
          isLimitReached
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            : darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-300'
            : 'bg-slate-50 border-slate-200 text-slate-700'
        }`}
      >
        {isPremium ? (
          <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        ) : (
          <Zap
            className={`w-3.5 h-3.5 shrink-0 ${
              isLimitReached
                ? 'text-rose-600 dark:text-rose-400'
                : isNearLimit
                ? 'text-amber-500'
                : 'text-indigo-600 dark:text-indigo-400'
            }`}
          />
        )}
        <span>
          <strong>{safeUsed} of {safeMax} used today</strong> — {remaining} remaining
        </span>
        {onOpenPricing && !isPremium && (
          <button
            type="button"
            onClick={onOpenPricing}
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline ml-1 cursor-pointer"
          >
            Upgrade →
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-4 shadow-xs transition-all ${
        isLimitReached
          ? darkMode
            ? 'bg-rose-950/20 border-rose-800/60 text-slate-200'
            : 'bg-rose-50/70 border-rose-200 text-slate-800'
          : darkMode
          ? 'bg-slate-900/90 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200/90 text-slate-800'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              isLimitReached
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                : isPremium
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                : isNearLimit
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
            }`}
          >
            {isPremium ? (
              <Crown className="w-4 h-4" />
            ) : isLimitReached ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {featureName} Quota
              </span>
              {isPremium ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  <Crown className="w-2.5 h-2.5" />
                  Premium Tier
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  Free Tier
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Daily allowance • Resets at 00:00 UTC
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3">
          <div className="text-left sm:text-right">
            <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              {safeUsed} of {safeMax} used today — {remaining} remaining
            </div>
          </div>

          {onOpenPricing && !isPremium && (
            <button
              type="button"
              onClick={onOpenPricing}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Upgrade (₹99)</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Limit-reached warning alert banner */}
      {isLimitReached && (
        <div className="mb-2.5 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>
            Daily {isPremium ? 'Premium' : 'Free'} limit reached (0 remaining). Resets at 00:00 UTC.
          </span>
        </div>
      )}

      {/* Accurate Usage Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isLimitReached
              ? 'bg-rose-500'
              : isNearLimit
              ? 'bg-gradient-to-r from-amber-500 to-rose-500'
              : isPremium
              ? 'bg-gradient-to-r from-amber-500 to-teal-500'
              : 'bg-gradient-to-r from-indigo-600 to-teal-500'
          }`}
          style={{ width: `${percentUsed}%` }}
        />
      </div>
    </div>
  );
};
