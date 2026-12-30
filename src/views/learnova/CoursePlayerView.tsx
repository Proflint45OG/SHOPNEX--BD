import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Brain,
  CheckCircle2,
  Circle,
  Sparkles,
} from 'lucide-react';
import { Course } from '../../learnovaTypes';
import { getSubjectById } from '../../data/learnovaCatalog';
import { useLearnova } from '../../lib/learnovaContext';
import { InteractiveLab } from '../../components/learnova/InteractiveLab';

interface Props {
  course: Course;
  onBack: () => void;
  onOpenQuiz: (course: Course) => void;
  onAskAiTutor: (context: string, prompt: string) => void;
}

export const CoursePlayerView: React.FC<Props> = ({
  course,
  onBack,
  onOpenQuiz,
  onAskAiTutor,
}) => {
  const { profile, progress, enrollCourse, toggleSaveCourse, completeLesson } = useLearnova();

  const flatLessons = useMemo(
    () => course.chapters.flatMap((ch) => ch.lessons.map((l) => ({ ...l, chapterTitle: ch.title }))),
    [course]
  );

  const [activeLessonId, setActiveLessonId] = useState(flatLessons[0]?.id || '');
  const activeIdx = Math.max(
    0,
    flatLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson = flatLessons[activeIdx] || flatLessons[0];

  const courseProg = progress[course.id] || {
    completedLessonIds: [],
    lastLessonId: '',
    percentComplete: 0,
  };
  const isCompleted = activeLesson
    ? courseProg.completedLessonIds.includes(activeLesson.id)
    : false;
  const isEnrolled = profile.enrolledCourseIds.includes(course.id);
  const isSaved = profile.savedCourseIds.includes(course.id);
  const subject = getSubjectById(course.subjectId);

  const handleComplete = async () => {
    if (!activeLesson) return;
    await completeLesson(course.id, activeLesson.id, activeLesson.durationMin);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-6 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Courses
        </button>

        <div className="flex items-center gap-2.5">
          {!isEnrolled && (
            <button
              type="button"
              onClick={() => enrollCourse(course.id)}
              className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Enroll Course
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleSaveCourse(course.id)}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
              isSaved
                ? 'border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-400'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Syllabus */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {subject?.name} · {course.difficulty}
            </p>
            <h1 className="font-display text-lg font-extrabold text-[#0B1630] dark:text-white mt-1 leading-snug">
              {course.title}
            </h1>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-slate-500 mb-1 tabular-nums">
                <span>Course Progress</span>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {courseProg.percentComplete}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all"
                  style={{ width: `${courseProg.percentComplete}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {course.chapters.map((ch) => (
              <div key={ch.id} className="space-y-1.5">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{ch.title}</p>
                {ch.lessons.map((l) => {
                  const done = courseProg.completedLessonIds.includes(l.id);
                  const active = activeLesson?.id === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setActiveLessonId(l.id)}
                      className={`w-full p-2.5 rounded-xl flex items-start gap-2.5 text-left text-xs transition-colors ${
                        active
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-white' : 'text-emerald-500'}`} />
                      ) : (
                        <Circle className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                      )}
                      <span className="flex-1 leading-snug">{l.title}</span>
                      <span className="font-mono tabular-nums opacity-70">{l.durationMin}m</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenQuiz(course)}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <Brain className="w-4 h-4" />
            Take Course Quiz
          </button>
        </aside>

        {/* Right Lesson Stage */}
        {activeLesson && (
          <article className="lg:col-span-8 space-y-6">
            <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 space-y-6">
              <div>
                <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                  {activeLesson.chapterTitle} · {activeLesson.durationMin} min read
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight mt-1.5">
                  {activeLesson.title}
                </h2>
                <p className="text-sm md:text-[15px] text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  {activeLesson.summary}
                </p>
              </div>

              <div className="space-y-4 text-sm md:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeLesson.bodyParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {activeLesson.formulaOrCode && (
                <div className="rounded-xl overflow-hidden bg-[#081229] text-slate-100 border border-slate-700">
                  <div className="px-4 py-2 bg-white/5 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                    {activeLesson.formulaOrCode.label}
                  </div>
                  <pre className="p-4 text-xs md:text-sm font-mono overflow-x-auto leading-relaxed">
                    <code>{activeLesson.formulaOrCode.content}</code>
                  </pre>
                </div>
              )}

              {activeLesson.interactive && <InteractiveLab config={activeLesson.interactive} />}

              <div className="p-5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/40">
                <h3 className="font-display text-sm font-bold text-[#0B1630] dark:text-white mb-2.5">
                  Key Takeaways
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {activeLesson.keyTakeaways.map((tk) => (
                    <li key={tk} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lesson Controls */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onAskAiTutor(
                      `Course: ${course.title}\nLesson: ${activeLesson.title}\nSummary: ${activeLesson.summary}`,
                      `Explain "${activeLesson.title}" with an extra example and check my understanding.`
                    )
                  }
                  className="h-10 px-4 rounded-xl border border-violet-500/40 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI Tutor About This Lesson
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleComplete}
                    className={`h-10 px-5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0B1630] dark:bg-blue-600 text-white hover:opacity-90'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isCompleted ? 'Completed' : 'Mark Complete (+35 XP)'}
                  </button>

                  {activeIdx < flatLessons.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveLessonId(flatLessons[activeIdx + 1].id)}
                      className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Next
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenQuiz(course)}
                      className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      Quiz
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
