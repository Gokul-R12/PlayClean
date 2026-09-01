import { appState } from '../core/state.js';
import { badgesData } from '../data/badges.js';

export const GamificationBadges = {
  checkBadgeUnlocks() {
    const progress = appState.getProgress();
    const unlocked = progress.unlockedBadges || [];

    // Rule 1: Knowledge Seeker - 1 lesson completed
    if (progress.completedLessons.length >= 1 && !unlocked.includes('knowledge_seeker_01')) {
      appState.unlockBadge('knowledge_seeker_01');
    }

    // Rule 2: Clean Defender - 1 activity completed
    if (progress.completedActivities.length >= 1 && !unlocked.includes('clean_defender_02')) {
      appState.unlockBadge('clean_defender_02');
    }

    // Rule 3: Quiz Master - 100% quiz score
    const hasPerfectQuiz = Object.values(progress.quizScores || {}).some(score => score === 100);
    if (hasPerfectQuiz && !unlocked.includes('quiz_master_03')) {
      appState.unlockBadge('quiz_master_03');
    }

    // Rule 4: Consistent Champion - 5 day streak
    if (progress.streak >= 5 && !unlocked.includes('consistent_champion_04')) {
      appState.unlockBadge('consistent_champion_04');
    }

    // Rule 5: Clean Sport Champion - 5 lessons + Level 3
    if (progress.completedLessons.length >= 5 && progress.level >= 3 && !unlocked.includes('clean_sport_champion_05')) {
      appState.unlockBadge('clean_sport_champion_05');
    }
  },

  getAllBadges() {
    const unlocked = appState.getProgress().unlockedBadges || [];
    return badgesData.map(badge => ({
      ...badge,
      unlocked: unlocked.includes(badge.id)
    }));
  }
};
