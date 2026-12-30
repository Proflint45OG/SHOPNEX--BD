export type SubjectId =
  | 'mathematics'
  | 'science'
  | 'english'
  | 'computer-science'
  | 'history'
  | 'general-knowledge'
  | 'programming';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type GradeLevel = 'Middle School' | 'High School' | 'University' | 'Self-Learner';

export type LearnovaView =
  | 'home'
  | 'dashboard'
  | 'courses'
  | 'course'
  | 'quizzes'
  | 'ai-tutor'
  | 'achievements'
  | 'profile';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  tagline: string;
  iconName: string;
  accentClass: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'boolean';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonInteractiveConfig {
  kind: 'parabola' | 'wave' | 'complexity' | 'compound';
  title: string;
  description: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  keyTakeaways: string[];
  bodyParagraphs: string[];
  formulaOrCode?: { label: string; content: string; isCode?: boolean };
  interactive?: LessonInteractiveConfig;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  description: string;
  difficulty: DifficultyLevel;
  instructor: string;
  estimatedHours: number;
  xpReward: number;
  rating: number;
  enrolledLabel: string;
  image?: string;
  visualTone: 'blue' | 'purple' | 'cyan' | 'indigo' | 'emerald' | 'amber' | 'slate';
  featured?: boolean;
  chapters: Chapter[];
  quiz: {
    id: string;
    title: string;
    questions: QuizQuestion[];
  };
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  iconName: string;
  criteriaLabel: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  subjectId: SubjectId;
  xpBonus: number;
  question: QuizQuestion;
}

export interface LearnerProfile {
  uid: string;
  displayName: string;
  email: string;
  gradeLevel: GradeLevel;
  dailyGoalMinutes: number;
  todayMinutes: number;
  xp: number;
  streakDays: number;
  lastStudyDate: string;
  completedLessonsCount: number;
  enrolledCourseIds: string[];
  savedCourseIds: string[];
  badgeIds: string[];
  completedChallengeIds: string[];
}

export interface CourseProgressMap {
  [courseId: string]: {
    completedLessonIds: string[];
    lastLessonId: string;
    percentComplete: number;
  };
}

export interface QuizAttempt {
  id: string;
  courseId?: string;
  quizTitle: string;
  category: string;
  score: number;
  totalQuestions: number;
  percent: number;
  xpEarned: number;
  createdAtMs: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  xp: number;
  streakDays: number;
  completedLessonsCount: number;
}
