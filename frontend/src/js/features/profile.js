import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { GamificationBadges } from '../gamification/badges.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { Storage } from '../core/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('profile');

  const user = appState.getUser();
  const progress = appState.getProgress();
  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('profile-sport-pill').textContent = `${sport.icon} ${sport.name.toUpperCase()}`;
  document.getElementById('profile-level-pill').textContent = `LEVEL ${progress.level}`;
  document.getElementById('profile-name').textContent = user.name || 'Athlete Name';
  document.getElementById('profile-level-title').textContent = progress.levelTitle;

  document.getElementById('profile-xp').textContent = `${progress.xp} XP`;
  document.getElementById('profile-streak').textContent = `${progress.streak} DAYS`;
  document.getElementById('profile-lessons').textContent = `${(progress.completedLessons || []).length}`;

  // Badges showcase
  const allBadges = GamificationBadges.getAllBadges();
  document.getElementById('profile-badges-count').textContent = `${allBadges.filter(b => b.unlocked).length} / ${allBadges.length}`;

  const badgesGrid = document.getElementById('badges-showcase-grid');
  badgesGrid.innerHTML = allBadges.map(b => `
    <div class="card-surface p-5 space-y-3 ${
      b.unlocked ? 'border-warm-gold shadow-gold-glow bg-graphite' : 'opacity-50 border-ash-border grayscale'
    }">
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-2xl ${b.unlocked ? 'bg-warm-gold/15 border border-warm-gold/40 text-warm-gold' : 'bg-graphite border border-ash-border text-warm-gray'} flex items-center justify-center text-2xl font-bold">
          ${b.icon}
        </div>
        <div>
          <div class="font-extrabold text-warm-white text-base">${b.name}</div>
          <div class="text-[11px] ${b.unlocked ? 'text-warm-gold font-bold' : 'text-warm-gray'}">${b.unlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}</div>
        </div>
      </div>
      <p class="text-warm-gray text-xs leading-relaxed">${b.description}</p>
      <div class="text-[11px] font-bold text-warm-gray border-t border-ash-border pt-2">Req: ${b.requirement}</div>
    </div>
  `).join('');

  // Render Sports Switcher Grid
  const sports = await dataService.getSports();
  const sportsGrid = document.getElementById('profile-sports-grid');
  sportsGrid.innerHTML = sports.map(s => {
    const isSelected = s.name.toLowerCase() === (user.sport || 'cricket').toLowerCase();
    return `
      <div data-sport-name="${s.name}" class="sport-switch-card card-surface p-3 text-center cursor-pointer transition-all flex flex-col items-center gap-1.5 ${
        isSelected ? 'border-perf-orange bg-perf-orange/15 shadow-orange-glow' : 'hover:border-perf-orange/50'
      }">
        <span class="text-2xl">${s.icon}</span>
        <span class="font-bold text-xs text-warm-white">${s.name}</span>
      </div>
    `;
  }).join('');

  sportsGrid.querySelectorAll('.sport-switch-card').forEach(card => {
    card.addEventListener('click', () => {
      const sportName = card.getAttribute('data-sport-name');
      appState.updateUser({ sport: sportName });
      window.location.reload();
    });
  });

  // Reset state handler
  document.getElementById('btn-reset-state').addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all prototype progress and return to onboarding?')) {
      Storage.resetState();
      window.location.href = '/src/pages/onboarding.html';
    }
  });
});
