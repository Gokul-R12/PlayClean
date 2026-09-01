import { appState } from '../core/state.js';

export const GamificationStreak = {
  getStreak() {
    appState.updateStreak();
    return appState.getProgress().streak;
  },

  getMotivationalMessage(streakCount) {
    if (streakCount >= 7) return '⚡ Unstoppable! 7+ Days Clean Sport Momentum!';
    if (streakCount >= 5) return '🔥 Incredible! 5-Day Clean Competition Streak!';
    if (streakCount >= 3) return '💪 Solid 3-Day Learning Habit!';
    return '🌟 Keep up your daily clean sport awareness habit!';
  }
};
