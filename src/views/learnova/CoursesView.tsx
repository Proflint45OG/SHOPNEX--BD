import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { COURSES, SUBJECTS } from '../../data/learnovaCatalog';
import { Course, DifficultyLevel, SubjectId } from '../../learnovaTypes';
import { CourseCard } from '../../components/learnova/CourseCard';

interface Props {
  initialSubject: SubjectId | 'all';
  onOpenCourse: (course: Course) => void;
}

export const CoursesView: React.FC<Props> = ({ initialSubject, onOpenCourse }) => {
  const [subject, setSubject] = useState<SubjectId | 'all'>(initialSubject);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COURSES.filter((c) => {
      if (subject !== 'all' && c.subjectId !== subject) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      if (q) {
        const hay = `${c.title} ${c.subtitle} ${c.description} ${c.subjectId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subject, difficulty, search]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
            Explore Courses
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Structured learning across all 7 core subjects with interactive visual labs
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or topics..."
            aria-label="Search courses"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          <button
            type="button"
            onClick={() => setSubject('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              subject === 'all'
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            All Subjects
          </button>
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubject(s.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                subject === s.id
                  ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'all')}
          aria-label="Filter by difficulty"
          className="h-9 px-3 rounded-lg bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 w-fit"
        >
          <option value="all">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 text-center">
          <p className="font-display text-lg font-bold text-[#0B1630] dark:text-white mb-2">
            No matching courses
          </p>
          <button
            type="button"
            onClick={() => {
              setSubject('all');
              setDifficulty('all');
              setSearch('');
            }}
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} onOpen={onOpenCourse} />
          ))}
        </div>
      )}
    </div>
  );
};
