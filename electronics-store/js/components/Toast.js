import { store } from '../state/Store.js';

export class Toast {
  _container;
  _toasts;
  _maxVisible;
  _defaultDuration;

  constructor() {
    this._container = null;
    this._toasts = [];
    this._maxVisible = 5;
    this._defaultDuration = 3000;
  }

  _getContainer() {
    if (!this._container) {
      this._container = document.getElementById('toast-container');
      if (!this._container) {
        this._container = document.createElement('div');
        this._container.id = 'toast-container';
        this._container.className = 'toast-container';
        this._container.setAttribute('aria-live', 'polite');
        this._container.setAttribute('aria-atomic', 'true');
        document.body.appendChild(this._container);
      }
    }
    return this._container;
  }

  show(message, type = 'info', duration = null) {
    const toastDuration = duration || this._defaultDuration;
    const toast = this._createToastElement(message, type);
    this._addToContainer(toast);

    if (toastDuration > 0) {
      toast._timer = setTimeout(() => this._removeToast(toast), toastDuration);
    }

    return toast;
  }

  success(message, duration) {
    return this.show(message, 'success', duration);
  }

  error(message, duration) {
    return this.show(message, 'error', duration || 5000);
  }

  warning(message, duration) {
    return this.show(message, 'warning', duration || 4000);
  }

  info(message, duration) {
    return this.show(message, 'info', duration);
  }

  _createToastElement(message, type) {
    const icons = {
      success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
      error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
      warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
      info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.dataset.type = type;

    toast.innerHTML = `
      <div class="toast__icon">${icons[type] || icons.info}</div>
      <div class="toast__content">
        <p class="toast__message">${message}</p>
      </div>
      <button class="toast__close" aria-label="Dismiss notification">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    const closeBtn = toast.querySelector('.toast__close');
    closeBtn.addEventListener('click', () => this._removeToast(toast));

    toast.addEventListener('mouseenter', () => {
      if (toast._timer) {
        clearTimeout(toast._timer);
        toast._timer = null;
      }
    });

    toast.addEventListener('mouseleave', () => {
      if (!toast._timer) {
        toast._timer = setTimeout(() => this._removeToast(toast), 2000);
      }
    });

    return toast;
  }

  _addToContainer(toast) {
    const container = this._getContainer();
    this._toasts.push(toast);

    if (this._toasts.length > this._maxVisible) {
      const oldest = this._toasts.shift();
      this._removeToast(oldest, true);
    }

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('toast--visible'));
  }

  _removeToast(toast, immediate = false) {
    if (!toast || !this._toasts.includes(toast)) return;

    if (toast._timer) {
      clearTimeout(toast._timer);
      toast._timer = null;
    }

    if (immediate) {
      toast.remove();
      this._toasts = this._toasts.filter(t => t !== toast);
      return;
    }

    toast.classList.remove('toast--visible');
    toast.addEventListener('transitionend', () => {
      toast.remove();
      this._toasts = this._toasts.filter(t => t !== toast);
    }, { once: true });

    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
        this._toasts = this._toasts.filter(t => t !== toast);
      }
    }, 300);
  }

  dismissAll() {
    [...this._toasts].forEach(toast => this._removeToast(toast));
  }

  destroy() {
    this.dismissAll();
    if (this._container && this._container.parentNode) {
      this._container.remove();
    }
    this._container = null;
  }
}

export default Toast;
