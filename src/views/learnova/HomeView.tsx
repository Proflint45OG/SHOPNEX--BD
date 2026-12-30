import React, { useState } from 'react';
import {
  ArrowRight,
  Atom,
  ChevronDown,
  Code2,
  Cpu,
  Feather,
  Flame,
  Globe2,
  Landmark,
  Sigma,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  COURSES,
  LEARNOVA_HERO_IMAGE,
  SUBJECTS,
} from '../../data/learnovaCatalog';
import { Course, LearnovaView, SubjectId } from '../../learnovaTypes';
import { CourseCard } from '../../components/learnova/CourseCard';
import { useLearnova } from '../../lib/learnovaContext';

interface Props {
  onNavigate: (view: LearnovaView) => void;
  onSelectSubject: (subject: SubjectId) => void;
  onOpenCourse: (course: Course) => void;
}

const SUBJECT_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Sigma,
  Atom,
  Feather,
  Cpu,
  Landmark,
  Globe2,
  Code2,
};

const FAQS = [
  {
    q: 'Is Learnova really powered by a live AI tutor?',
    a: 'Yes. The AI Learning Assistant connects directly to a server-side Gemini model to explain topics simply, solve math step by step, summarize lessons, and generate practice quizzes adapted to your level.',
  },
  {
    q: 'Do my progress, XP, and quiz results persist across devices?',
    a: 'When you sign in with Google, your enrolled courses, completed lessons, quiz attempts, streaks, and badges save automatically to Cloud Firestore and appear on the leaderboard.',
  },
  {
    q: 'What subjects are included in Learnova?',
    a: 'Learnova covers Mathematics, Science, English, Computer Science, History, General Knowledge, and Programming—with structured chapters, interactive simulations, and graded assessments.',
  },
  {
    q: 'Can I switch between light and dark mode?',
    a: 'Yes. Use the sun/moon icon in the top navigation bar at any time for comfortable day or late-night study sessions.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'The interactive parabola explorer finally made derivatives click in ten minutes after weeks of confusion in class.',
    name: 'Maya Patel',
    role: 'AP Calculus Student',
    org: 'Austin, TX',
  },
  {
    quote: 'Asking the AI tutor to walk through Big-O proofs at a Beginner level before switching to Advanced saved my technical interviews.',
    name: 'Daniel Brooks',
    role: 'Computer Science Undergraduate',
    org: 'University of Toronto',
  },
  {
    quote: 'Seeing my streak and daily study ring fill up keeps me consistent every evening—even when I only have twenty minutes.',
    name: 'Aisha Rahman',
    role: 'Self-Learner & Developer',
    org: 'Dhaka, BD',
  },
];

export const HomeView: React.FC<Props> = ({
  onNavigate,
  onSelectSubject,
  onOpenCourse,
}) => {
  const { profile } = useLearnova();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroErr, setHeroErr] = useState(false);

  const featuredCourses = COURSES.filter((c) => c.featured).slice(0, 4);
  const goalPct = Math.min(100, Math.round((profile.todayMinutes / Math.max(1, profile.dailyGoalMinutes)) * 100));
  const level = Math.floor(profile.xp / 200) + 1;

  return (
    <div className="space-y-20 md:space-y-24">
      {/* 1. Hero Section */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-6 pt-6 md:pt-10">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#071127] via-[#0E1E45] to-[#1D1548] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-2xl shadow-blue-950/20">
          <div className="lg:col-span-6 p-8 md:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-3">
              Learnova · The Future of Learning
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              Unlock Your Potential. Learn Without Limits.
            </h1>
            <p className="text-sm md:text-base text-slate-300 mt-5 leading-relaxed max-w-lg">
              Master core academic subjects through interactive concept labs, graded quizzes, XP progression, and a real AI tutor that adapts every explanation to your level.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="h-12 px-6 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Courses
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-6">
              7 Core Subjects · Interactive Simulations · Real Gemini AI Assistant
            </p>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[460px]">
            {!heroErr ? (
              <img
                src={LEARNOVA_HERO_IMAGE}
                alt="Translucent geometric glass prisms and orbital rings on deep navy backdrop"
                referrerPolicy="no-referrer"
                onError={() => setHeroErr(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-900 to-violet-950" />
            )}
            <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0E1E45] to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* 2. Featured Courses */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
              Featured Courses
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Structured chapters paired with live visual explorations and checkpoints
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            View all {COURSES.length} courses
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCourses.map((course) => (
            <CourseCard key={course.id} course={course} onOpen={onOpenCourse} />
          ))}
        </div>
      </section>

      {/* 3. Popular Learning Categories (7 Requested Subjects) */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-6">
        <div className="mb-7">
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
            Popular Learning Categories
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Seven foundational disciplines designed for deep conceptual fluency
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUBJECTS.map((sub) => {
            const Icon = SUBJECT_ICONS[sub.iconName] || Sigma;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubject(sub.id)}
                className="group p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 text-left hover:border-blue-500/60 hover:-translate-y-0.5 transition-all"
              >
                <div className={`w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#172647] flex items-center justify-center mb-3.5 ${sub.accentClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-display text-base font-bold text-[#0B1630] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {sub.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub.tagline}</p>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('ai-tutor')}
            className="group p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white text-left hover:-translate-y-0.5 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-3.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="font-display text-base font-bold">Ask AI Tutor</p>
            <p className="text-xs text-blue-100 mt-1">Step-by-step help on any topic</p>
          </button>
        </div>
      </section>

      {/* 4. Student Progress Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-6">
        <div className="rounded-3xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Built-in Momentum
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
              Track every concept you master
            </h2>
            <p className="text-sm md:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
              Earn XP from completed lessons and quizzes, protect your daily study streak, unlock scholarly badges, and compare progress on the live learner leaderboard.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="h-11 px-5 rounded-xl bg-[#0B1630] dark:bg-blue-600 text-white text-sm font-semibold hover:opacity-90"
              >
                Open Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('achievements')}
                className="h-11 px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                View Leaderboard
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#142240] border border-slate-200/60 dark:border-slate-700/60">
              <Trophy className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" />
              <p className="font-mono tabular-nums text-2xl font-bold text-[#0B1630] dark:text-white">
                {profile.xp} XP
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Level {level} Scholar</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#142240] border border-slate-200/60 dark:border-slate-700/60">
              <Flame className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-3" />
              <p className="font-mono tabular-nums text-2xl font-bold text-[#0B1630] dark:text-white">
                {profile.streakDays} Days
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Active Study Streak</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#142240] border border-slate-200/60 dark:border-slate-700/60">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Daily Goal</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#0B1630] dark:text-white">
                {goalPct}%
              </p>
              <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                {profile.todayMinutes} / {profile.dailyGoalMinutes} min today
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-6">
        <div className="mb-7">
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
            Trusted by Focused Learners
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.name}
              className="p-6 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between"
            >
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                “{t.quote}”
              </p>
              <footer className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="font-display text-sm font-bold text-[#0B1630] dark:text-white">
                  {t.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.role} · {t.org}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 6. FAQ Accordion */}
      <section className="max-w-3xl mx-auto px-4 md:px-6">
        <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-display text-sm md:text-[15px] font-semibold text-[#0B1630] dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
