import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL_NAME = 'gemini-helium';

const app = express();
app.use(express.json({ limit: '1mb' }));

interface TutorBody {
  prompt?: string;
  mode?: 'explain' | 'math' | 'quiz' | 'summarize' | 'qa';
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonContext?: string;
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  explain: 'Break down the topic in clear, intuitive plain language using a relatable everyday analogy, concise bullet points, and one quick takeaway.',
  math: 'Solve or explain the mathematical problem strictly step by step. Number each step clearly, show intermediate algebra carefully, and highlight the final answer.',
  quiz: 'Generate 3 high-quality practice questions (mix of multiple choice and short reasoning) with an answer key and brief explanations placed neatly at the bottom.',
  summarize: 'Provide a sharp, structured study summary with Core Idea, Key Terms (up to 5 bullets), and One-Sentence Recall Tip.',
  qa: 'Answer the student question directly, accurately, and encouragingly, keeping paragraphs short and scannable.',
};

app.post('/api/ai-tutor', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const body = (req.body || {}) as TutorBody;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 3000) : '';
    if (!prompt) {
      res.status(400).json({ error: 'Please enter a question or topic.' });
      return;
    }

    const mode = body.mode && MODE_INSTRUCTIONS[body.mode] ? body.mode : 'qa';
    const level =
      body.level === 'Beginner' || body.level === 'Intermediate' || body.level === 'Advanced'
        ? body.level
        : 'Intermediate';
    const lessonContext =
      typeof body.lessonContext === 'string' ? body.lessonContext.trim().slice(0, 2000) : '';

    const systemInstruction = [
      'You are Learnova AI Tutor, a friendly, rigorous, modern educator.',
      `Target student proficiency level: ${level}. Adjust vocabulary, depth, and examples strictly to fit a ${level} learner.`,
      MODE_INSTRUCTIONS[mode],
      'Format output cleanly using plain headings, numbered steps, or short bullets. Avoid filler pleasantries and do not claim to perform actions you cannot do.',
    ].join(' ');

    const composedInput = lessonContext
      ? `Lesson context:\n${lessonContext}\n\nStudent request:\n${prompt}`
      : prompt;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: composedInput,
      system_instruction: systemInstruction,
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'The AI tutor returned an empty response. Please rephrase and try again.' });
      return;
    }

    res.json({ reply: text, model: MODEL_NAME });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Upstream AI service error';
    console.error('AI Tutor error:', message);
    res.status(500).json({
      error: `Unable to reach the AI Tutor right now: ${message}`,
    });
  }
});

app.post('/api/ai-quiz', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 120) : '';
    const level =
      req.body?.level === 'Beginner' || req.body?.level === 'Intermediate' || req.body?.level === 'Advanced'
        ? req.body.level
        : 'Intermediate';

    if (!topic) {
      res.status(400).json({ error: 'Please specify a topic for quiz generation.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: `Generate exactly 5 accurate ${level}-level quiz questions about "${topic}". Include 4 multiple-choice questions (4 options each) and 1 true/false question (options exactly ["True", "False"]). Provide clear explanations for every correct answer.`,
      system_instruction: 'Return valid JSON matching the requested schema. Double check factual correctness.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['mcq', 'boolean'] },
              prompt: { type: 'string' },
              options: {
                type: 'array',
                items: { type: 'string' },
              },
              correctIndex: { type: 'integer' },
              explanation: { type: 'string' },
            },
            required: ['type', 'prompt', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });

    const raw = interaction.output_text?.trim() || '[]';
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      res.status(502).json({ error: 'Generated quiz format was invalid. Please try again.' });
      return;
    }

    res.json({ questions: parsed.slice(0, 6), topic, level });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Quiz generation error';
    console.error('AI Quiz error:', message);
    res.status(500).json({ error: `Unable to generate quiz questions: ${message}` });
  }
});

async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Learnova server running on http://0.0.0.0:${PORT}`);
  });
}

start();
