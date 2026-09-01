// CleanSport Core Constants

export const APP_CONFIG = {
  appName: 'CleanSport',
  version: '1.0.0',
  storageKey: 'cleansport_state_v1',
};

export const GAMIFICATION = {
  XP_REWARDS: {
    LESSON_COMPLETE: 100,
    QUIZ_QUESTION_CORRECT: 25,
    QUIZ_PERFECT_BONUS: 100,
    ACTIVITY_COMPLETE: 150,
    DAILY_CHALLENGE: 75,
    STREAK_BONUS: 50,
  },
  LEVEL_THRESHOLDS: [
    { level: 1, xp: 0, title: 'Rookie Athlete' },
    { level: 2, xp: 200, title: 'Clean Sport Explorer' },
    { level: 3, xp: 500, title: 'Anti-Doping Sentinel' },
    { level: 4, xp: 1000, title: 'Fair Play Defender' },
    { level: 5, xp: 1800, title: 'Clean Sport Guardian' },
    { level: 6, xp: 3000, title: 'Anti-Doping Master' },
    { level: 7, xp: 5000, title: 'Clean Sport Champion' },
  ],
};

export const EXPERIENCE_LEVELS = [
  { id: 'beginner', name: 'Beginner', desc: 'New to professional anti-doping guidelines' },
  { id: 'intermediate', name: 'Intermediate', desc: 'Familiar with basic WADA concepts' },
  { id: 'advanced', name: 'Advanced', desc: 'National / Elite competition level' },
];
