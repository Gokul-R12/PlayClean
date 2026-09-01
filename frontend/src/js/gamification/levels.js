import { appState } from '../core/state.js';
import { GAMIFICATION } from '../core/constants.js';

export const GamificationLevels = {
  getCurrentLevel() {
    const progress = appState.getProgress();
    return {
      level: progress.level,
      title: progress.levelTitle
    };
  },

  getLevelInfo(levelNumber) {
    return GAMIFICATION.LEVEL_THRESHOLDS.find(l => l.level === levelNumber) || GAMIFICATION.LEVEL_THRESHOLDS[0];
  }
};
