import React, { useState } from 'react';
import { Bookmark, Clock, Star } from 'lucide-react';
import { Course } from '../../learnovaTypes';
import { getAllLessonCount, getSubjectById } from '../../data/learnovaCatalog';
import { useLearnova } from '../../lib/learnovaContext';

interface Props {
  course: Course;
  onOpen: (course: Course) => void;
}

const TONE_BG: Record<Course['visualTone'], string> = {
  blue: 'from-[#0F2859] via-[#1D4ED8] to-[#3B82F6]',
  purple: 'from-[#2E1065] via-[#6D28D9] to-[#8B5CF6]',
  cyan: 'from-[#083344] via-[#0E7490] to-[#22D3EE]',
  indigo: 'from-[#1E1B4B] via-[#3730A3] to-[#6366F1]',
  emerald: 'from-[#064E3B] via-[#047857] to-[#10B981]',
  amber: 'from-[#451A03] via-[#B45309] to-[#F59E0B]',
  slate: 'from-[#0F172A] via-[#1E293B] to-[#334155]',
};

export const CourseCard: React.FC<Props> = ({ course, onOpen }) => {
  const { profile, progress, toggleSaveCourse } = useLearnova();
  const [imgErr, setImgErr] = useState(false);

  const subject = getSubjectById(course.subjectId);
  const lessonCount = getAllLessonCount(course);
  const courseProg = progress[course.id];
  const saved = profile.savedCourseIds.includes(course.id);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSaveCourse(course.id);
  };

  return (
    <article
      onClick={() => onOpen(course)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(course);
        }
      }}
      className="group flex flex-col h-full rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/10 dark:hover:shadow-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {/* Visual 4:3 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {course.image && !imgErr ? (
          <img
            src={course.image}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${TONE_BG[course.visualTone]} p-6 flex flex-col justify-end relative`}
          >
            <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full border border-white/15" />
            <div className="absolute right-4 top-4 w-20 h-20 rounded-full border border-white/15" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
              {subject?.name}
            </p>
            <p className="font-display text-lg font-bold text-white leading-snug line-clamp-2 mt-1">
              {course.title}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          aria-label={saved ? 'Remove bookmark' : 'Save course'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            saved
              ? 'bg-violet-600 text-white'
              : 'bg-white/90 dark:bg-[#091124]/80 text-slate-600 dark:text-slate-300 hover:text-blue-600'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="font-semibold text-blue-600 dark:text-blue-400">{subject?.name}</span>
          <span aria-hidden="true">·</span>
          <span>{course.difficulty}</span>
        </div>

        <h3 className="font-display text-[17px] font-bold text-[#0B1630] dark:text-white leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {course.title}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mt-2">
          {course.subtitle}
        </p>

        {courseProg && courseProg.percentComplete > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              <span>Progress</span>
              <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                {courseProg.percentComplete}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                style={{ width: `${courseProg.percentComplete}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            {course.estimatedHours}h · {lessonCount} lessons
          </span>
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 dark:text-slate-200">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {course.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
};
