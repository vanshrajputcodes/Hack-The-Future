import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

export interface UserProgress {
  solvedProblems: string[];
  submissions: Submission[];
  stats: UserStats;
  learningPath: LearningPathItem[];
  lastActive: string;
}

export interface Submission {
  id: string;
  problemSlug: string;
  code: string;
  status: 'accepted' | 'wrong' | 'error' | 'pending';
  runtime?: number;
  memory?: number;
  submittedAt: string;
}

export interface UserStats {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
  streak: number;
  lastSolvedDate: string;
  categoryProgress: Record<string, number>;
  dailyProgress: { date: string; count: number }[];
}

export interface LearningPathItem {
  topic: string;
  status: 'not-started' | 'in-progress' | 'completed';
  recommendedProblems: string[];
}

const defaultProgress: UserProgress = {
  solvedProblems: [],
  submissions: [],
  stats: {
    totalSolved: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    streak: 0,
    lastSolvedDate: '',
    categoryProgress: {},
    dailyProgress: [],
  },
  learningPath: [],
  lastActive: new Date().toISOString(),
};

export function useUserProgress() {
  const [progress, setProgress] = useLocalStorage<UserProgress>('htf-coding-progress', defaultProgress);

  const markProblemSolved = useCallback((problemSlug: string, difficulty: 'easy' | 'medium' | 'hard', category: string) => {
    setProgress(prev => {
      if (prev.solvedProblems.includes(problemSlug)) return prev;
      
      const today = new Date().toISOString().split('T')[0];
      const lastDate = prev.stats.lastSolvedDate;
      const isConsecutive = lastDate === new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const isToday = lastDate === today;
      
      const newStreak = isToday ? prev.stats.streak : (isConsecutive ? prev.stats.streak + 1 : 1);
      
      const dailyProgress = [...prev.stats.dailyProgress];
      const todayEntry = dailyProgress.find(d => d.date === today);
      if (todayEntry) {
        todayEntry.count++;
      } else {
        dailyProgress.push({ date: today, count: 1 });
      }
      
      return {
        ...prev,
        solvedProblems: [...prev.solvedProblems, problemSlug],
        stats: {
          ...prev.stats,
          totalSolved: prev.stats.totalSolved + 1,
          [difficulty]: prev.stats[difficulty] + 1,
          streak: newStreak,
          lastSolvedDate: today,
          categoryProgress: {
            ...prev.stats.categoryProgress,
            [category]: (prev.stats.categoryProgress[category] || 0) + 1,
          },
          dailyProgress: dailyProgress.slice(-30),
        },
        lastActive: new Date().toISOString(),
      };
    });
  }, [setProgress]);

  const addSubmission = useCallback((submission: Omit<Submission, 'id' | 'submittedAt'>) => {
    setProgress(prev => ({
      ...prev,
      submissions: [
        ...prev.submissions,
        {
          ...submission,
          id: crypto.randomUUID(),
          submittedAt: new Date().toISOString(),
        },
      ].slice(-100),
      lastActive: new Date().toISOString(),
    }));
  }, [setProgress]);

  const isProblemSolved = useCallback((problemSlug: string) => {
    return progress.solvedProblems.includes(problemSlug);
  }, [progress.solvedProblems]);

  return {
    progress,
    markProblemSolved,
    addSubmission,
    isProblemSolved,
  };
}
