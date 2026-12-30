import React from 'react';
import {
  ArrowRight,
  Award,
  Flame,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { BADGES, COURSES, getCourseById } from '../../data/learnovaCatalog';
import { Course, LearnovaView } from '../../learnovaTypes';
import { useLearnova } from '../../lib/learnovaContext';
import { CourseCard } from '../../components/learnova/CourseCard';

interface Props {
  onOpenCourse: (course: Course) => void;
  onNavigate: (view: LearnovaView) => void;
}

export const DashboardView: React.FC<Props> = ({ onOpenCourse, onNavigate }) => {
  const { user, profile, progress, signInWithGoogle } = useLearnova();

  const enrolledCourses = profile.enrolledCourseIds
    .map((id) => getCourseById(id))
    .filter((c): c is Course => Boolean(c));

  const recommended = COURSES.filter(
    (c) => !profile.enrolledCourseIds.includes(c.id)
  ).slice(0, 3);

  const recentLessons = enrolledCourses
    .map((course) => {
      const p = progress[course.id];
      const allLessons = course.chapters.flatMap((ch) => ch.lessons);
      const lesson = allLessons.find((l) => l.id === p?.lastLessonId) || allLessons[0];
      return { course, lesson, percent: p?.percentComplete ?? 0 };
    })
    .slice(0, 3);

  const goalPct = Math.min(100, Math.round((profile.todayMinutes / Math.max(1, profile.dailyGoalMinutes)) * 100));
  const level = Math.floor(profile.xp / 200) + 1;
  const levelProgress = Math.round(((profile.xp % 200) / 200) * 100);
  const earnedBadges = BADGES.filter((b) => profile.badgeIds.includes(b.id));

  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - goalPct / 100);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-8 space-y-10">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#091533] via-[#122658] to-[#3B1E78] p-7 md:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-1.5">
            Personal Learning Dashboard
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome back, {profile.displayName}
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Level {level} · {profile.xp} XP earned · {profile.completedLessonsCount} lessons completed
          </p>
          <div className="mt-4 max-w-xs">
            <div className="flex justify-between text-[11px] text-blue-200 mb-1 tabular-nums">
              <span>Level {level} Progress</span>
              <span>{profile.xp % 200} / 200 XP</span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="h-10 px-4 rounded-xl bg-white text-[#0B1630] text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              Sign in to Sync Progress
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('ai-tutor')}
            className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI Tutor
          </button>
        </div>
      </div>

      {/* KPI Strip + Daily Goal Ring */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-4">
          <svg viewBox="0 0 96 96" className="w-20 h-20 shrink-0 -rotate-90">
            <circle cx="48" cy="48" r={radius} strokeWidth="8" fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
            <circle
              cx="48"
              cy="48"
              r={radius}
              strokeWidth="8"
              fill="none"
              stroke="url(#goalGrad)"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
            />
            <defs>
              <linearGradient id="goalGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
          </svg>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Daily Goal</p>
            <p className="font-mono tabular-nums text-xl font-bold text-[#0B1630] dark:text-white">
              {profile.todayMinutes}/{profile.dailyGoalMinutes}m
            </p>
            <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">{goalPct}% reached</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Study Streak</span>
            <Flame className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-[#0B1630] dark:text-white mt-3">
            {profile.streakDays} <span className="text-sm font-sans font-medium text-slate-400">days</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Experience</span>
            <Trophy className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-[#0B1630] dark:text-white mt-3">
            {profile.xp} <span className="text-sm font-sans font-medium text-slate-400">XP</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Badges Earned</span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-[#0B1630] dark:text-white mt-3">
            {earnedBadges.length} <span className="text-sm font-sans font-medium text-slate-400">/ {BADGES.length}</span>
          </p>
        </div>
      </div>

      {/* Recently Accessed Lessons & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#0B1630] dark:text-white">
              Continue Learning
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Browse all
            </button>
          </div>
          {recentLessons.length === 0 ? (
            <p className="text-sm text-slate-500">Enroll in a course to track your recent lessons.</p>
          ) : (
            <div className="space-y-3">
              {recentLessons.map(({ course, lesson, percent }) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onOpenCourse(course)}
                  className="w-full p-4 rounded-xl bg-slate-50 dark:bg-[#142240] hover:border-blue-500 border border-transparent flex items-center justify-between gap-4 text-left transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
                      {course.title}
                    </p>
                    <p className="font-display text-sm font-bold text-[#0B1630] dark:text-white truncate mt-0.5">
                      {lesson.title}
                    </p>
                    <div className="mt-2 h-1.5 w-full max-w-xs rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs font-semibold text-[#0B1630] dark:text-white">
                    <span className="font-mono tabular-nums">{percent}%</span>
                    <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#0B1630] dark:text-white">
              Achievement Badges
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
            >
              See all
            </button>
          </div>
          <div className="space-y-3">
            {BADGES.slice(0, 4).map((b) => {
              const unlocked = profile.badgeIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3 rounded-xl flex items-center gap-3 ${
                    unlocked
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-800/50'
                      : 'bg-slate-50 dark:bg-[#142240]/50 opacity-60'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      unlocked
                        ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                    }`}
                  >
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B1630] dark:text-white truncate">{b.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {unlocked ? 'Unlocked' : b.criteriaLabel}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Enrolled & Recommended Courses */}
      <section>
        <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white mb-5">
          Enrolled Courses ({enrolledCourses.length})
        </h2>
        {enrolledCourses.length === 0 ? (
          <p className="text-sm text-slate-500">You have not enrolled in any courses yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledCourses.map((c) => (
              <CourseCard key={c.id} course={c} onOpen={onOpenCourse} />
            ))}
          </div>
        )}
      </section>

      {recommended.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white mb-5">
            Recommended Next
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((c) => (
              <CourseCard key={c.id} course={c} onOpen={onOpenCourse} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
