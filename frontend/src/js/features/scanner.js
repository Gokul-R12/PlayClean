import { initApp } from '../main.js';
import { dataService } from '../services/dataService.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('scanner');

  const searchInput = document.getElementById('scanner-search-input');
  const resultsContainer = document.getElementById('scanner-results-container');
  const chipBtns = document.querySelectorAll('.chip-btn');

  async function performSearch(query) {
    if (!query) {
      const all = await dataService.searchProducts('');
      renderResults(all);
      return;
    }
    const results = await dataService.searchProducts(query);
    renderResults(results);
  }

  function renderResults(products) {
    if (!products || products.length === 0) {
      resultsContainer.innerHTML = `
        <div class="card-surface p-8 text-center text-warm-gray space-y-2">
          <span class="text-3xl">❓</span>
          <div class="font-bold text-warm-white">No products found matching your search</div>
          <p class="text-xs">Always verify unknown ingredients with your team doctor before use.</p>
        </div>
      `;
      return;
    }

    resultsContainer.innerHTML = products.map(prod => {
      let badgeClass = 'bg-success-green/15 text-success-green border-success-green/30';
      let borderClass = 'hover:border-success-green';
      let icon = '✅';

      if (prod.status === 'PROHIBITED') {
        badgeClass = 'bg-danger-coral/15 text-danger-coral border-danger-coral/30';
        borderClass = 'hover:border-danger-coral';
        icon = '⛔';
      } else if (prod.status === 'CAUTION') {
        badgeClass = 'bg-warm-gold/15 text-warm-gold border-warm-gold/30';
        borderClass = 'hover:border-warm-gold';
        icon = '⚠️';
      }

      return `
        <div class="card-surface p-6 space-y-4 ${borderClass} transition-all">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span class="text-xs font-bold text-warm-gray uppercase tracking-wider">${prod.category}</span>
              <h3 class="text-xl font-extrabold text-warm-white">${prod.name}</h3>
            </div>
            <span class="px-3 py-1 border font-extrabold text-xs tracking-wider uppercase rounded-full self-start sm:self-auto flex items-center gap-1.5 ${badgeClass}">
              <span>${icon}</span>
              <span>${prod.status}</span>
            </span>
          </div>

          <div class="p-4 bg-graphite rounded-2xl space-y-2 border border-ash-border text-xs">
            <div><strong class="text-warm-white">Active Substances:</strong> <span class="text-warm-gray">${prod.substance}</span></div>
            <div><strong class="text-warm-white">Batch Certification:</strong> <span class="text-warm-gold font-semibold">${prod.badge}</span></div>
            <div><strong class="text-warm-white">Analysis Breakdown:</strong> <span class="text-warm-gray">${prod.explanation}</span></div>
          </div>

          <div class="text-xs font-bold text-warm-white flex items-center gap-2">
            <span>💡</span>
            <span>Recommendation: ${prod.recommendation}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Initial render
  performSearch('');

  searchInput.addEventListener('input', (e) => {
    performSearch(e.target.value);
  });

  chipBtns.forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.textContent.trim();
      searchInput.value = text;
      performSearch(text);
    });
  });
});
