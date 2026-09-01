import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { PersonalizationEngine } from '../personalization/personalization.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('learn');

  const user = appState.getUser();
  const progress = appState.getProgress();
  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('learn-sport-badge').innerHTML = `${sport.icon} ${sport.name.toUpperCase()} LEARNING JOURNEY`;

  const lessons = await dataService.getLessons();
  const completed = progress.completedLessons || [];

  const pathContainer = document.getElementById('learning-path-container');

  pathContainer.innerHTML = lessons.map((lesson, idx) => {
    const isCompleted = completed.includes(lesson.id);
    const isUnlocked = idx === 0 || completed.includes(lessons[idx - 1].id);
    const isNext = !isCompleted && isUnlocked;

    let statusBadge = '';
    let cardBorder = 'border-ash-border';
    let iconBg = 'bg-graphite text-warm-gray';

    if (isCompleted) {
      statusBadge = `<span class="px-3 py-1 bg-athletic-lime/15 border border-athletic-lime/30 text-athletic-lime text-xs font-extrabold rounded-full">✓ COMPLETED (+${lesson.xpReward} XP)</span>`;
      cardBorder = 'border-athletic-lime/40';
      iconBg = 'bg-athletic-lime text-carbon-black font-extrabold';
    } else if (isNext) {
      statusBadge = `<span class="px-3 py-1 bg-perf-orange/15 border border-perf-orange/30 text-perf-orange text-xs font-extrabold rounded-full animate-pulse">+${lesson.xpReward} XP • IN PROGRESS</span>`;
      cardBorder = 'border-perf-orange shadow-orange-glow';
      iconBg = 'bg-perf-orange text-carbon-black font-extrabold';
    } else {
      statusBadge = `<span class="px-3 py-1 bg-graphite border border-ash-border text-warm-gray text-xs font-extrabold rounded-full">🔒 LOCKED</span>`;
    }

    const formattedSummary = PersonalizationEngine.formatText(lesson.summary, user.sport);

    return `
      <div class="relative flex items-center gap-6 sm:justify-between group">
        <!-- Center Timeline Node Badge -->
        <div class="relative z-10 w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center text-lg font-bold shadow-md shrink-0">
          ${isCompleted ? '✓' : lesson.number}
        </div>

        <!-- Lesson Card -->
        <div class="card-surface p-6 ${cardBorder} flex-grow hover:border-perf-orange transition-all">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div class="text-xs font-bold text-warm-gray uppercase tracking-wider">${lesson.category} • ${lesson.duration}</div>
            <div>${statusBadge}</div>
          </div>

          <h3 class="text-xl font-extrabold text-warm-white group-hover:text-perf-orange transition-colors">${lesson.title}</h3>
          <p class="text-warm-gray text-sm mt-2 leading-relaxed">${formattedSummary}</p>

          <div class="mt-6 flex items-center justify-between pt-4 border-t border-ash-border">
            <span class="text-xs font-bold text-perf-orange">Reward: +${lesson.xpReward} XP</span>
            ${isUnlocked ? `
              <a href="/src/pages/lesson.html?id=${lesson.id}" class="btn-primary text-xs py-2 px-5">
                <span>${isCompleted ? 'REVIEW MODULE' : 'START MODULE'}</span>
                <span>→</span>
              </a>
            ` : `
              <span class="text-xs text-warm-gray font-bold cursor-not-allowed">Complete previous module to unlock</span>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');
});
