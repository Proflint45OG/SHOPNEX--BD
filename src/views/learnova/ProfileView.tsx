import React, { useEffect, useState } from 'react';
import { LogOut, User as UserIcon } from 'lucide-react';
import { getCourseById } from '../../data/learnovaCatalog';
import { Course, GradeLevel } from '../../learnovaTypes';
import { useLearnova } from '../../lib/learnovaContext';
import { CourseCard } from '../../components/learnova/CourseCard';

interface Props {
  onOpenCourse: (course: Course) => void;
}

const GRADES: GradeLevel[] = ['Middle School', 'High School', 'University', 'Self-Learner'];

export const ProfileView: React.FC<Props> = ({ onOpenCourse }) => {
  const { user, profile, quizHistory, signInWithGoogle, logOut, updateSettings } = useLearnova();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(profile.gradeLevel);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile.dailyGoalMinutes);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setGradeLevel(profile.gradeLevel);
    setDailyGoalMinutes(profile.dailyGoalMinutes);
  }, [profile]);

  const savedCourses = profile.savedCourseIds
    .map((id) => getCourseById(id))
    .filter((c): c is Course => Boolean(c));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({ displayName, gradeLevel, dailyGoalMinutes });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-8 space-y-10">
      {/* Header / Auth */}
      <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center">
              <UserIcon className="w-6 h-6" />
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0B1630] dark:text-white">
              {profile.displayName}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user ? user.email : 'Guest Mode · Sign in to sync progress across devices'}
            </p>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={logOut}
            className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold hover:opacity-90"
          >
            Sign in with Google
          </button>
        )}
      </div>

      {/* Settings & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 space-y-5"
        >
          <h2 className="font-display text-lg font-bold text-[#0B1630] dark:text-white">
            Profile Settings
          </h2>
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">Display Name</label>
            <input
              type="text"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#142240] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">Academic Level</label>
            <select
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#142240] border border-slate-200 dark:border-slate-700 text-sm"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
              <span>Daily Learning Goal</span>
              <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {dailyGoalMinutes} min/day
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full h-10 rounded-xl bg-[#0B1630] dark:bg-blue-600 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1630] dark:text-white">
            Recent Learning History
          </h2>
          {quizHistory.length === 0 ? (
            <p className="text-sm text-slate-500">
              Complete a course quiz to see your graded history appear here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {quizHistory.slice(0, 6).map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#142240] flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1630] dark:text-white truncate">{q.quizTitle}</p>
                    <p className="text-xs text-slate-500">{q.category} · {new Date(q.createdAtMs).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <p className="font-bold text-blue-600 dark:text-blue-400">{q.percent}%</p>
                    <p className="text-[11px] text-violet-600 dark:text-violet-400">+{q.xpEarned} XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved Courses */}
      <section className="space-y-5">
        <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
          Saved Courses ({savedCourses.length})
        </h2>
        {savedCourses.length === 0 ? (
          <p className="text-sm text-slate-500">Bookmark any course card to keep it handy here.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedCourses.map((c) => (
              <CourseCard key={c.id} course={c} onOpen={onOpenCourse} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
