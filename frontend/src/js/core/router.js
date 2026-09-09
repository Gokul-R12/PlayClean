const STACK_KEY = 'playclean_nav_stack';
const EXCLUDED_PAGES = ['dashboard', 'onboarding', 'landing', 'index', 'login', 'auth'];

export const Router = {
  navigateTo(path) {
    window.location.href = path;
  },

  getCurrentPage() {
    return window.location.pathname;
  },

  /**
   * Extracts clean page identifier from URL pathname (e.g. 'quiz', 'lesson', 'dashboard')
   */
  getCurrentPageId() {
    const path = window.location.pathname || '';
    const segments = path.split('/').filter(Boolean);
    const lastSegment = segments.pop() || '';
    const pageId = lastSegment.replace(/\.html$/i, '').toLowerCase();
    
    if (!pageId || pageId === 'index') {
      return 'landing';
    }
    return pageId;
  },

  /**
   * Determines if the current or specified page is an inner application page
   * that requires a back button.
   */
  isInnerPage(pageId = null) {
    const page = (pageId || this.getCurrentPageId()).toLowerCase();
    return !EXCLUDED_PAGES.includes(page);
  },

  /**
   * Records current page in sessionStorage stack to track internal application transitions.
   * Prevents duplicating identical consecutive entries on page refresh.
   */
  recordPageView() {
    try {
      const currentUrl = window.location.href;
      const currentPath = window.location.pathname;
      const stack = JSON.parse(sessionStorage.getItem(STACK_KEY) || '[]');
      
      const top = stack[stack.length - 1];
      if (top && top.path === currentPath) {
        // Update URL details in case query parameters changed
        stack[stack.length - 1] = { path: currentPath, url: currentUrl, time: Date.now() };
      } else {
        stack.push({ path: currentPath, url: currentUrl, time: Date.now() });
        if (stack.length > 30) {
          stack.shift();
        }
      }
      sessionStorage.setItem(STACK_KEY, JSON.stringify(stack));
    } catch (e) {
      console.warn('PlayClean Router: Unable to record session navigation', e);
    }
  },

  /**
   * Checks whether the user has a meaningful previous PlayClean page in history.
   */
  hasMeaningfulPreviousPage() {
    // 1. Check document.referrer
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        const isSameOrigin = refUrl.origin === window.location.origin;
        const isDifferentPage = refUrl.pathname !== window.location.pathname;
        const isAppPage = refUrl.pathname.includes('/pages/') || refUrl.pathname.includes('/src/');
        
        if (isSameOrigin && isDifferentPage && isAppPage) {
          return true;
        }
      } catch (e) {
        // Invalid referrer URL string
      }
    }

    // 2. Check internal sessionStorage stack
    try {
      const stack = JSON.parse(sessionStorage.getItem(STACK_KEY) || '[]');
      if (stack.length >= 2) {
        const prev = stack[stack.length - 2];
        if (prev && prev.path !== window.location.pathname) {
          return true;
        }
      }
    } catch (e) {}

    return false;
  },

  /**
   * Executes safe back navigation using browser history with dashboard fallback.
   * Dismisses any active modal first without triggering navigation.
   */
  goBack() {
    // 1. Check if any active modal or overlay is open
    const openModal = document.querySelector('[role="dialog"], .fixed.inset-0:not(.hidden)');
    if (openModal) {
      const closeBtn = openModal.querySelector('#close-levelup-btn, #close-badge-btn, [data-modal-close]');
      if (closeBtn) {
        closeBtn.click();
      } else {
        openModal.remove();
      }
      return;
    }

    // 2. Pop current page from navigation stack if present
    try {
      const stack = JSON.parse(sessionStorage.getItem(STACK_KEY) || '[]');
      if (stack.length > 0) {
        stack.pop();
        sessionStorage.setItem(STACK_KEY, JSON.stringify(stack));
      }
    } catch (e) {}

    // 3. If there is a meaningful previous page, use window.history.back()
    if (this.hasMeaningfulPreviousPage()) {
      let navigated = false;
      const cleanup = () => {
        navigated = true;
        clearTimeout(fallbackTimer);
      };

      const fallbackTimer = setTimeout(() => {
        if (!navigated && window.location.pathname !== '/src/pages/dashboard.html') {
          window.location.href = '/src/pages/dashboard.html';
        }
      }, 350);

      window.addEventListener('pagehide', cleanup, { once: true });
      window.addEventListener('beforeunload', cleanup, { once: true });

      window.history.back();
    } else {
      // 4. Safe fallback to Dashboard when no previous internal page exists
      window.location.href = '/src/pages/dashboard.html';
    }
  },

  /**
   * Initializes click listeners on the global back button and any [data-back-btn] elements.
   */
  setupBackNavigation() {
    const handleBackClick = (e) => {
      e.preventDefault();
      this.goBack();
    };

    // Attach to global navbar back button
    const globalBackBtn = document.getElementById('global-back-btn');
    if (globalBackBtn && !globalBackBtn.dataset.bound) {
      globalBackBtn.addEventListener('click', handleBackClick);
      globalBackBtn.dataset.bound = 'true';
    }

    // Attach to any in-page back controls
    const inPageBackBtns = document.querySelectorAll('[data-back-btn]');
    inPageBackBtns.forEach(btn => {
      if (!btn.dataset.bound) {
        btn.addEventListener('click', handleBackClick);
        btn.dataset.bound = 'true';
      }
    });
  }
};

export const initBackButton = () => Router.setupBackNavigation();
export const setupBackNavigation = () => Router.setupBackNavigation();
