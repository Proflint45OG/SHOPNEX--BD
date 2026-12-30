import React, { useState } from 'react';
import { Menu, Moon, Sun, User as UserIcon, X } from 'lucide-react';
import { LearnovaView } from '../../learnovaTypes';
import { useLearnova } from '../../lib/learnovaContext';

interface Props {
  activeView: LearnovaView;
  onNavigate: (view: LearnovaView) => void;
}

const NAV_ITEMS: { id: LearnovaView; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'courses', label: 'Courses' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'ai-tutor', label: 'AI Tutor' },
  { id: 'achievements', label: 'Achievements' },
];

export const LearnovaHeader: React.FC<Props> = ({ activeView, onNavigate }) => {
  const { theme, toggleTheme, user, profile } = useLearnova();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: LearnovaView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#091124]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-[1320px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
              <defs>
                <linearGradient id="lnLogo" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <rect width="28" height="28" rx="8" fill="url(#lnLogo)" />
              <path d="M8.5 7.5H12.5V17.5H19.5V20.5H8.5V7.5Z" fill="#FFFFFF" />
              <circle cx="19" cy="9.5" r="2.5" fill="#93C5FD" />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#0B1630] dark:text-white">
              Learnova
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id || (item.id === 'courses' && activeView === 'course');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 h-16 border-b-2 transition-colors ${
                  isActive
                    ? 'border-blue-600 dark:border-blue-400 text-[#0B1630] dark:text-white font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0B1630] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="h-9 px-3.5 rounded-lg bg-[#0B1630] dark:bg-blue-600 text-white text-xs font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <UserIcon className="w-3.5 h-3.5" />
            )}
            <span>{user ? profile.displayName.split(' ')[0] : 'Account'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-[#0B1630] p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-display text-lg font-extrabold text-[#0B1630] dark:text-white">
                Learnova
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              {[{ id: 'home' as LearnovaView, label: 'Home' }, ...NAV_ITEMS, { id: 'profile' as LearnovaView, label: 'Profile & Settings' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeView === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
