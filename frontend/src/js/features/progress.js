import Chart from 'chart.js/auto';
import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { PersonalizationEngine } from '../personalization/personalization.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('progress');

  const user = appState.getUser();
  const progress = appState.getProgress();
  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('progress-sport-badge').innerHTML = `${sport.icon} ${sport.name.toUpperCase()} ANALYTICS`;
  document.getElementById('progress-total-xp').textContent = `${progress.xp} XP`;
  document.getElementById('progress-modules-done').textContent = `${(progress.completedLessons || []).length} / 8`;

  // Render Radar Chart for Category Mastery (Performance Orange & Athletic Lime)
  const radarCtx = document.getElementById('mastery-radar-chart');
  if (radarCtx) {
    const completedCount = (progress.completedLessons || []).length;
    const baseScore = Math.min(100, Math.max(20, completedCount * 15));

    new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: ['Ethics & Rules', 'Supplements', 'Substances', 'Medical & TUE', 'Testing', 'Responsibility'],
        datasets: [{
          label: 'Mastery Level %',
          data: [
            baseScore + 10,
            baseScore > 30 ? baseScore : 25,
            baseScore > 40 ? baseScore - 5 : 20,
            baseScore > 50 ? baseScore : 30,
            baseScore > 60 ? baseScore + 5 : 15,
            baseScore + 15
          ],
          backgroundColor: 'rgba(255, 107, 44, 0.2)',
          borderColor: '#FF6B2C',
          pointBackgroundColor: '#B8F34A',
          pointBorderColor: '#0B0D0C',
          pointHoverBackgroundColor: '#0B0D0C',
          pointHoverBorderColor: '#B8F34A'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: '#2A2E2A' },
            grid: { color: '#2A2E2A' },
            pointLabels: { color: '#A8AAA2', font: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' } },
            ticks: { display: false, backdropColor: 'transparent' },
            min: 0,
            max: 100
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // Render Bar Chart for Quiz History (Athletic Lime)
  const barCtx = document.getElementById('quiz-bar-chart');
  if (barCtx) {
    const scores = progress.quizScores || {};
    const labels = Object.keys(scores).map(k => k.replace('quiz-lesson-', 'Module '));
    const dataValues = Object.values(scores);

    new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['Module 01', 'Module 02', 'Module 03'],
        datasets: [{
          label: 'Quiz Score %',
          data: dataValues.length ? dataValues : [100, 67, 100],
          backgroundColor: '#B8F34A',
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#A8AAA2', font: { family: 'Plus Jakarta Sans', weight: 'bold' } }
          },
          y: {
            grid: { color: '#2A2E2A' },
            ticks: { color: '#A8AAA2', font: { family: 'Plus Jakarta Sans' } },
            min: 0,
            max: 100
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // History Records
  const lessons = await dataService.getLessons();
  const historyContainer = document.getElementById('history-log-container');
  const completedIds = progress.completedLessons || [];

  if (completedIds.length === 0) {
    historyContainer.innerHTML = `
      <div class="text-center py-6 text-warm-gray text-sm">
        No completed modules yet. Start your first lesson to record your anti-doping milestones!
      </div>
    `;
  } else {
    historyContainer.innerHTML = lessons.filter(l => completedIds.includes(l.id)).map(l => `
      <div class="p-4 bg-graphite-card rounded-2xl border border-ash-border flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="text-athletic-lime text-xl font-bold">✓</span>
          <div>
            <div class="font-bold text-warm-white text-sm">${l.title}</div>
            <div class="text-xs text-warm-gray">${l.category} • Completed</div>
          </div>
        </div>
        <span class="text-xs font-bold text-athletic-lime">+${l.xpReward} XP</span>
      </div>
    `).join('');
  }
});
