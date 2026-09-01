import { UIComponents } from './components.js';

export const Notifications = {
  showToast(message, type = 'orange') {
    UIComponents.renderToast(message, type);
  }
};
