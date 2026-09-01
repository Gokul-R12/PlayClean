import { APP_CONFIG } from './constants.js';

const INITIAL_STATE = {
  user: {
    name: '',
    sport: '',
    experienceLevel: 'beginner',
    onboarded: false,
    avatar: '⚡',
    createdAt: new Date().toISOString()
  },
  progress: {
    xp: 0,
    level: 1,
    levelTitle: 'Rookie Athlete',
    streak: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    completedLessons: [],
    completedActivities: [],
    quizScores: {}, // { quizId: score }
    unlockedBadges: ['knowledge_seeker_01'],
    weakTopics: []
  }
};

export const Storage = {
  loadState() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKey);
      if (!raw) return JSON.parse(JSON.stringify(INITIAL_STATE));
      const parsed = JSON.parse(raw);
      // Merge with initial state structure to prevent missing field errors
      return {
        user: { ...INITIAL_STATE.user, ...parsed.user },
        progress: { ...INITIAL_STATE.progress, ...parsed.progress }
      };
    } catch (e) {
      console.error('Failed to load state from localStorage:', e);
      return JSON.parse(JSON.stringify(INITIAL_STATE));
    }
  },

  saveState(state) {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  },

  resetState() {
    localStorage.removeItem(APP_CONFIG.storageKey);
    return JSON.parse(JSON.stringify(INITIAL_STATE));
  }
};
