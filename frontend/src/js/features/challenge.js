import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { UIComponents } from '../ui/components.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp('dashboard');

  const user = appState.getUser();
  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('challenge-sport-badge').innerHTML = `${sport.icon} ${sport.name.toUpperCase()} CHALLENGE`;

  const mission = PersonalizationEngine.getDailyMission(user);
  document.getElementById('challenge-title').textContent = mission.title;
  document.getElementById('challenge-scenario').textContent = mission.scenario;

  const choices = [
    {
      id: 'opt-1',
      text: `Ingest the supplement immediately to recover faster for ${sport.name}.`,
      isCorrect: false,
      feedback: `RISKY! Under Strict Liability, consuming uncertified supplements can cause a 2 to 4 year ban in ${sport.name}.`
    },
    {
      id: 'opt-2',
      text: `Decline the unverified supplement and verify ingredients on Informed Sport or Global DRO.`,
      isCorrect: true,
      feedback: `EXCELLENT DECISION! You protected your clean sport record and maintained your streak!`
    }
  ];

  const optionsContainer = document.getElementById('challenge-options');
  optionsContainer.innerHTML = choices.map(c => `
    <button data-id="${c.id}" class="opt-btn w-full p-4 rounded-xl bg-graphite border border-ash-border hover:border-perf-orange text-left font-semibold text-warm-white transition-all text-sm">
      ${c.text}
    </button>
  `).join('');

  const feedback = document.getElementById('challenge-feedback');
  const btns = optionsContainer.querySelectorAll('.opt-btn');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const choice = choices.find(c => c.id === id);

      btns.forEach(b => b.classList.add('pointer-events-none'));

      if (choice.isCorrect) {
        btn.classList.add('border-success-green', 'bg-success-green/15');
        feedback.className = 'p-6 rounded-2xl bg-success-green/10 border-2 border-success-green text-success-green shadow-green-glow space-y-2';
        feedback.innerHTML = `
          <div class="font-extrabold text-base">✅ DAILY CHALLENGE COMPLETED! (+75 XP & STREAK BOOST)</div>
          <p class="text-warm-white text-sm">${choice.feedback}</p>
        `;
        appState.addXP(75, 'Daily Challenge Completed');
        appState.updateStreak();
        UIComponents.renderToast('Daily Challenge Completed! +75 XP!', 'lime');
      } else {
        btn.classList.add('border-danger-coral', 'bg-danger-coral/15');
        feedback.className = 'p-6 rounded-2xl bg-danger-coral/10 border-2 border-danger-coral text-danger-coral shadow-coral-glow space-y-2';
        feedback.innerHTML = `
          <div class="font-extrabold text-base">⚠️ RISKY CHOICE</div>
          <p class="text-warm-white text-sm">${choice.feedback}</p>
        `;
      }
      feedback.classList.remove('hidden');
    });
  });
});
