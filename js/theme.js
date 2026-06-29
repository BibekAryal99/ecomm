import { storage } from './storage.js';

const html = document.documentElement;

export function initTheme() {
  const saved = storage.getTheme();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);
}

export function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  storage.setTheme(theme);
}

export function toggleTheme() {
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

export function getCurrentTheme() {
  return html.getAttribute('data-theme') || 'dark';
}
