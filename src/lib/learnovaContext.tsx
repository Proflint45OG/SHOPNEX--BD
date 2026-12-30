import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  sanitizeId,
  testConnection,
} from './firebase';
import {
  CourseProgressMap,
  GradeLevel,
  LeaderboardEntry,
  LearnerProfile,
  QuizAttempt,
} from '../learnovaTypes';
import { getAllLessonCount, getCourseById } from '../data/learnovaCatalog';

const LS_THEME = 'learnova_theme_v1';
const LS_GUEST_PROGRESS = 'learnova_guest_progress_v1';
const LS_GUEST_PROFILE = 'learnova_guest_profile_v1';
const LS_GUEST_QUIZZES = 'learnova_guest_quizzes_v1';

interface ToastMsg {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

const DEFAULT_GUEST_PROFILE: LearnerProfile = {
  uid: 'guest',
  displayName: 'Explorer',
  email: '',
  gradeLevel: 'High School',
  dailyGoalMinutes: 30,
  todayMinutes: 12,
  xp: 120,
  streakDays: 2,
  lastStudyDate: todayKey(),
  completedLessonsCount: 1,
  enrolledCourseIds: ['math-calculus-intuition', 'cs-algorithms-structures'],
  savedCourseIds: ['science-optics-waves'],
  badgeIds: ['first-lesson'],
  completedChallengeIds: [],
};

function computeBadges(
  xp: number,
  streakDays: number,
  completedLessons: number,
  quizCount: number,
  hadPerfectQuiz: boolean,
  existing: string[]
): string[] {
  const set = new Set(existing);
  if (completedLessons >= 1) set.add('first-lesson');
  if (quizCount >= 1) set.add('quiz-starter');
  if (hadPerfectQuiz) set.add('perfect-score');
  if (streakDays >= 3) set.add('streak-3');
  if (xp >= 250) set.add('xp-250');
  if (xp >= 750) set.add('xp-750');
  return Array.from(set);
}

interface LearnovaContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  authReady: boolean;
  user: User | null;
  profile: LearnerProfile;
  progress: CourseProgressMap;
  quizHistory: QuizAttempt[];
  leaderboard: LeaderboardEntry[];
  leaderboardLoading: boolean;
  signInWithGoogle: () => Promise<User | null>;
  logOut: () => Promise<void>;
  updateSettings: (updates: { displayName: string; gradeLevel: GradeLevel; dailyGoalMinutes: number }) => Promise<void>;
  enrollCourse: (courseId: string) => Promise<void>;
  toggleSaveCourse: (courseId: string) => Promise<void>;
  completeLesson: (courseId: string, lessonId: string, durationMin: number) => Promise<void>;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'createdAtMs'>) => Promise<void>;
  completeDailyChallenge: (challengeId: string, xpBonus: number) => Promise<void>;
  refreshLeaderboard: () => Promise<void>;
  toasts: ToastMsg[];
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: number) => void;
}

const LearnovaContext = createContext<LearnovaContextValue | null>(null);

export const LearnovaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readLS<string | null>(LS_THEME, null);
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<LearnerProfile>(() =>
    readLS<LearnerProfile>(LS_GUEST_PROFILE, DEFAULT_GUEST_PROFILE)
  );
  const [progress, setProgress] = useState<CourseProgressMap>(() =>
    readLS<CourseProgressMap>(LS_GUEST_PROGRESS, {
      'math-calculus-intuition': {
        completedLessonIds: ['ls-m1-1'],
        lastLessonId: 'ls-m1-1',
        percentComplete: 50,
      },
    })
  );
  const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>(() =>
    readLS<QuizAttempt[]>(LS_GUEST_QUIZZES, [])
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const seq = useRef(1);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = seq.current++;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    writeLS(LS_THEME, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const q = query(
        collection(db, 'leaderboard'),
        where('xp', '>=', 0),
        orderBy('xp', 'desc'),
        limit(20)
      );
      const snap = await getDocs(q);
      const entries: LeaderboardEntry[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          userId: data.userId,
          displayName: data.displayName,
          xp: data.xp,
          streakDays: data.streakDays,
          completedLessonsCount: data.completedLessonsCount,
        };
      });
      setLeaderboard(entries);
    } catch (error) {
      console.error('Leaderboard load skipped:', error);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  const syncLeaderboardEntry = useCallback(
    async (fbUser: User, nextProfile: LearnerProfile) => {
      if (!fbUser.emailVerified) return;
      const path = `leaderboard/${fbUser.uid}`;
      try {
        await setDoc(doc(db, 'leaderboard', fbUser.uid), {
          userId: fbUser.uid,
          displayName: nextProfile.displayName.slice(0, 80),
          xp: nextProfile.xp,
          streakDays: nextProfile.streakDays,
          completedLessonsCount: nextProfile.completedLessonsCount,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    []
  );

  // Sync Firebase auth & learner records
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setProfile(readLS<LearnerProfile>(LS_GUEST_PROFILE, DEFAULT_GUEST_PROFILE));
        return;
      }

      const uid = fbUser.uid;
      try {
        const pRef = doc(db, 'learners', uid);
        const pSnap = await getDoc(pRef);
        let loadedProfile: LearnerProfile;
        if (pSnap.exists()) {
          const d = pSnap.data();
          loadedProfile = {
            uid: d.uid,
            displayName: d.displayName,
            email: d.email,
            gradeLevel: d.gradeLevel || 'High School',
            dailyGoalMinutes: d.dailyGoalMinutes || 30,
            todayMinutes: d.lastStudyDate === todayKey() ? d.todayMinutes || 0 : 0,
            xp: d.xp || 0,
            streakDays: d.streakDays || 1,
            lastStudyDate: d.lastStudyDate || todayKey(),
            completedLessonsCount: d.completedLessonsCount || 0,
            enrolledCourseIds: d.enrolledCourseIds || [],
            savedCourseIds: d.savedCourseIds || [],
            badgeIds: d.badgeIds || [],
            completedChallengeIds: d.completedChallengeIds || [],
          };
        } else if (fbUser.emailVerified) {
          loadedProfile = {
            uid,
            displayName: (fbUser.displayName || 'Learnova Student').slice(0, 100),
            email: (fbUser.email || '').slice(0, 150),
            gradeLevel: 'High School',
            dailyGoalMinutes: 30,
            todayMinutes: 0,
            xp: 0,
            streakDays: 1,
            lastStudyDate: todayKey(),
            completedLessonsCount: 0,
            enrolledCourseIds: ['math-calculus-intuition'],
            savedCourseIds: [],
            badgeIds: [],
            completedChallengeIds: [],
          };
          await setDoc(pRef, {
            ...loadedProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await syncLeaderboardEntry(fbUser, loadedProfile);
        } else {
          return;
        }
        setProfile(loadedProfile);

        // Load course progress
        const cpSnap = await getDocs(
          query(collection(db, 'learners', uid, 'courseProgress'), where('ownerId', '==', uid), limit(50))
        );
        const cpMap: CourseProgressMap = {};
        cpSnap.docs.forEach((docSnap) => {
          const d = docSnap.data();
          cpMap[d.courseId] = {
            completedLessonIds: d.completedLessonIds || [],
            lastLessonId: d.lastLessonId || '',
            percentComplete: d.percentComplete || 0,
          };
        });
        setProgress(cpMap);

        // Load quiz history
        const qSnap = await getDocs(
          query(
            collection(db, 'learners', uid, 'quizAttempts'),
            where('ownerId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(40)
          )
        );
        setQuizHistory(
          qSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              courseId: d.courseId,
              quizTitle: d.quizTitle,
              category: d.category,
              score: d.score,
              totalQuestions: d.totalQuestions,
              percent: d.percent,
              xpEarned: d.xpEarned,
              createdAtMs: d.createdAt?.toMillis?.() ?? Date.now(),
            };
          })
        );
      } catch (err) {
        console.error('Learner sync error:', err);
      }
    });
    return unsub;
  }, [syncLeaderboardEntry]);

  const persistProfileUpdates = useCallback(
    async (next: LearnerProfile, keys: string[]) => {
      setProfile(next);
      if (!user || !user.emailVerified) {
        writeLS(LS_GUEST_PROFILE, next);
        return;
      }
      const path = `learners/${user.uid}`;
      try {
        const ref = doc(db, 'learners', user.uid);
        const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
        keys.forEach((k) => {
          payload[k] = (next as unknown as Record<string, unknown>)[k];
        });
        await updateDoc(ref, payload);
        if (keys.includes('xp') || keys.includes('displayName') || keys.includes('completedLessonsCount')) {
          await syncLeaderboardEntry(user, next);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, syncLeaderboardEntry]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(`Welcome to Learnova, ${cred.user.displayName || 'Learner'}!`, 'success');
      return cred.user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed')) {
        showToast('Sign-in failed. Please try again.', 'error');
      }
      return null;
    }
  }, [showToast]);

  const logOut = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out cleanly.', 'info');
  }, [showToast]);

  const updateSettings = useCallback(
    async (updates: { displayName: string; gradeLevel: GradeLevel; dailyGoalMinutes: number }) => {
      const next: LearnerProfile = {
        ...profile,
        displayName: updates.displayName.trim().slice(0, 100) || profile.displayName,
        gradeLevel: updates.gradeLevel,
        dailyGoalMinutes: Math.min(300, Math.max(5, updates.dailyGoalMinutes)),
      };
      await persistProfileUpdates(next, ['displayName', 'gradeLevel', 'dailyGoalMinutes']);
      showToast('Profile settings saved.', 'success');
    },
    [profile, persistProfileUpdates, showToast]
  );

  const enrollCourse = useCallback(
    async (courseId: string) => {
      if (profile.enrolledCourseIds.includes(courseId)) return;
      const next: LearnerProfile = {
        ...profile,
        enrolledCourseIds: [...profile.enrolledCourseIds, courseId].slice(0, 50),
      };
      await persistProfileUpdates(next, ['enrolledCourseIds']);
      showToast('Enrolled in course!', 'success');
    },
    [profile, persistProfileUpdates, showToast]
  );

  const toggleSaveCourse = useCallback(
    async (courseId: string) => {
      const saved = profile.savedCourseIds.includes(courseId);
      const nextIds = saved
        ? profile.savedCourseIds.filter((id) => id !== courseId)
        : [...profile.savedCourseIds, courseId].slice(0, 50);
      await persistProfileUpdates({ ...profile, savedCourseIds: nextIds }, ['savedCourseIds']);
      showToast(saved ? 'Removed from saved courses' : 'Saved course for later', 'info');
    },
    [profile, persistProfileUpdates, showToast]
  );

  const completeLesson = useCallback(
    async (courseId: string, lessonId: string, durationMin: number) => {
      const course = getCourseById(courseId);
      if (!course) return;

      const existingEntry = progress[courseId] || {
        completedLessonIds: [],
        lastLessonId: lessonId,
        percentComplete: 0,
      };
      const alreadyDone = existingEntry.completedLessonIds.includes(lessonId);
      const completedLessonIds = alreadyDone
        ? existingEntry.completedLessonIds
        : [...existingEntry.completedLessonIds, lessonId].slice(0, 100);
      const totalLessons = Math.max(1, getAllLessonCount(course));
      const percentComplete = Math.min(100, Math.round((completedLessonIds.length / totalLessons) * 100));

      const nextProgress: CourseProgressMap = {
        ...progress,
        [courseId]: { completedLessonIds, lastLessonId: lessonId, percentComplete },
      };
      setProgress(nextProgress);

      if (!user || !user.emailVerified) {
        writeLS(LS_GUEST_PROGRESS, nextProgress);
      } else {
        const path = `learners/${user.uid}/courseProgress/${courseId}`;
        try {
          await setDoc(doc(db, 'learners', user.uid, 'courseProgress', courseId), {
            ownerId: user.uid,
            courseId,
            completedLessonIds,
            lastLessonId: lessonId,
            percentComplete,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      if (!alreadyDone) {
        const today = todayKey();
        const nextStreak =
          profile.lastStudyDate === today ? profile.streakDays : profile.streakDays + 1;
        const nextXp = profile.xp + 35;
        const nextLessons = profile.completedLessonsCount + 1;
        const nextEnrolled = profile.enrolledCourseIds.includes(courseId)
          ? profile.enrolledCourseIds
          : [...profile.enrolledCourseIds, courseId].slice(0, 50);
        const nextBadges = computeBadges(
          nextXp,
          nextStreak,
          nextLessons,
          quizHistory.length,
          quizHistory.some((q) => q.percent === 100),
          profile.badgeIds
        );

        await persistProfileUpdates(
          {
            ...profile,
            xp: nextXp,
            streakDays: nextStreak,
            lastStudyDate: today,
            todayMinutes: (profile.lastStudyDate === today ? profile.todayMinutes : 0) + durationMin,
            completedLessonsCount: nextLessons,
            enrolledCourseIds: nextEnrolled,
            badgeIds: nextBadges,
          },
          ['xp', 'streakDays', 'lastStudyDate', 'todayMinutes', 'completedLessonsCount', 'enrolledCourseIds', 'badgeIds']
        );
        showToast('Lesson complete! +35 XP earned', 'success');
      }
    },
    [progress, profile, quizHistory, user, persistProfileUpdates, showToast]
  );

  const recordQuizAttempt = useCallback(
    async (attempt: Omit<QuizAttempt, 'id' | 'createdAtMs'>) => {
      const id = sanitizeId(`qz_${Date.now()}`);
      const fullAttempt: QuizAttempt = { ...attempt, id, createdAtMs: Date.now() };
      const nextHistory = [fullAttempt, ...quizHistory].slice(0, 50);
      setQuizHistory(nextHistory);

      if (!user || !user.emailVerified) {
        writeLS(LS_GUEST_QUIZZES, nextHistory);
      } else {
        const path = `learners/${user.uid}/quizAttempts/${id}`;
        try {
          await setDoc(doc(db, 'learners', user.uid, 'quizAttempts', id), {
            ownerId: user.uid,
            ...(attempt.courseId ? { courseId: attempt.courseId } : {}),
            quizTitle: attempt.quizTitle.slice(0, 160),
            category: attempt.category.slice(0, 60),
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            percent: attempt.percent,
            xpEarned: attempt.xpEarned,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      const today = todayKey();
      const nextXp = profile.xp + attempt.xpEarned;
      const nextStreak =
        profile.lastStudyDate === today ? profile.streakDays : profile.streakDays + 1;
      const nextBadges = computeBadges(
        nextXp,
        nextStreak,
        profile.completedLessonsCount,
        nextHistory.length,
        attempt.percent === 100 || quizHistory.some((q) => q.percent === 100),
        profile.badgeIds
      );
      await persistProfileUpdates(
        {
          ...profile,
          xp: nextXp,
          streakDays: nextStreak,
          lastStudyDate: today,
          todayMinutes: (profile.lastStudyDate === today ? profile.todayMinutes : 0) + 5,
          badgeIds: nextBadges,
        },
        ['xp', 'streakDays', 'lastStudyDate', 'todayMinutes', 'badgeIds']
      );
    },
    [quizHistory, profile, user, persistProfileUpdates]
  );

  const completeDailyChallenge = useCallback(
    async (challengeId: string, xpBonus: number) => {
      if (profile.completedChallengeIds.includes(challengeId)) return;
      const nextXp = profile.xp + xpBonus;
      const nextChallenges = [...profile.completedChallengeIds, challengeId].slice(0, 50);
      const nextBadges = computeBadges(
        nextXp,
        profile.streakDays,
        profile.completedLessonsCount,
        quizHistory.length,
        quizHistory.some((q) => q.percent === 100),
        profile.badgeIds
      );
      await persistProfileUpdates(
        {
          ...profile,
          xp: nextXp,
          completedChallengeIds: nextChallenges,
          badgeIds: nextBadges,
        },
        ['xp', 'completedChallengeIds', 'badgeIds']
      );
      showToast(`Daily Challenge solved! +${xpBonus} XP`, 'success');
    },
    [profile, quizHistory, persistProfileUpdates, showToast]
  );

  const value = useMemo<LearnovaContextValue>(
    () => ({
      theme,
      toggleTheme,
      authReady,
      user,
      profile,
      progress,
      quizHistory,
      leaderboard,
      leaderboardLoading,
      signInWithGoogle,
      logOut,
      updateSettings,
      enrollCourse,
      toggleSaveCourse,
      completeLesson,
      recordQuizAttempt,
      completeDailyChallenge,
      refreshLeaderboard,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      theme,
      toggleTheme,
      authReady,
      user,
      profile,
      progress,
      quizHistory,
      leaderboard,
      leaderboardLoading,
      signInWithGoogle,
      logOut,
      updateSettings,
      enrollCourse,
      toggleSaveCourse,
      completeLesson,
      recordQuizAttempt,
      completeDailyChallenge,
      refreshLeaderboard,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <LearnovaContext.Provider value={value}>{children}</LearnovaContext.Provider>;
};

export function useLearnova(): LearnovaContextValue {
  const ctx = useContext(LearnovaContext);
  if (!ctx) throw new Error('useLearnova must be used inside LearnovaProvider');
  return ctx;
}
