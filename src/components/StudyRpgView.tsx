import React from 'react';
import {
  ActiveRoute,
  RpgBadgeItem,
  UserRpgProfile,
} from '../types/study';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck,
  Flame,
  HelpCircle,
  Layers,
  PenTool,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface StudyRpgViewProps {
  rpgProfile: UserRpgProfile;
  isLoading?: boolean;
  onNavigateRoute: (route: ActiveRoute) => void;
  darkMode: boolean;
}

export const StudyRpgView: React.FC<StudyRpgViewProps> = ({
  rpgProfile,
  isLoading = false,
  onNavigateRoute,
  darkMode,
}) => {
  const progressPercent =
    rpgProfile.nextLevelXpRequired > 0
      ? Math.min(
          100,
          Math.round(
            (rpgProfile.currentLevelXp / rpgProfile.nextLevelXpRequired) * 100
          )
        )
      : 0;

  const unlockedBadgesCount = rpgProfile.badges.filter((b) => b.unlocked).length;
  const completedMissionsCount = rpgProfile.dailyMissions.filter(
    (m) => m.completed
  ).length;

  const renderBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen':
        return <BookOpen className="w-5 h-5" />;
      case 'Layers':
        return <Layers className="w-5 h-5" />;
      case 'HelpCircle':
        return <HelpCircle className="w-5 h-5" />;
      case 'Target':
        return <Target className="w-5 h-5" />;
      case 'FileCheck':
        return <FileCheck className="w-5 h-5" />;
      case 'PenTool':
        return <PenTool className="w-5 h-5" />;
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      default:
        return <Award className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Level & Rank Card */}
      <section
        className={`rounded-3xl border p-6 sm:p-8 relative overflow-hidden ${
          darkMode
            ? 'bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border-slate-800'
            : 'bg-gradient-to-br from-indigo-50 via-white to-teal-50/60 border-slate-200'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
              <Trophy className="w-3.5 h-3.5" />
              <span>Study RPG Progression · Server-Verified XP</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Level {rpgProfile.level} — {rpgProfile.rankTitle}
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-teal-600 text-white">
                {rpgProfile.totalXp} Total XP
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Earn XP automatically by completing real learning milestones: reading NCERT chapters, finishing quizzes, attempting custom question papers, evaluating written answers, and completing scheduled study tasks.
            </p>

            {/* Level XP Progress Bar */}
            <div className="pt-2 max-w-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-200">
                  Progress to Level {rpgProfile.level + 1}
                </span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  {rpgProfile.currentLevelXp} / {rpgProfile.nextLevelXpRequired} XP ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {rpgProfile.nextLevelXpRequired - rpgProfile.currentLevelXp} XP needed for next level-up
              </div>
            </div>
          </div>

          {/* Streak & Summary Stats */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div
              className={`rounded-2xl border p-4 text-center ${
                darkMode
                  ? 'bg-slate-900/90 border-slate-800'
                  : 'bg-white border-slate-200 shadow-2xs'
              }`}
            >
              <Flame className="w-6 h-6 mx-auto text-amber-500 mb-1" />
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {rpgProfile.currentStreakDays}d
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Active Streak
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Best: {rpgProfile.longestStreakDays}d
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 text-center ${
                darkMode
                  ? 'bg-slate-900/90 border-slate-800'
                  : 'bg-white border-slate-200 shadow-2xs'
              }`}
            >
              <Target className="w-6 h-6 mx-auto text-teal-600 dark:text-teal-400 mb-1" />
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {completedMissionsCount}/{rpgProfile.dailyMissions.length}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Daily Missions
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                UTC Day {rpgProfile.dailyMissionsDateKey}
              </div>
            </div>

            <div
              className={`col-span-2 sm:col-span-1 rounded-2xl border p-4 text-center ${
                darkMode
                  ? 'bg-slate-900/90 border-slate-800'
                  : 'bg-white border-slate-200 shadow-2xs'
              }`}
            >
              <Award className="w-6 h-6 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {unlockedBadgesCount}/{rpgProfile.badges.length}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Badges Earned
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Verified Milestones
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Missions &XP Earning Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="Daily Study Missions"
          className={`lg:col-span-7 rounded-2xl border p-5 sm:p-6 space-y-4 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Today&apos;s Study Missions ({rpgProfile.dailyMissionsDateKey})</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Mission progress updates automatically when you complete real study sessions.
              </p>
            </div>
            {isLoading && (
              <span className="text-xs text-indigo-500 animate-pulse">
                Syncing...
              </span>
            )}
          </div>

          <div className="space-y-3">
            {rpgProfile.dailyMissions.map((mission) => {
              const pct =
                mission.targetCount > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (mission.currentCount / mission.targetCount) * 100
                      )
                    )
                  : 0;
              return (
                <div
                  key={mission.id}
                  className={`rounded-xl border p-4 transition-all ${
                    mission.completed
                      ? darkMode
                        ? 'bg-emerald-950/30 border-emerald-800/60'
                        : 'bg-emerald-50/70 border-emerald-200'
                      : darkMode
                      ? 'bg-slate-800/50 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        {mission.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-bold">
                          {mission.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {mission.description}
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                        mission.completed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600/15 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {mission.completed
                        ? `Completed (+${mission.xpReward} XP)`
                        : `+${mission.xpReward} XP Bonus`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex-1">
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            mission.completed
                              ? 'bg-emerald-500'
                              : 'bg-indigo-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 font-mono">
                        Progress: {mission.currentCount} / {mission.targetCount}
                      </div>
                    </div>

                    {!mission.completed && (
                      <button
                        type="button"
                        onClick={() => onNavigateRoute(mission.actionRoute)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                      >
                        <span>Start Activity</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* How XP Works & Cumulative Stats */}
        <section
          aria-label="XP Rules and Cumulative Study Statistics"
          className={`lg:col-span-5 rounded-2xl border p-5 sm:p-6 space-y-4 flex flex-col justify-between ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <span>Verified Learning XP Schedule</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Each unique learning milestone awards XP once. Repeated clicks on the same item never grant duplicate XP.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'Complete Chapter Notes', xp: '+50 XP', route: 'notes' as ActiveRoute },
                { label: 'Read Topic Section', xp: '+15 XP', route: 'notes' as ActiveRoute },
                { label: 'Finish Practice Quiz', xp: '+35–50 XP', route: 'quizzes' as ActiveRoute },
                { label: 'Submit Question Paper', xp: '+60–85 XP', route: 'papers' as ActiveRoute },
                { label: 'Evaluate Written Answer', xp: '+30 XP', route: 'evaluator' as ActiveRoute },
                { label: 'Complete Planner Task', xp: '+25 XP', route: 'planner' as ActiveRoute },
              ].map((rule) => (
                <button
                  key={rule.label}
                  type="button"
                  onClick={() => onNavigateRoute(rule.route)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    darkMode
                      ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800'
                      : 'bg-slate-50 border-slate-200 hover:bg-indigo-50/50'
                  }`}
                >
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {rule.label}
                  </span>
                  <span className="font-mono font-bold text-teal-700 dark:text-teal-400 shrink-0">
                    {rule.xp}
                  </span>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Lifetime Study Milestones
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <div className="font-extrabold text-base">
                    {rpgProfile.stats.chaptersCompleted}
                  </div>
                  <div className="text-[11px] text-slate-500">Chapters</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <div className="font-extrabold text-base">
                    {rpgProfile.stats.quizzesCompleted}
                  </div>
                  <div className="text-[11px] text-slate-500">Quizzes</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <div className="font-extrabold text-base">
                    {rpgProfile.stats.questionPapersCompleted}
                  </div>
                  <div className="text-[11px] text-slate-500">Papers</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>
              Your RPG progress is linked to your authenticated student UID and verified on the backend.
            </span>
          </div>
        </section>
      </div>

      {/* Achievements & Badges Grid */}
      <section
        aria-label="Earned Badges and Achievements"
        className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Scholar Achievements &amp; Badges ({unlockedBadgesCount}/{rpgProfile.badges.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Unlock permanent badges as you master chapters, quizzes, and exam practice papers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {rpgProfile.badges.map((badge: RpgBadgeItem) => {
            const pct =
              badge.progressTarget > 0
                ? Math.min(
                    100,
                    Math.round(
                      (badge.progressCurrent / badge.progressTarget) * 100
                    )
                  )
                : 0;
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  badge.unlocked
                    ? darkMode
                      ? 'bg-gradient-to-br from-amber-950/35 to-slate-900 border-amber-600/50'
                      : 'bg-gradient-to-br from-amber-50/90 to-white border-amber-300 shadow-2xs'
                    : darkMode
                    ? 'bg-slate-800/40 border-slate-800 opacity-75'
                    : 'bg-slate-50/80 border-slate-200 opacity-80'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        badge.unlocked
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}
                    >
                      {renderBadgeIcon(badge.iconName)}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        badge.unlocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {badge.unlocked ? 'Unlocked' : badge.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold">{badge.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        badge.unlocked ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span>
                      {badge.progressCurrent}/{badge.progressTarget}
                    </span>
                    {badge.unlocked && badge.unlockedAt && (
                      <span>{badge.unlockedAt.slice(0, 10)}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent XP Activity Log */}
      <section
        aria-label="Recent XP Activity History"
        className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        <h2 className="text-base font-bold flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Recent XP Activity Log</span>
        </h2>

        {rpgProfile.xpHistory.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No XP activities recorded yet. Complete a chapter topic, quiz, or question paper to earn your first XP!
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {rpgProfile.xpHistory.slice(0, 12).map((entry) => (
              <div
                key={entry.id}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {entry.description}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg font-mono font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300 shrink-0">
                  +{entry.xpAwarded} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
