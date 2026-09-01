import { UIComponents } from './ui/components.js';

export function initApp(activePage = 'dashboard') {
  const navContainer = document.getElementById('navbar-container');
  if (navContainer) {
    navContainer.innerHTML = UIComponents.renderNavbar(activePage);
  }
}
