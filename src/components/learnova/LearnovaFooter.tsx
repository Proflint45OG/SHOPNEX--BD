import React from 'react';
import { LearnovaView, SubjectId } from '../../learnovaTypes';
import { SUBJECTS } from '../../data/learnovaCatalog';

interface Props {
  onNavigate: (view: LearnovaView) => void;
  onSelectSubject: (subject: SubjectId) => void;
}

export const LearnovaFooter: React.FC<Props> = ({ onNavigate, onSelectSubject }) => {
  return (
    <footer className="mt-20 bg-[#081229] text-slate-300 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 md:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-xl font-extrabold text-white tracking-tight mb-3">
            Learnova
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            The Future of Learning. Interactive courses, live concept explorers, graded quizzes, and an AI tutor built to help every student master hard ideas clearly.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">Subjects</h4>
          <ul className="space-y-2 text-sm">
            {SUBJECTS.slice(0, 5).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectSubject(s.id)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">More Subjects</h4>
          <ul className="space-y-2 text-sm">
            {SUBJECTS.slice(5).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectSubject(s.id)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {s.name}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => onNavigate('quizzes')}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Practice Quizzes
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button type="button" onClick={() => onNavigate('dashboard')} className="text-slate-400 hover:text-white transition-colors">
                Learning Dashboard
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('ai-tutor')} className="text-slate-400 hover:text-white transition-colors">
                AI Learning Assistant
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('achievements')} className="text-slate-400 hover:text-white transition-colors">
                Badges & Leaderboard
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('profile')} className="text-slate-400 hover:text-white transition-colors">
                Student Profile
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 md:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Learnova Education Technologies. All rights reserved.</p>
          <p>Unlock Your Potential · Learn Without Limits</p>
        </div>
      </div>
    </footer>
  );
};
