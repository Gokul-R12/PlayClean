import { appState } from '../core/state.js';
import { GAMIFICATION } from '../core/constants.js';

export const GamificationXP = {
  awardXP(amount, reason) {
    return appState.addXP(amount, reason);
  },

  getCurrentXP() {
    return appState.getProgress().xp;
  },

  getNextLevelThreshold() {
    const xp = this.getCurrentXP();
    const thresholds = GAMIFICATION.LEVEL_THRESHOLDS;
    for (let i = 0; i < thresholds.length; i++) {
      if (xp < thresholds[i].xp) {
        return thresholds[i];
      }
    }
    return { level: 7, xp: 5000, title: 'Clean Sport Champion' };
  },

  getProgressPercentage() {
    const xp = this.getCurrentXP();
    const thresholds = GAMIFICATION.LEVEL_THRESHOLDS;
    let prevXP = 0;
    let nextXP = thresholds[1].xp;

    for (let i = 0; i < thresholds.length; i++) {
      if (xp >= thresholds[i].xp) {
        prevXP = thresholds[i].xp;
        nextXP = thresholds[i + 1] ? thresholds[i + 1].xp : thresholds[i].xp + 1000;
      } else {
        break;
      }
    }

    const percentage = Math.min(100, Math.round(((xp - prevXP) / (nextXP - prevXP)) * 100));
    return {
      percentage,
      current: xp,
      nextXP,
      prevXP
    };
  }
};
