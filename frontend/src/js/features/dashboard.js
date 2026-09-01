import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { GamificationXP } from '../gamification/xp.js';
import { GamificationStreak } from '../gamification/streak.js';
import { GamificationBadges } from '../gamification/badges.js';
import { PersonalizationEngine } from '../personalization/personalization.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('dashboard');

  const user = appState.getUser();
  const progress = appState.getProgress();

  // If not onboarded, redirect to onboarding
  if (!user.onboarded) {
    window.location.href = '/src/pages/onboarding.html';
    return;
  }

  // Check badges unlock
  GamificationBadges.checkBadgeUnlocks();

  const sportContext = PersonalizationEngine.getSportContext(user.sport);

  // Render Header Greeting
  document.getElementById('player-sport-badge').innerHTML = `${sportContext.icon} ${sportContext.name.toUpperCase()} ATHLETE`;
  document.getElementById('player-level-badge').textContent = `LEVEL ${progress.level}`;
  document.getElementById('player-name-display').textContent = user.name || 'Athlete';
  document.getElementById('player-journey-subtitle').textContent = `Your ${sportContext.name} Clean-Sport Journey • ${user.experienceLevel.toUpperCase()} LEVEL`;

  // Render XP Progress Card
  const xpInfo = GamificationXP.getProgressPercentage();
  document.getElementById('xp-level-title').textContent = progress.levelTitle;
  document.getElementById('xp-current-display').textContent = xpInfo.current;
  document.getElementById('xp-next-display').textContent = xpInfo.nextXP;
  document.getElementById('xp-percent-display').textContent = `${xpInfo.percentage}%`;
  document.getElementById('xp-progress-bar').style.width = `${xpInfo.percentage}%`;

  // Render Streak
  const streak = GamificationStreak.getStreak();
  document.getElementById('streak-count-display').textContent = streak;
  document.getElementById('streak-motivation').textContent = GamificationStreak.getMotivationalMessage(streak);

  // Render Badges Row
  const allBadges = GamificationBadges.getAllBadges();
  const dashboardBadgesRow = document.getElementById('dashboard-badges-row');
  dashboardBadgesRow.innerHTML = allBadges.map(b => `
    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${
      b.unlocked ? 'bg-warm-gold/15 border border-warm-gold/40 text-warm-gold shadow-gold-glow' : 'bg-graphite border border-ash-border text-warm-gray opacity-40'
    }" title="${b.name}: ${b.description}">
      ${b.icon}
    </div>
  `).join('');

  // Render Today's Mission
  const mission = PersonalizationEngine.getDailyMission(user);
  document.getElementById('mission-title').textContent = mission.title;
  document.getElementById('mission-scenario').textContent = mission.scenario;

  // Render Recommended Lesson
  const lessons = await dataService.getLessons();
  const rec = PersonalizationEngine.getRecommendedLesson(user, progress, lessons);
  document.getElementById('rec-lesson-title').textContent = rec.lesson.title;
  document.getElementById('rec-lesson-summary').textContent = PersonalizationEngine.formatText(rec.lesson.summary, user.sport);
  document.getElementById('btn-open-rec-lesson').href = `/src/pages/lesson.html?id=${rec.lesson.id}`;

  // Render Activities Launcher Grid
  const activities = await dataService.getActivities();
  const launcherGrid = document.getElementById('activities-launcher-grid');
  launcherGrid.innerHTML = activities.slice(0, 4).map(act => {
    const isDone = (progress.completedActivities || []).includes(act.id);
    return `
      <a href="/src/pages/activities.html?id=${act.id}" class="card-surface p-4 flex items-center justify-between hover:border-perf-orange transition-all">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl ${isDone ? 'bg-athletic-lime/15 border border-athletic-lime/30 text-athletic-lime' : 'bg-perf-orange/15 border border-perf-orange/30 text-perf-orange'} flex items-center justify-center font-bold text-lg">
            ${isDone ? '✓' : '🎯'}
          </div>
          <div>
            <div class="font-bold text-warm-white text-sm">${act.title}</div>
            <div class="text-[11px] text-warm-gray">${act.topic} • +${act.xpReward} XP</div>
          </div>
        </div>
        <span class="text-warm-gray text-sm">→</span>
      </a>
    `;
  }).join('');
});
