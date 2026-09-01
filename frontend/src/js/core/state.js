import { Storage } from './storage.js';
import { GAMIFICATION } from './constants.js';

class AppState {
  constructor() {
    this.state = Storage.loadState();
    this.listeners = [];
  }

  getState() {
    return this.state;
  }

  getUser() {
    return this.state.user;
  }

  getProgress() {
    return this.state.progress;
  }

  getSport() {
    return this.state.user.sport || 'Cricket';
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    Storage.saveState(this.state);
    this.listeners.forEach(listener => listener(this.state));
  }

  updateUser(userData) {
    this.state.user = { ...this.state.user, ...userData };
    this.notify();
  }

  setOnboarded(sport, name, experienceLevel) {
    this.state.user.sport = sport;
    this.state.user.name = name;
    this.state.user.experienceLevel = experienceLevel;
    this.state.user.onboarded = true;
    this.notify();
  }

  addXP(amount, reason = '') {
    this.state.progress.xp += amount;
    this.checkLevelUp();
    this.notify();
    return {
      newXP: this.state.progress.xp,
      reason
    };
  }

  checkLevelUp() {
    const currentXP = this.state.progress.xp;
    const thresholds = GAMIFICATION.LEVEL_THRESHOLDS;
    let newLevel = 1;
    let newTitle = thresholds[0].title;

    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (currentXP >= thresholds[i].xp) {
        newLevel = thresholds[i].level;
        newTitle = thresholds[i].title;
        break;
      }
    }

    const previousLevel = this.state.progress.level;
    if (newLevel > previousLevel) {
      this.state.progress.level = newLevel;
      this.state.progress.levelTitle = newTitle;
      // Trigger level up event window
      window.dispatchEvent(new CustomEvent('cleansport:levelup', {
        detail: { level: newLevel, title: newTitle }
      }));
    }
  }

  completeLesson(lessonId) {
    if (!this.state.progress.completedLessons.includes(lessonId)) {
      this.state.progress.completedLessons.push(lessonId);
      this.addXP(GAMIFICATION.XP_REWARDS.LESSON_COMPLETE, 'Lesson Completed');
      this.notify();
    }
  }

  completeActivity(activityId) {
    if (!this.state.progress.completedActivities.includes(activityId)) {
      this.state.progress.completedActivities.push(activityId);
      this.addXP(GAMIFICATION.XP_REWARDS.ACTIVITY_COMPLETE, 'Activity Mastered');
      this.notify();
    }
  }

  recordQuizScore(quizId, score, maxScore) {
    const percent = Math.round((score / maxScore) * 100);
    this.state.progress.quizScores[quizId] = Math.max(
      this.state.progress.quizScores[quizId] || 0,
      percent
    );
    
    let xpEarned = score * GAMIFICATION.XP_REWARDS.QUIZ_QUESTION_CORRECT;
    if (percent === 100) {
      xpEarned += GAMIFICATION.XP_REWARDS.QUIZ_PERFECT_BONUS;
    }
    this.addXP(xpEarned, `Quiz Completed (${percent}%)`);
    this.notify();
  }

  unlockBadge(badgeId) {
    if (!this.state.progress.unlockedBadges.includes(badgeId)) {
      this.state.progress.unlockedBadges.push(badgeId);
      this.notify();
      window.dispatchEvent(new CustomEvent('cleansport:badgeunlocked', {
        detail: { badgeId }
      }));
    }
  }

  updateStreak() {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = this.state.progress.lastActiveDate;
    
    if (lastActive !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastActive === yesterdayStr) {
        this.state.progress.streak += 1;
      } else {
        this.state.progress.streak = 1;
      }
      this.state.progress.lastActiveDate = today;
      this.notify();
    }
  }
}

export const appState = new AppState();
