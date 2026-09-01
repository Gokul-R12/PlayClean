import { sportsData } from '../data/sports.js';

export const PersonalizationEngine = {
  getSportContext(sportId) {
    const found = sportsData.find(s => s.id.toLowerCase() === (sportId || 'cricket').toLowerCase());
    return found || sportsData[0];
  },

  formatText(text, sportId) {
    if (!text) return '';
    const sportObj = this.getSportContext(sportId);
    
    return text
      .replace(/\{sport\}/g, sportObj.name)
      .replace(/\{sport_scenario\}/g, sportObj.heroScenario)
      .replace(/\{sport_risk\}/g, sportObj.riskContext)
      .replace(/\{sport_category\}/g, sportObj.category);
  },

  getRecommendedLesson(user, progress, lessons) {
    const completed = progress.completedLessons || [];
    // Find first uncompleted lesson
    const nextLesson = lessons.find(l => !completed.includes(l.id));
    if (nextLesson) {
      return {
        lesson: nextLesson,
        reason: `Recommended next step for your ${user.sport || 'Cricket'} journey`
      };
    }
    // If all completed, return first for review
    return {
      lesson: lessons[0],
      reason: `Review core ${user.sport || 'Cricket'} anti-doping concepts`
    };
  },

  getDailyMission(user) {
    const sportObj = this.getSportContext(user.sport);
    return {
      title: `The ${sportObj.name} Supplement Decision`,
      sport: sportObj.name,
      icon: sportObj.icon,
      scenario: `You are preparing for ${sportObj.heroScenario.toLowerCase()} A teammate recommends a fast recovery formula. What is your clean sport decision?`,
      xpReward: 75,
      streakBonus: '+1 Day Streak'
    };
  }
};
