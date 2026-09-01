import { initApp } from '../main.js';
import { initHeroScene } from '../three/heroScene.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp('landing');
  initHeroScene('hero-3d-canvas');
});
