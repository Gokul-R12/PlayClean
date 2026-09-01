export const UIAnimations = {
  fadeIn(element) {
    if (!element) return;
    element.style.opacity = 0;
    element.classList.remove('hidden');
    setTimeout(() => {
      element.style.transition = 'opacity 0.3s ease-in-out';
      element.style.opacity = 1;
    }, 10);
  }
};
