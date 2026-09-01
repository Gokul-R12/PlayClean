export const UIModals = {
  showLevelUpModal(level, title) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-carbon-black/85 backdrop-blur-md transition-opacity duration-300';
    modal.innerHTML = `
      <div class="relative w-full max-w-md bg-graphite-card border-2 border-warm-gold rounded-3xl p-8 shadow-gold-glow text-center transform scale-90 opacity-0 transition-all duration-300">
        <div class="w-20 h-20 mx-auto -mt-16 rounded-full bg-gradient-to-br from-warm-gold to-yellow-600 flex items-center justify-center text-4xl shadow-gold-glow border-4 border-carbon-black">
          🏆
        </div>

        <span class="inline-block mt-4 px-3 py-1 bg-warm-gold/15 border border-warm-gold/30 text-warm-gold font-extrabold text-xs tracking-widest uppercase rounded-full">
          LEVEL UP!
        </span>

        <h2 class="text-3xl font-extrabold text-warm-white mt-3">LEVEL ${level} UNLOCKED</h2>
        <p class="text-athletic-lime font-bold text-lg mt-1">${title}</p>
        <p class="text-warm-gray text-sm mt-3">You are setting the benchmark for clean sport integrity!</p>

        <button id="close-levelup-btn" class="btn-primary w-full mt-6 py-3 font-extrabold text-base">
          <span>CONTINUE JOURNEY</span>
          <span>⚡</span>
        </button>
      </div>
    `;

    document.body.appendChild(modal);
    const card = modal.querySelector('div');

    setTimeout(() => {
      card.classList.remove('scale-90', 'opacity-0');
      card.classList.add('scale-100', 'opacity-100');
    }, 10);

    modal.querySelector('#close-levelup-btn').addEventListener('click', () => {
      card.classList.add('scale-90', 'opacity-0');
      setTimeout(() => modal.remove(), 300);
    });
  },

  showBadgeModal(badge) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-carbon-black/85 backdrop-blur-md transition-opacity duration-300';
    modal.innerHTML = `
      <div class="relative w-full max-w-md bg-graphite-card border-2 border-athletic-lime rounded-3xl p-8 shadow-lime-glow text-center transform scale-90 opacity-0 transition-all duration-300">
        <div class="w-20 h-20 mx-auto -mt-16 rounded-full bg-gradient-to-br from-athletic-lime to-lime-600 flex items-center justify-center text-4xl shadow-lime-glow border-4 border-carbon-black text-carbon-black">
          ${badge.icon || '🎖️'}
        </div>

        <span class="inline-block mt-4 px-3 py-1 bg-athletic-lime/15 border border-athletic-lime/30 text-athletic-lime font-extrabold text-xs tracking-widest uppercase rounded-full">
          BADGE UNLOCKED!
        </span>

        <h2 class="text-2xl font-extrabold text-warm-white mt-3">${badge.name}</h2>
        <p class="text-warm-gray text-sm mt-2">${badge.description}</p>

        <button id="close-badge-btn" class="btn-primary w-full mt-6 py-3 font-extrabold text-base bg-athletic-lime text-carbon-black hover:bg-lime-400">
          <span>COLLECT BADGE</span>
          <span>✨</span>
        </button>
      </div>
    `;

    document.body.appendChild(modal);
    const card = modal.querySelector('div');

    setTimeout(() => {
      card.classList.remove('scale-90', 'opacity-0');
      card.classList.add('scale-100', 'opacity-100');
    }, 10);

    modal.querySelector('#close-badge-btn').addEventListener('click', () => {
      card.classList.add('scale-90', 'opacity-0');
      setTimeout(() => modal.remove(), 300);
    });
  }
};

window.addEventListener('cleansport:levelup', (e) => {
  UIModals.showLevelUpModal(e.detail.level, e.detail.title);
});
