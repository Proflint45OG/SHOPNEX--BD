import React, { useCallback, useState } from 'react';
import { Course, LearnovaView, SubjectId } from './learnovaTypes';
import { LearnovaProvider } from './lib/learnovaContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearnovaHeader } from './components/learnova/LearnovaHeader';
import { LearnovaFooter } from './components/learnova/LearnovaFooter';
import { LearnovaToasts } from './components/learnova/LearnovaToasts';
import { HomeView } from './views/learnova/HomeView';
import { DashboardView } from './views/learnova/DashboardView';
import { CoursesView } from './views/learnova/CoursesView';
import { CoursePlayerView } from './views/learnova/CoursePlayerView';
import { QuizzesView } from './views/learnova/QuizzesView';
import { AiTutorView } from './views/learnova/AiTutorView';
import { AchievementsView } from './views/learnova/AchievementsView';
import { ProfileView } from './views/learnova/ProfileView';

function LearnovaApp() {
  const [view, setView] = useState<LearnovaView>('home');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [quizCourse, setQuizCourse] = useState<Course | null>(null);
  const [tutorContext, setTutorContext] = useState('');
  const [tutorPrompt, setTutorPrompt] = useState('');

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleNavigate = useCallback((next: LearnovaView) => {
    setView(next);
    if (next === 'quizzes') setQuizCourse(null);
    if (next === 'courses') setSubjectFilter('all');
    if (next === 'ai-tutor') {
      setTutorContext('');
      setTutorPrompt('');
    }
    scrollTop();
  }, []);

  const handleSelectSubject = useCallback((sub: SubjectId) => {
    setSubjectFilter(sub);
    setView('courses');
    scrollTop();
  }, []);

  const handleOpenCourse = useCallback((course: Course) => {
    setSelectedCourse(course);
    setView('course');
    scrollTop();
  }, []);

  const handleOpenQuizForCourse = useCallback((course: Course) => {
    setQuizCourse(course);
    setView('quizzes');
    scrollTop();
  }, []);

  const handleAskAiFromLesson = useCallback((context: string, prompt: string) => {
    setTutorContext(context);
    setTutorPrompt(prompt);
    setView('ai-tutor');
    scrollTop();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] dark:bg-[#070E1E] text-slate-900 dark:text-slate-100">
      <LearnovaHeader activeView={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectSubject={handleSelectSubject}
            onOpenCourse={handleOpenCourse}
          />
        )}

        {view === 'dashboard' && (
          <DashboardView
            onOpenCourse={handleOpenCourse}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'courses' && (
          <CoursesView
            key={subjectFilter}
            initialSubject={subjectFilter}
            onOpenCourse={handleOpenCourse}
          />
        )}

        {view === 'course' && selectedCourse && (
          <CoursePlayerView
            course={selectedCourse}
            onBack={() => setView('courses')}
            onOpenQuiz={handleOpenQuizForCourse}
            onAskAiTutor={handleAskAiFromLesson}
          />
        )}

        {view === 'quizzes' && (
          <QuizzesView
            key={quizCourse?.id || 'all-quizzes'}
            preselectedCourse={quizCourse}
          />
        )}

        {view === 'ai-tutor' && (
          <AiTutorView
            key={tutorPrompt || 'default-tutor'}
            initialContext={tutorContext}
            initialPrompt={tutorPrompt}
          />
        )}

        {view === 'achievements' && <AchievementsView />}

        {view === 'profile' && <ProfileView onOpenCourse={handleOpenCourse} />}
      </main>

      <LearnovaFooter onNavigate={handleNavigate} onSelectSubject={handleSelectSubject} />
      <LearnovaToasts />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LearnovaProvider>
        <LearnovaApp />
      </LearnovaProvider>
    </ErrorBoundary>
  );
}
