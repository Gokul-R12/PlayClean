import { initApp } from '../main.js';
import { dataService } from '../services/dataService.js';
import { appState } from '../core/state.js';

let selectedSport = null;

document.addEventListener('DOMContentLoaded', async () => {
  initApp('onboarding');

  const sportsGrid = document.getElementById('sports-grid');
  const btnNextStep1 = document.getElementById('btn-next-step-1');
  const step1Container = document.getElementById('step-1-container');
  const step2Container = document.getElementById('step-2-container');
  const stepNumber = document.getElementById('step-number');
  const onboardingTitle = document.getElementById('onboarding-title');
  const onboardingSubtitle = document.getElementById('onboarding-subtitle');
  const selectedSportIcon = document.getElementById('selected-sport-icon');
  const selectedSportName = document.getElementById('selected-sport-name');
  const btnChangeSport = document.getElementById('btn-change-sport');
  const btnCompleteOnboarding = document.getElementById('btn-complete-onboarding');

  // Load sports
  const sports = await dataService.getSports();

  // Render Sports Grid
  sportsGrid.innerHTML = sports.map(sport => `
    <div data-sport-id="${sport.id}" class="sport-card card-surface p-5 text-center cursor-pointer transition-all hover:border-perf-orange/50 flex flex-col items-center justify-center gap-3 group">
      <div class="w-14 h-14 rounded-2xl bg-graphite group-hover:bg-perf-orange/15 border border-ash-border group-hover:border-perf-orange/30 flex items-center justify-center text-3xl transition-all">
        ${sport.icon}
      </div>
      <div>
        <div class="font-extrabold text-warm-white text-base tracking-wide">${sport.name}</div>
        <div class="text-[11px] text-warm-gray">${sport.category}</div>
      </div>
    </div>
  `).join('');

  // Handle Sport Card Selection
  const sportCards = sportsGrid.querySelectorAll('.sport-card');
  sportCards.forEach(card => {
    card.addEventListener('click', () => {
      sportCards.forEach(c => {
        c.classList.remove('border-perf-orange', 'bg-perf-orange/10', 'shadow-orange-glow');
        c.classList.add('border-ash-border');
      });

      card.classList.remove('border-ash-border');
      card.classList.add('border-perf-orange', 'bg-perf-orange/10', 'shadow-orange-glow');
      
      const sportId = card.getAttribute('data-sport-id');
      selectedSport = sports.find(s => s.id === sportId);
      btnNextStep1.removeAttribute('disabled');
    });
  });

  // Step 1 -> Step 2
  btnNextStep1.addEventListener('click', () => {
    if (!selectedSport) return;
    
    step1Container.classList.add('hidden');
    step2Container.classList.remove('hidden');
    
    stepNumber.textContent = '2';
    onboardingTitle.textContent = 'PLAYER PROFILE';
    onboardingSubtitle.textContent = `Set up your profile to receive personalized ${selectedSport.name} anti-doping missions.`;
    
    selectedSportIcon.textContent = selectedSport.icon;
    selectedSportName.textContent = selectedSport.name;
  });

  // Change sport back to step 1
  btnChangeSport.addEventListener('click', () => {
    step2Container.classList.add('hidden');
    step1Container.classList.remove('hidden');
    
    stepNumber.textContent = '1';
    onboardingTitle.textContent = 'CHOOSE YOUR SPORT';
    onboardingSubtitle.textContent = 'Your anti-doping scenarios, quizzes, activities, and recommendations will adapt specifically to your sport discipline.';
  });

  // Experience level card radio toggles
  const expCards = document.querySelectorAll('.exp-card');
  expCards.forEach(card => {
    card.addEventListener('click', () => {
      expCards.forEach(c => {
        c.classList.remove('border-perf-orange', 'bg-perf-orange/10', 'active-exp');
        c.querySelector('.w-2\\.5').classList.remove('bg-perf-orange');
        c.querySelector('.w-2\\.5').classList.add('bg-transparent');
        c.querySelector('input').checked = false;
      });

      card.classList.add('border-perf-orange', 'bg-perf-orange/10', 'active-exp');
      card.querySelector('.w-2\\.5').classList.remove('bg-transparent');
      card.querySelector('.w-2\\.5').classList.add('bg-perf-orange');
      card.querySelector('input').checked = true;
    });
  });

  // Complete Onboarding & Save
  btnCompleteOnboarding.addEventListener('click', () => {
    const playerNameInput = document.getElementById('player-name');
    const name = playerNameInput.value.trim() || 'Champion Athlete';
    const selectedExpRadio = document.querySelector('input[name="exp-level"]:checked');
    const expLevel = selectedExpRadio ? selectedExpRadio.value : 'beginner';

    appState.setOnboarded(selectedSport.name, name, expLevel);
    window.location.href = '/src/pages/dashboard.html';
  });
});
