export const Router = {
  navigateTo(path) {
    window.location.href = path;
  },

  getCurrentPage() {
    return window.location.pathname;
  }
};
