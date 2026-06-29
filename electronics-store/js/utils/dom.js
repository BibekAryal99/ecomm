import { sanitizeHTML } from './validators.js';

export function createElement(tag, attrs = {}, children = []) {
  const element = document.createElement(tag);

  if (attrs) {
    setAttributes(element, attrs);
  }

  if (typeof children === 'string') {
    element.textContent = children;
  } else if (Array.isArray(children)) {
    for (const child of children) {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        element.appendChild(child);
      }
    }
  } else if (children instanceof Node) {
    element.appendChild(children);
  }

  return element;
}

export function query(selector, context = document) {
  return context.querySelector(selector);
}

export function queryAll(selector, context = document) {
  return context.querySelectorAll(selector);
}

export function on(element, event, handler, options = {}) {
  if (!element) return;
  element.addEventListener(event, handler, options);
}

export function off(element, event, handler) {
  if (!element) return;
  element.removeEventListener(event, handler);
}

export function delegate(parent, selector, event, handler) {
  if (!parent) return;
  const wrappedHandler = (e) => {
    const target = e.target.closest(selector);
    if (target && parent.contains(target)) {
      handler.call(target, e, target);
    }
  };
  parent.addEventListener(event, wrappedHandler);
  return () => parent.removeEventListener(event, wrappedHandler);
}

export function insertAfter(newElement, referenceElement) {
  if (!newElement || !referenceElement) return;
  referenceElement.parentNode?.insertBefore(newElement, referenceElement.nextSibling);
}

export function removeElement(element) {
  if (!element) return;
  element.parentNode?.removeChild(element);
}

export function emptyElement(element) {
  if (!element) return;
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

export function show(element) {
  if (!element) return;
  if (element.hasAttribute('data-hidden')) {
    element.style.display = element.getAttribute('data-hidden');
    element.removeAttribute('data-hidden');
  } else {
    element.style.display = '';
  }
}

export function hide(element) {
  if (!element) return;
  if (element.style.display && element.style.display !== 'none') {
    element.setAttribute('data-hidden', element.style.display);
  } else {
    element.removeAttribute('data-hidden');
  }
  element.style.display = 'none';
}

export function toggleDisplay(element) {
  if (!element) return;
  const isHidden = window.getComputedStyle(element).display === 'none';
  if (isHidden) {
    show(element);
  } else {
    hide(element);
  }
}

export function hasClass(element, className) {
  if (!element) return false;
  return element.classList.contains(className);
}

export function addClass(element, className) {
  if (!element) return;
  const classNames = className.trim().split(/\s+/);
  element.classList.add(...classNames);
}

export function removeClass(element, className) {
  if (!element) return;
  const classNames = className.trim().split(/\s+/);
  element.classList.remove(...classNames);
}

export function toggleClass(element, className) {
  if (!element) return;
  element.classList.toggle(className);
}

export function setAttributes(element, attrs) {
  if (!element) return;
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'className') {
      element.className = value;
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(element.style, value);
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(element.dataset, value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      const event = key.slice(2).toLowerCase();
      element.addEventListener(event, value);
    } else if (value === true) {
      element.setAttribute(key, '');
    } else if (value === false || value === null || value === undefined) {
      element.removeAttribute(key);
    } else {
      element.setAttribute(key, String(value));
    }
  }
}

export function getData(element, key) {
  if (!element) return null;
  return element.dataset[key];
}

export function setData(element, key, value) {
  if (!element) return;
  element.dataset[key] = value;
}

export function getOffset(element) {
  if (!element) return { top: 0, left: 0, width: 0, height: 0 };
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom,
  };
}

export function getViewport() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    scrollY: window.scrollY,
    scrollX: window.scrollX,
  };
}

export function isInViewport(element, offset = 0) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  const vw = window.innerWidth || document.documentElement.clientWidth;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  return (
    rect.top + offset < vh &&
    rect.bottom - offset > 0 &&
    rect.left + offset < vw &&
    rect.right - offset > 0
  );
}

export function scrollTo(element, behavior = 'smooth') {
  if (!element) return;
  element.scrollIntoView({ behavior, block: 'start' });
}

export function smoothScrollTo(element) {
  scrollTo(element, 'smooth');
}

let bodyScrollLocked = false;
let originalBodyOverflow = '';
let originalBodyPosition = '';
let originalBodyWidth = '';
let originalBodyTop = '';
let scrollY = 0;

export function lockBodyScroll() {
  if (bodyScrollLocked) return;
  bodyScrollLocked = true;
  scrollY = window.scrollY;
  originalBodyOverflow = document.body.style.overflow;
  originalBodyPosition = document.body.style.position;
  originalBodyWidth = document.body.style.width;
  originalBodyTop = document.body.style.top;
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width = '100%';
  document.body.style.top = `-${scrollY}px`;
}

export function unlockBodyScroll() {
  if (!bodyScrollLocked) return;
  bodyScrollLocked = false;
  document.body.style.overflow = originalBodyOverflow;
  document.body.style.position = originalBodyPosition;
  document.body.style.width = originalBodyWidth;
  document.body.style.top = originalBodyTop;
  window.scrollTo(0, scrollY);
}

export function getFocusableElements(element) {
  if (!element) return [];
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ];
  return [...element.querySelectorAll(selectors.join(','))].filter(
    el => el.offsetParent !== null
  );
}

export function trapFocus(element) {
  if (!element) return () => {};
  const focusableElements = getFocusableElements(element);
  if (focusableElements.length === 0) return () => {};
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  const handler = (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  };

  document.addEventListener('keydown', handler);
  firstFocusable.focus();

  return () => document.removeEventListener('keydown', handler);
}

export function setInnerHTML(element, html) {
  if (!element) return;
  element.innerHTML = sanitizeHTML(html);
}

export function getClosest(element, selector) {
  if (!element) return null;
  return element.closest(selector);
}

export function matches(element, selector) {
  if (!element) return false;
  return element.matches(selector);
}

export function siblings(element) {
  if (!element?.parentNode) return [];
  return [...element.parentNode.children].filter(child => child !== element);
}

export function prev(element) {
  if (!element) return null;
  return element.previousElementSibling;
}

export function next(element) {
  if (!element) return null;
  return element.nextElementSibling;
}

export function parent(element, selector) {
  if (!element) return null;
  if (selector) {
    return element.closest(selector);
  }
  return element.parentElement;
}

export function append(element, ...children) {
  if (!element) return;
  for (const child of children) {
    if (child instanceof Node) {
      element.appendChild(child);
    } else if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    }
  }
}

export function prepend(element, ...children) {
  if (!element) return;
  const first = element.firstChild;
  for (const child of children) {
    if (child instanceof Node) {
      element.insertBefore(child, first);
    } else if (typeof child === 'string') {
      element.insertBefore(document.createTextNode(child), first);
    }
  }
}

export function replaceWith(oldElement, newElement) {
  if (!oldElement || !newElement) return;
  oldElement.parentNode?.replaceChild(newElement, oldElement);
}
