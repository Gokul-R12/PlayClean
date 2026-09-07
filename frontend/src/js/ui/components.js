import { appState } from '../core/state.js';
import { GamificationXP } from '../gamification/xp.js';
import { GamificationStreak } from '../gamification/streak.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { Router } from '../core/router.js';

export const UIComponents = {
  renderNavbar(activePage = 'dashboard', options = {}) {
    const user = appState.getUser();
    const progress = appState.getProgress();
    const streak = GamificationStreak.getStreak();
    const sport = PersonalizationEngine.getSportContext(user.sport);
    const showBack = options.showBack !== undefined ? options.showBack : Router.isInnerPage();

    const navLinks = [
      { id: 'dashboard', label: 'Dashboard', path: '/src/pages/dashboard.html', icon: '🏠' },
      { id: 'learn', label: 'Learn', path: '/src/pages/learn.html', icon: '📚' },
      { id: 'activities', label: 'Activities', path: '/src/pages/activities.html', icon: '🎯' },
      { id: 'progress', label: 'Progress', path: '/src/pages/progress.html', icon: '📊' },
      { id: 'scanner', label: 'Check Product', path: '/src/pages/scanner.html', icon: '🔍' },
      { id: 'profile', label: 'Profile', path: '/src/pages/profile.html', icon: '👤' },
    ];

    const desktopLinksHtml = navLinks.map(link => {
      const isActive = link.id === activePage;
      return `
        <a href="${link.path}" class="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all ${
          isActive 
            ? 'bg-perf-orange/15 text-perf-orange border border-perf-orange/30 shadow-sm' 
            : 'text-warm-gray hover:text-warm-white hover:bg-graphite-card'
        }">
          <span>${link.icon}</span>
          <span>${link.label}</span>
        </a>
      `;
    }).join('');

    const mobileLinksHtml = navLinks.map(link => {
      const isActive = link.id === activePage;
      return `
        <a href="${link.path}" class="flex flex-col items-center gap-1 text-xs font-bold py-2 px-3 ${
          isActive ? 'text-perf-orange' : 'text-warm-gray hover:text-warm-white'
        }">
          <span class="text-lg">${link.icon}</span>
          <span>${link.label}</span>
        </a>
      `;
    }).join('');

    return `
      <!-- Desktop Header Navbar -->
      <header class="sticky top-0 z-40 bg-carbon-black/90 backdrop-blur-md border-b border-ash-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16">
            <!-- Brand Logo & Back Navigation Area -->
            <div class="flex items-center gap-3">
              ${showBack ? `
                <button 
                  id="global-back-btn" 
                  type="button" 
                  aria-label="Go back" 
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-warm-gray hover:text-warm-white bg-graphite/80 hover:bg-graphite border border-ash-border hover:border-perf-orange/40 transition-all min-h-[44px] min-w-[44px] cursor-pointer select-none"
                >
                  <span class="text-sm leading-none font-bold">←</span>
                  <span>Back</span>
                </button>
              ` : ''}

              <!-- Brand Logo -->
              <a href="${user.onboarded ? '/src/pages/dashboard.html' : '/index.html'}" class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-perf-orange to-orange-600 flex items-center justify-center font-extrabold text-carbon-black text-xl shadow-orange-glow shrink-0">
                  ⚡
                </div>
                <div class="flex flex-col">
                  <span class="font-extrabold text-lg tracking-wider text-warm-white">CLEAN<span class="text-perf-orange">SPORT</span></span>
                  <span class="text-[10px] text-warm-gray uppercase tracking-widest -mt-1 hidden sm:block">Play Smart. Play Clean.</span>
                </div>
              </a>
            </div>

            <!-- Desktop Nav Links -->
            <nav class="hidden md:flex items-center gap-1">
              ${desktopLinksHtml}
            </nav>

            <!-- Player Status Quick Bar -->
            ${user.onboarded ? `
              <div class="flex items-center gap-3">
                <!-- Streak Pill (Warm Gold) -->
                <div class="hidden sm:flex items-center gap-1.5 bg-graphite border border-ash-border px-3 py-1.5 rounded-xl text-xs font-extrabold text-warm-gold" title="${GamificationStreak.getMotivationalMessage(streak)}">
                  <span>🔥</span>
                  <span>${streak} DAYS</span>
                </div>

                <!-- XP Pill (Athletic Lime) -->
                <div class="flex items-center gap-2 bg-graphite border border-ash-border px-3 py-1.5 rounded-xl text-xs font-extrabold text-athletic-lime">
                  <span>⚡</span>
                  <span>${progress.xp} XP</span>
                </div>

                <!-- Sport Pill -->
                <a href="/src/pages/profile.html" class="flex items-center gap-2 bg-graphite-card border border-perf-orange/20 px-3 py-1.5 rounded-xl text-xs font-extrabold text-warm-white hover:border-perf-orange transition-colors">
                  <span>${sport.icon}</span>
                  <span class="hidden sm:inline">${sport.name}</span>
                </a>
              </div>
            ` : `
              <a href="/src/pages/onboarding.html" class="btn-primary text-xs py-2 px-4">
                <span>Start Journey</span>
                <span>→</span>
              </a>
            `}
          </div>
        </div>
      </header>

      <!-- Mobile Bottom Navigation Bar -->
      <div class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-graphite/95 backdrop-blur-lg border-t border-ash-border px-2">
        <div class="flex items-center justify-around">
          ${mobileLinksHtml}
        </div>
      </div>
    `;
  },

  renderToast(message, type = 'orange') {
    const toast = document.createElement('div');
    const borderClass = type === 'lime' ? 'border-athletic-lime text-athletic-lime' : type === 'gold' ? 'border-warm-gold text-warm-gold' : type === 'green' ? 'border-success-green text-success-green' : type === 'coral' ? 'border-danger-coral text-danger-coral' : 'border-perf-orange text-perf-orange';
    
    toast.className = `fixed bottom-20 right-4 z-50 bg-graphite-card border ${borderClass} px-5 py-3 rounded-2xl shadow-card-dark flex items-center gap-3 transition-all duration-300 transform translate-y-10 opacity-0`;
    toast.innerHTML = `
      <span class="text-xl">${type === 'green' || type === 'lime' ? '✅' : type === 'coral' ? '⚠️' : '⚡'}</span>
      <span class="font-extrabold text-sm text-warm-white">${message}</span>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-10', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('translate-y-10', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
};
