import { UIComponents } from './ui/components.js';
import { Router, initBackButton, setupBackNavigation } from './core/router.js';

export function initApp(activePage = 'dashboard', options = {}) {
  // Track internal page transitions for session navigation history
  Router.recordPageView();

  const navContainer = document.getElementById('navbar-container');
  if (navContainer) {
    navContainer.innerHTML = UIComponents.renderNavbar(activePage, options);
  }

  // Bind event listeners for global back button and in-page back controls
  Router.setupBackNavigation();
}

export { Router, initBackButton, setupBackNavigation };

