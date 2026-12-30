import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useLearnova } from '../../lib/learnovaContext';

export const LearnovaToasts: React.FC = () => {
  const { toasts, dismissToast } = useLearnova();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium ${
            t.tone === 'success'
              ? 'bg-[#0B1630] text-white border-emerald-500/40'
              : t.tone === 'error'
              ? 'bg-rose-950 text-white border-rose-500/40'
              : 'bg-[#0B1630] text-white border-blue-500/30'
          }`}
        >
          {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {t.tone === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          {t.tone === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-white/60 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
