import { store } from '../state/Store.js';
import { storage } from '../storage/index.js';
import { THEMES } from '../utils/constants.js';

export class ThemeToggle {
  _button;
  _cycle;
  _currentTheme;

  constructor() {
    this._button = null;
    this._cycle = [THEMES.LIGHT, THEMES.DARK, THEMES.SYSTEM];
    this._currentTheme = this._getCurrentTheme();
  }

  render() {
    const theme = this._currentTheme;
    return `
      <button class="theme-toggle" aria-label="Switch to ${theme === THEMES.LIGHT ? 'dark' : theme === THEMES.DARK ? 'system' : 'light'} mode" data-theme-toggle>
        <span class="theme-toggle__icon">
          <svg class="theme-toggle__sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ${theme === THEMES.DARK ? 'hidden' : ''}>
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg class="theme-toggle__moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ${theme !== THEMES.DARK ? 'hidden' : ''}>
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
          <svg class="theme-toggle__system" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ${theme !== THEMES.SYSTEM ? 'hidden' : ''}>
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
        </span>
        <span class="theme-toggle__label sr-only">Theme: ${theme}</span>
      </button>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    container.innerHTML = this.render();
    this._button = container.querySelector('[data-theme-toggle]');
    this._attachEvent();
  }

  _attachEvent() {
    if (!this._button) return;
    this._button.addEventListener('click', () => this._cycleTheme());
  }

  _getCurrentTheme() {
    const stored = storage.getTheme();
    if (stored && Object.values(THEMES).includes(stored)) return stored;
    return THEMES.LIGHT;
  }

  _setTheme(theme) {
    this._currentTheme = theme;
    storage.setTheme(theme);
    store.setState('theme', theme);

    let appliedTheme = theme;
    if (theme === THEMES.SYSTEM) {
      appliedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT;
    }

    document.documentElement.setAttribute('data-theme', appliedTheme);

    if (appliedTheme === THEMES.DARK) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (this._button) {
      this._button.innerHTML = this.render();
      const nextTheme = this._getNextTheme();
      this._button.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
    }
  }

  _cycleTheme() {
    const next = this._getNextTheme();
    this._setTheme(next);
  }

  _getNextTheme() {
    const currentIndex = this._cycle.indexOf(this._currentTheme);
    return this._cycle[(currentIndex + 1) % this._cycle.length];
  }

  update() {
    this._currentTheme = this._getCurrentTheme();
    if (this._button) {
      this._button.innerHTML = this.render();
    }
  }
}

export default ThemeToggle;
