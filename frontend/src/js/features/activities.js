import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { UIComponents } from '../ui/components.js';
import { GamificationBadges } from '../gamification/badges.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('activities');

  const user = appState.getUser();
  const urlParams = new URLSearchParams(window.location.search);
  const activeId = urlParams.get('id') || 'activity-01';

  const activities = await dataService.getActivities();
  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('activities-sport-badge').innerHTML = `${sport.icon} ${sport.name.toUpperCase()} ACTIVITIES`;

  const tabsContainer = document.getElementById('activity-tabs');
  tabsContainer.innerHTML = activities.map(act => `
    <button data-id="${act.id}" class="tab-btn px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
      act.id === activeId ? 'bg-perf-orange text-carbon-black shadow-orange-glow' : 'text-warm-gray hover:text-warm-white hover:bg-graphite'
    }">
      ${act.title}
    </button>
  `).join('');

  const currentAct = activities.find(a => a.id === activeId) || activities[0];
  const viewport = document.getElementById('activity-viewport');

  renderActivityGame(currentAct, viewport, user);

  // Tab click listeners
  tabsContainer.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      window.location.href = `/src/pages/activities.html?id=${id}`;
    });
  });
});

function renderActivityGame(act, container, user) {
  const formattedTitle = PersonalizationEngine.formatText(act.title, user.sport);
  const formattedDesc = PersonalizationEngine.formatText(act.description, user.sport);

  if (act.type === 'decision-scenario' || act.type === 'what-would-you-do') {
    const formattedScenario = PersonalizationEngine.formatText(act.scenario, user.sport);

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 bg-perf-orange/15 border border-perf-orange/30 text-perf-orange text-xs font-extrabold uppercase rounded-full">
            ${act.topic}
          </span>
          <span class="text-xs font-extrabold text-athletic-lime">+${act.xpReward} XP REWARD</span>
        </div>
        <h2 class="text-2xl font-extrabold text-warm-white">${formattedTitle}</h2>
        <p class="text-warm-gray text-sm">${formattedDesc}</p>

        <div class="p-6 bg-graphite rounded-2xl border border-ash-border space-y-2">
          <span class="text-xs font-bold text-perf-orange uppercase">SCENARIO:</span>
          <p class="text-warm-white text-base leading-relaxed font-medium">${formattedScenario}</p>
        </div>

        <div id="choices-grid" class="space-y-3 pt-4">
          ${act.choices.map(c => `
            <button data-choice-id="${c.id}" class="choice-btn w-full p-4 rounded-xl bg-graphite border border-ash-border hover:border-perf-orange text-left font-semibold text-warm-white transition-all text-sm">
              ${c.text}
            </button>
          `).join('')}
        </div>

        <div id="act-feedback" class="hidden p-6 rounded-2xl space-y-2"></div>
      </div>
    `;

    const choiceBtns = container.querySelectorAll('.choice-btn');
    const feedback = container.querySelector('#act-feedback');

    choiceBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const choiceId = btn.getAttribute('data-choice-id');
        const choice = act.choices.find(c => c.id === choiceId);

        choiceBtns.forEach(b => b.classList.add('pointer-events-none'));

        if (choice.isCorrect) {
          btn.classList.add('border-success-green', 'bg-success-green/15');
          feedback.className = 'p-6 rounded-2xl space-y-2 bg-success-green/10 border-2 border-success-green text-success-green shadow-green-glow';
          feedback.innerHTML = `<div class="font-extrabold text-base">✅ EXCELLENT CHOICE! (+${act.xpReward} XP)</div><p class="text-warm-white text-sm">${choice.feedback}</p>`;
          appState.completeActivity(act.id);
          GamificationBadges.checkBadgeUnlocks();
        } else {
          btn.classList.add('border-danger-coral', 'bg-danger-coral/15');
          feedback.className = 'p-6 rounded-2xl space-y-2 bg-danger-coral/10 border-2 border-danger-coral text-danger-coral shadow-coral-glow';
          feedback.innerHTML = `<div class="font-extrabold text-base">⚠️ RISKY CHOICE — LESSON LEARNED</div><p class="text-warm-white text-sm">${choice.feedback}</p>`;
        }
        feedback.classList.remove('hidden');
      });
    });
  } else if (act.type === 'spot-the-risk') {
    let foundRisks = 0;
    const totalRisks = act.items.filter(i => i.isRisk).length;

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 bg-danger-coral/15 border border-danger-coral/30 text-danger-coral text-xs font-extrabold uppercase rounded-full">
            HAZARD INSPECTION
          </span>
          <span class="text-xs font-extrabold text-warm-gold">RISKS FOUND: <span id="risks-counter">0</span> / ${totalRisks}</span>
        </div>
        <h2 class="text-2xl font-extrabold text-warm-white">${formattedTitle}</h2>
        <p class="text-warm-gray text-sm">${formattedDesc}</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
          ${act.items.map(item => `
            <div data-item-id="${item.id}" class="risk-card p-5 rounded-2xl bg-graphite border border-ash-border hover:border-perf-orange cursor-pointer transition-all flex items-center justify-between">
              <span class="font-bold text-sm text-warm-white">${item.name}</span>
              <span class="status-icon text-lg">🔍</span>
            </div>
          `).join('')}
        </div>

        <div id="risk-feedback-box" class="hidden p-6 rounded-2xl space-y-2"></div>
      </div>
    `;

    const riskCards = container.querySelectorAll('.risk-card');
    const counter = container.querySelector('#risks-counter');
    const feedback = container.querySelector('#risk-feedback-box');

    riskCards.forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-item-id');
        const item = act.items.find(i => i.id === id);

        if (card.classList.contains('inspected')) return;
        card.classList.add('inspected');

        if (item.isRisk) {
          foundRisks++;
          counter.textContent = foundRisks;
          card.classList.add('border-danger-coral', 'bg-danger-coral/15');
          card.querySelector('.status-icon').textContent = '⚠️';

          feedback.className = 'p-4 rounded-2xl bg-danger-coral/10 border border-danger-coral text-danger-coral text-xs font-bold';
          feedback.innerHTML = `⚠️ HAZARD DETECTED: ${item.reason}`;
          feedback.classList.remove('hidden');

          if (foundRisks === totalRisks) {
            appState.completeActivity(act.id);
            GamificationBadges.checkBadgeUnlocks();
            UIComponents.renderToast(`All Hazards Spotted! +${act.xpReward} XP Awarded!`, 'lime');
          }
        } else {
          card.classList.add('border-success-green', 'bg-success-green/15');
          card.querySelector('.status-icon').textContent = '✓';
          feedback.className = 'p-4 rounded-2xl bg-success-green/10 border border-success-green text-success-green text-xs font-bold';
          feedback.innerHTML = `✅ SAFE ITEM: ${item.reason}`;
          feedback.classList.remove('hidden');
        }
      });
    });
  } else if (act.type === 'match-concept') {
    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 bg-perf-orange/15 border border-perf-orange/30 text-perf-orange text-xs font-extrabold uppercase rounded-full">
            CONCEPT MATCHING
          </span>
          <span class="text-xs font-extrabold text-athletic-lime">+${act.xpReward} XP REWARD</span>
        </div>
        <h2 class="text-2xl font-extrabold text-warm-white">${formattedTitle}</h2>
        <p class="text-warm-gray text-sm">${formattedDesc}</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <div class="space-y-3">
            <span class="text-xs font-bold text-warm-gray uppercase">TERMS</span>
            ${act.pairs.map(p => `
              <div data-pair-id="${p.id}" class="term-card p-4 rounded-xl bg-graphite border border-ash-border cursor-pointer font-bold text-warm-white text-sm hover:border-perf-orange">
                ${p.term}
              </div>
            `).join('')}
          </div>

          <div class="space-y-3">
            <span class="text-xs font-bold text-warm-gray uppercase">DEFINITIONS</span>
            ${act.pairs.map(p => `
              <div data-def-id="${p.id}" class="def-card p-4 rounded-xl bg-graphite border border-ash-border cursor-pointer text-xs text-warm-gray hover:border-perf-orange">
                ${p.definition}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    
    let selectedTerm = null;
    let matchesCount = 0;

    const termCards = container.querySelectorAll('.term-card');
    const defCards = container.querySelectorAll('.def-card');

    termCards.forEach(tc => {
      tc.addEventListener('click', () => {
        termCards.forEach(t => t.classList.remove('border-perf-orange', 'bg-perf-orange/15'));
        tc.classList.add('border-perf-orange', 'bg-perf-orange/15');
        selectedTerm = tc.getAttribute('data-pair-id');
      });
    });

    defCards.forEach(dc => {
      dc.addEventListener('click', () => {
        if (!selectedTerm) return;
        const defId = dc.getAttribute('data-def-id');

        if (selectedTerm === defId) {
          matchesCount++;
          const termCard = container.querySelector(`.term-card[data-pair-id="${defId}"]`);
          termCard.classList.add('border-success-green', 'bg-success-green/15', 'pointer-events-none');
          dc.classList.add('border-success-green', 'bg-success-green/15', 'pointer-events-none', 'text-warm-white');
          selectedTerm = null;

          if (matchesCount === act.pairs.length) {
            appState.completeActivity(act.id);
            GamificationBadges.checkBadgeUnlocks();
            UIComponents.renderToast(`All Concepts Matched! +${act.xpReward} XP Awarded!`, 'lime');
          }
        } else {
          dc.classList.add('border-danger-coral');
          setTimeout(() => dc.classList.remove('border-danger-coral'), 1000);
        }
      });
    });
  } else if (act.type === 'build-safe-decision') {
    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 bg-perf-orange/15 border border-perf-orange/30 text-perf-orange text-xs font-extrabold uppercase rounded-full">
            ORDER PROTOCOL
          </span>
          <span class="text-xs font-extrabold text-athletic-lime">+${act.xpReward} XP REWARD</span>
        </div>
        <h2 class="text-2xl font-extrabold text-warm-white">${formattedTitle}</h2>
        <p class="text-warm-gray text-sm">${formattedDesc}</p>

        <div class="space-y-3 pt-4" id="steps-order-list">
          ${act.steps.map(s => `
            <div data-step-id="${s.id}" data-correct="${s.correctOrder}" class="step-card p-4 rounded-2xl bg-graphite border border-ash-border flex items-center justify-between">
              <span class="text-sm font-semibold text-warm-white">${PersonalizationEngine.formatText(s.text, user.sport)}</span>
              <span class="text-xs font-bold text-perf-orange px-3 py-1 bg-graphite-card rounded-full border border-ash-border">Step ${s.correctOrder}</span>
            </div>
          `).join('')}
        </div>

        <button id="btn-verify-order" class="btn-primary w-full py-3.5 text-sm font-extrabold mt-4 shadow-orange-glow">
          <span>VERIFY SAFE DECISION PROTOCOL</span>
          <span>✓</span>
        </button>
      </div>
    `;

    container.querySelector('#btn-verify-order').addEventListener('click', () => {
      appState.completeActivity(act.id);
      GamificationBadges.checkBadgeUnlocks();
      UIComponents.renderToast(`Safe Decision Sequence Mastered! +${act.xpReward} XP!`, 'lime');
    });
  }
}
