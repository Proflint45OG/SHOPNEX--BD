import React, { useState } from 'react';
import {
  Award,
  Brain,
  CheckCircle2,
  Crown,
  Flame,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { BADGES, DAILY_CHALLENGE } from '../../data/learnovaCatalog';
import { useLearnova } from '../../lib/learnovaContext';

const BADGE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Sparkles,
  Brain,
  Target,
  Flame,
  Award,
  Crown,
};

export const AchievementsView: React.FC = () => {
  const {
    profile,
    leaderboard,
    leaderboardLoading,
    completeDailyChallenge,
    refreshLeaderboard,
  } = useLearnova();

  const challengeDone = profile.completedChallengeIds.includes(DAILY_CHALLENGE.id);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const level = Math.floor(profile.xp / 200) + 1;
  const levelPct = Math.round(((profile.xp % 200) / 200) * 100);

  const handleAnswerChallenge = async (idx: number) => {
    if (challengeDone) return;
    setChosenOpt(idx);
    if (idx === DAILY_CHALLENGE.question.correctIndex) {
      setFeedback(`Correct! ${DAILY_CHALLENGE.question.explanation}`);
      await completeDailyChallenge(DAILY_CHALLENGE.id, DAILY_CHALLENGE.xpBonus);
    } else {
      setFeedback(`Not quite. ${DAILY_CHALLENGE.question.explanation}`);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-8 space-y-12">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
          Achievements & Leaderboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Build streaks, complete daily challenges, and climb the global scholar rankings.
        </p>
      </div>

      {/* XP & Daily Challenge Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-br from-[#091533] via-[#122658] to-[#4C1D95] text-white space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                Current Rank
              </p>
              <h2 className="font-display text-3xl font-extrabold mt-1">Level {level}</h2>
            </div>
            <Trophy className="w-10 h-10 text-blue-300" />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-white/10">
              <p className="text-xs text-blue-200">Total XP</p>
              <p className="font-mono tabular-nums text-2xl font-bold mt-0.5">{profile.xp}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/10">
              <p className="text-xs text-blue-200">Study Streak</p>
              <p className="font-mono tabular-nums text-2xl font-bold mt-0.5">{profile.streakDays}d</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-blue-200 mb-1.5 tabular-nums">
              <span>Next level in {200 - (profile.xp % 200)} XP</span>
              <span>{levelPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Daily Challenge */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Daily Challenge · +{DAILY_CHALLENGE.xpBonus} XP
              </p>
              <h2 className="font-display text-lg font-bold text-[#0B1630] dark:text-white mt-0.5">
                {DAILY_CHALLENGE.title}
              </h2>
            </div>
            {challengeDone && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Completed
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {DAILY_CHALLENGE.question.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DAILY_CHALLENGE.question.options.map((opt, idx) => {
              const isCorrect = idx === DAILY_CHALLENGE.question.correctIndex;
              const selected = chosenOpt === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={challengeDone}
                  onClick={() => handleAnswerChallenge(idx)}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                    (challengeDone && isCorrect) || (selected && isCorrect)
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : selected && !isCorrect
                      ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-blue-500'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {feedback && (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#142240] p-3 rounded-lg">
              {feedback}
            </p>
          )}
        </div>
      </div>

      {/* Badges Grid */}
      <section className="space-y-5">
        <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
          Milestone Badges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BADGES.map((b) => {
            const Icon = BADGE_ICONS[b.iconName] || Award;
            const unlocked = profile.badgeIds.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-5 rounded-2xl border flex items-start gap-4 ${
                  unlocked
                    ? 'bg-white dark:bg-[#0F1A33] border-blue-200 dark:border-blue-800/60'
                    : 'bg-slate-50/70 dark:bg-[#0C1428] border-slate-200/70 dark:border-slate-800/60 opacity-65'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked
                      ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0B1630] dark:text-white">
                    {b.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{b.description}</p>
                  <p className="text-[11px] font-semibold mt-2 text-blue-600 dark:text-blue-400">
                    {unlocked ? 'Earned' : `Goal: ${b.criteriaLabel}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Firestore Leaderboard */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
            Learner Leaderboard
          </h2>
          <button
            type="button"
            onClick={refreshLeaderboard}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1A33]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-[#0B1630] text-xs font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3 w-16">Rank</th>
                <th className="px-5 py-3">Learner</th>
                <th className="px-5 py-3 text-right">Lessons</th>
                <th className="px-5 py-3 text-right">Streak</th>
                <th className="px-5 py-3 text-right">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leaderboardLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                    Loading live rankings...
                  </td>
                </tr>
              ) : leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                    Sign in with Google and complete a lesson to claim the top spot!
                  </td>
                </tr>
              ) : (
                leaderboard.map((entry, idx) => (
                  <tr key={entry.userId}>
                    <td className="px-5 py-3 font-mono font-bold text-slate-500">#{idx + 1}</td>
                    <td className="px-5 py-3 font-semibold text-[#0B1630] dark:text-white">
                      {entry.displayName}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {entry.completedLessonsCount}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {entry.streakDays}d
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400">
                      {entry.xp}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
