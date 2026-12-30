import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { COURSES, getSubjectById } from '../../data/learnovaCatalog';
import { Course, QuizQuestion } from '../../learnovaTypes';
import { useLearnova } from '../../lib/learnovaContext';

interface Props {
  preselectedCourse?: Course | null;
}

interface ActiveQuiz {
  courseId?: string;
  title: string;
  category: string;
  questions: QuizQuestion[];
}

export const QuizzesView: React.FC<Props> = ({ preselectedCourse }) => {
  const { quizHistory, recordQuizAttempt, showToast } = useLearnova();

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(() => {
    if (!preselectedCourse) return null;
    return {
      courseId: preselectedCourse.id,
      title: preselectedCourse.quiz.title,
      category: getSubjectById(preselectedCourse.subjectId)?.name || 'General',
      questions: preselectedCourse.quiz.questions,
    };
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ chosen: number; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);

  // Live Gemini Quiz generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiLevel, setAiLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const startQuiz = (quiz: ActiveQuiz) => {
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setSelectedIdx(null);
    setAnswers([]);
    setFinished(false);
  };

  const handleSelectOption = (idx: number) => {
    if (!activeQuiz || selectedIdx !== null) return;
    setSelectedIdx(idx);
    const q = activeQuiz.questions[currentIdx];
    const isCorrect = idx === q.correctIndex;
    setAnswers((prev) => [...prev, { chosen: idx, correct: isCorrect }]);
  };

  const handleNext = async () => {
    if (!activeQuiz) return;
    if (currentIdx + 1 < activeQuiz.questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
      return;
    }

    const totalCorrect = answers.filter((a) => a.correct).length;
    const total = activeQuiz.questions.length;
    const percent = Math.round((totalCorrect / Math.max(1, total)) * 100);
    const xpEarned = Math.max(20, totalCorrect * 20 + (percent === 100 ? 40 : 0));

    setFinished(true);
    await recordQuizAttempt({
      courseId: activeQuiz.courseId,
      quizTitle: activeQuiz.title,
      category: activeQuiz.category,
      score: totalCorrect,
      totalQuestions: total,
      percent,
      xpEarned,
    });
    showToast(`Quiz saved! +${xpEarned} XP earned`, 'success');
  };

  const handleGenerateAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiError(null);
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic.trim(), level: aiLevel }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate quiz.');
      }
      const questions: QuizQuestion[] = (data.questions || []).map(
        (q: Omit<QuizQuestion, 'id'>, i: number) => ({
          id: `ai-q-${i}`,
          type: q.type === 'boolean' ? 'boolean' : 'mcq',
          prompt: q.prompt,
          options: Array.isArray(q.options) ? q.options : ['True', 'False'],
          correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
          explanation: q.explanation || 'Review the core principle behind this concept.',
        })
      );
      startQuiz({
        title: `${aiTopic.trim()} (${aiLevel})`,
        category: 'AI Practice',
        questions,
      });
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Quiz generation failed.');
    } finally {
      setGeneratingAi(false);
    }
  };

  // Active Quiz Runner
  if (activeQuiz && !finished) {
    const q = activeQuiz.questions[currentIdx];
    const progressPct = Math.round(((currentIdx + (selectedIdx !== null ? 1 : 0)) / activeQuiz.questions.length) * 100);
    const isCorrect = selectedIdx === q.correctIndex;

    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 pt-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              {activeQuiz.category}
            </p>
            <h1 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
              {activeQuiz.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setActiveQuiz(null)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            Exit Quiz
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-500 tabular-nums">
            <span>
              Question {currentIdx + 1} of {activeQuiz.questions.length}
            </span>
            <span className="font-mono">{progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            {q.type === 'boolean' ? 'True or False' : 'Multiple Choice'}
          </p>
          <h2 className="font-display text-xl md:text-2xl font-bold text-[#0B1630] dark:text-white leading-snug">
            {q.prompt}
          </h2>

          <div className="space-y-3">
            {q.options.map((opt, idx) => {
              const chosen = selectedIdx === idx;
              const isAnswer = idx === q.correctIndex;
              let cls =
                'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#142240] hover:border-blue-500';
              if (selectedIdx !== null) {
                if (isAnswer) {
                  cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                } else if (chosen && !isAnswer) {
                  cls = 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selectedIdx !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-3 transition-all ${cls}`}
                >
                  <span>{opt}</span>
                  {selectedIdx !== null && isAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Correct
                    </span>
                  )}
                  {selectedIdx !== null && chosen && !isAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0">
                      <XCircle className="w-4 h-4" /> Incorrect
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1630] border border-slate-200 dark:border-slate-700 space-y-1">
              <p className={`text-xs font-bold ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {isCorrect ? 'Spot on!' : 'Good try — here is why:'}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {q.explanation}
              </p>
            </div>
          )}

          {selectedIdx !== null && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90"
              >
                {currentIdx + 1 < activeQuiz.questions.length ? 'Next Question' : 'View Results'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Results Screen
  if (activeQuiz && finished) {
    const score = answers.filter((a) => a.correct).length;
    const total = activeQuiz.questions.length;
    const percent = Math.round((score / Math.max(1, total)) * 100);
    const xp = Math.max(20, score * 20 + (percent === 100 ? 40 : 0));

    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 pt-10 space-y-6">
        <div className="p-8 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center mx-auto">
            <Brain className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1630] dark:text-white">
            {percent >= 80 ? 'Outstanding Mastery!' : percent >= 50 ? 'Solid Progress!' : 'Keep Practicing!'}
          </h1>
          <p className="font-mono tabular-nums text-4xl font-bold text-blue-600 dark:text-blue-400">
            {score} / {total} ({percent}%)
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            +{xp} XP added to your learner profile
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => startQuiz(activeQuiz)}
              className="h-10 px-5 rounded-xl bg-[#0B1630] dark:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="h-10 px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              All Quizzes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 pt-8 space-y-12">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight">
          Quiz & Examination Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Test your understanding with instant feedback, detailed explanations, and live AI-generated practice exams.
        </p>
      </div>

      {/* Live Gemini AI Practice Quiz Generator */}
      <form
        onSubmit={handleGenerateAiQuiz}
        className="p-6 md:p-7 rounded-2xl bg-gradient-to-r from-[#091533] via-[#122658] to-[#3B1E78] text-white space-y-4"
      >
        <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          Live AI Exam Generator
        </div>
        <h2 className="font-display text-xl font-bold">
          Generate a custom 5-question quiz on any topic
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="e.g. Photosynthesis, Python Loops, French Revolution..."
            className="md:col-span-7 h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <select
            value={aiLevel}
            onChange={(e) => setAiLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
            className="md:col-span-2 h-11 px-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white focus:outline-none"
          >
            <option value="Beginner" className="text-slate-900">Beginner</option>
            <option value="Intermediate" className="text-slate-900">Intermediate</option>
            <option value="Advanced" className="text-slate-900">Advanced</option>
          </select>
          <button
            type="submit"
            disabled={generatingAi}
            className="md:col-span-3 h-11 px-5 rounded-xl bg-white text-[#0B1630] text-sm font-bold hover:bg-blue-50 disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {generatingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generatingAi ? 'Generating...' : 'Start AI Quiz'}
          </button>
        </div>
        {aiError && <p className="text-xs text-rose-300">{aiError}</p>}
      </form>

      {/* Curated Course Quizzes */}
      <section className="space-y-5">
        <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
          Subject Checkpoints
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSES.map((c) => {
            const sub = getSubjectById(c.subjectId);
            return (
              <div
                key={c.quiz.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {sub?.name} · {c.difficulty}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#0B1630] dark:text-white mt-1">
                    {c.quiz.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {c.quiz.questions.length} questions · MCQ & True/False
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startQuiz({
                      courseId: c.id,
                      title: c.quiz.title,
                      category: sub?.name || 'General',
                      questions: c.quiz.questions,
                    })
                  }
                  className="h-10 rounded-xl bg-[#0B1630] dark:bg-blue-600 text-white text-xs font-semibold hover:opacity-90"
                >
                  Start Quiz
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiz History */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0B1630] dark:text-white">
          Quiz History
        </h2>
        {quizHistory.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
            No completed quizzes yet. Take any checkpoint above to log your scores and XP.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1A33]">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-[#0B1630] text-xs font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Quiz</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Score</th>
                  <th className="px-5 py-3 text-right">XP</th>
                  <th className="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {quizHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="px-5 py-3 font-medium text-[#0B1630] dark:text-white">{h.quizTitle}</td>
                    <td className="px-5 py-3 text-slate-500">{h.category}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold">
                      {h.score}/{h.totalQuestions} ({h.percent}%)
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-violet-600 dark:text-violet-400 font-semibold">
                      +{h.xpEarned}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500">
                      {new Date(h.createdAtMs).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
