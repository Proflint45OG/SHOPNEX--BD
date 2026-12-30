import React, { useEffect, useRef, useState } from 'react';
import { Copy, Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { useLearnova } from '../../lib/learnovaContext';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  mode?: TutorMode;
  level?: LearningLevel;
}

type TutorMode = 'explain' | 'math' | 'quiz' | 'summarize' | 'qa';
type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';

interface Props {
  initialContext?: string;
  initialPrompt?: string;
}

const MODES: { id: TutorMode; label: string }[] = [
  { id: 'explain', label: 'Explain Simply' },
  { id: 'math', label: 'Step-by-Step Math' },
  { id: 'quiz', label: 'Practice Questions' },
  { id: 'summarize', label: 'Summarize' },
  { id: 'qa', label: 'Ask Anything' },
];

const STARTERS = [
  { mode: 'math' as TutorMode, text: 'Solve 2x² - 7x + 3 = 0 step by step using factoring and the quadratic formula.' },
  { mode: 'explain' as TutorMode, text: 'Explain how quantum superposition works using a simple everyday analogy.' },
  { mode: 'quiz' as TutorMode, text: 'Create 3 practice questions about HTTP status codes and REST APIs.' },
  { mode: 'summarize' as TutorMode, text: 'Summarize the main causes and global effects of the Industrial Revolution.' },
];

export const AiTutorView: React.FC<Props> = ({ initialContext = '', initialPrompt = '' }) => {
  const { showToast } = useLearnova();
  const [mode, setMode] = useState<TutorMode>('explain');
  const [level, setLevel] = useState<LearningLevel>('Intermediate');
  const [lessonContext, setLessonContext] = useState(initialContext);
  const [input, setInput] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am the Learnova AI Tutor, connected live to Gemini. Pick a mode and learning level above, then ask me to explain a concept, solve a math problem step by step, summarize notes, or generate practice questions.',
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendPrompt = async (promptText: string, modeOverride?: TutorMode) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    const activeMode = modeOverride || mode;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean, mode: activeMode, level },
    ]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          mode: activeMode,
          level,
          lessonContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply, mode: activeMode, level },
      ]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: err instanceof Error ? err.message : 'Unable to reach AI service.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => showToast('Copied to clipboard', 'info'));
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 pt-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            Powered by Gemini
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight mt-0.5">
            AI Learning Assistant
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time tutoring, worked math solutions, summaries, and adaptive explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setMessages([
              {
                id: 'reset',
                role: 'assistant',
                text: 'Conversation cleared. What would you like to learn next?',
              },
            ])
          }
          className="h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 w-fit"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Controls Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === m.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-[#172647] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Level:</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as LearningLevel)}
            aria-label="Explanation level"
            className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#142240] border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {lessonContext && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex items-start justify-between gap-4 text-xs">
          <div className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
            <span className="font-bold text-blue-600 dark:text-blue-400">Lesson context attached:</span>{' '}
            {lessonContext}
          </div>
          <button
            type="button"
            onClick={() => setLessonContext('')}
            className="text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0 font-semibold"
          >
            Remove
          </button>
        </div>
      )}

      {/* Chat Stream */}
      <div className="rounded-2xl bg-white dark:bg-[#0F1A33] border border-slate-200/80 dark:border-slate-800/80 flex flex-col min-h-[460px] max-h-[620px]">
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : msg.role === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                    : 'bg-slate-100 dark:bg-[#142240] text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <div className="flex items-center justify-between gap-4 mb-2 pb-1.5 border-b border-slate-200/70 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
                      <Sparkles className="w-3 h-3" />
                      Learnova AI · {msg.level || level}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(msg.text)}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                )}
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              Thinking through your question...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Starter chips when chat is fresh */}
        {messages.length <= 2 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {STARTERS.map((s) => (
              <button
                key={s.text}
                type="button"
                onClick={() => {
                  setMode(s.mode);
                  sendPrompt(s.text, s.mode);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#142240] hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/70 text-left transition-colors"
              >
                {s.text.slice(0, 56)}...
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-end gap-2.5"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendPrompt(input);
              }
            }}
            placeholder="Ask a question, paste a math problem, or enter text to summarize..."
            rows={2}
            className="flex-1 p-3 rounded-xl bg-slate-50 dark:bg-[#0B1630] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="h-12 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
