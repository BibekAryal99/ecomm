import { storageManager } from '../storage/index.js';
import { APP_NAME } from './constants.js';

const ANALYTICS_STORAGE_KEY = 'analytics_events';
const FLUSH_INTERVAL = 30000;

class Analytics {
  #eventQueue;
  #flushTimer;
  #isInitialized;

  constructor() {
    this.#eventQueue = [];
    this.#flushTimer = null;
    this.#isInitialized = false;
  }

  init() {
    if (this.#isInitialized) return;
    this.#isInitialized = true;
    this.#loadFromStorage();
    this.#startFlushTimer();
  }

  #startFlushTimer() {
    if (this.#flushTimer) clearInterval(this.#flushTimer);
    this.#flushTimer = setInterval(() => this.#flushQueue(), FLUSH_INTERVAL);
  }

  #loadFromStorage() {
    try {
      const saved = storageManager.get(ANALYTICS_STORAGE_KEY, []);
      if (Array.isArray(saved) && saved.length > 0) {
        this.#eventQueue = [...saved, ...this.#eventQueue];
        storageManager.remove(ANALYTICS_STORAGE_KEY);
      }
    } catch {
      this.#eventQueue = this.#eventQueue || [];
    }
  }

  #persistToStorage() {
    try {
      const maxEvents = 100;
      const events = this.#eventQueue.slice(-maxEvents);
      storageManager.set(ANALYTICS_STORAGE_KEY, events);
    } catch {
    }
  }

  #flushQueue() {
    if (this.#eventQueue.length === 0) return;
    const events = this.#eventQueue.splice(0, this.#eventQueue.length);

    if (window.gtag && typeof window.gtag === 'function') {
      for (const event of events) {
        try {
          window.gtag('event', event.action, event.data);
        } catch {
        }
      }
    }

    if (typeof window.dataLayer !== 'undefined' && Array.isArray(window.dataLayer)) {
      for (const event of events) {
        try {
          window.dataLayer.push({
            event: event.action,
            ...event.data,
            timestamp: event.timestamp,
          });
        } catch {
        }
      }
    }

    this.#persistToStorage();
  }

  #enqueue(action, data = {}) {
    this.#eventQueue.push({
      action,
      data: {
        ...data,
        app: APP_NAME,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      },
      timestamp: Date.now(),
    });

    if (this.#eventQueue.length >= 20) {
      this.#flushQueue();
    }
  }

  trackPageView(page, data = {}) {
    this.#enqueue('page_view', { page, ...data });
  }

  trackProductView(productId, productData = {}) {
    this.#enqueue('view_item', {
      item_id: productId,
      item_name: productData.name,
      item_category: productData.category,
      price: productData.price,
      ...productData,
    });
  }

  trackAddToCart(productId, quantity = 1, price = 0) {
    this.#enqueue('add_to_cart', {
      item_id: productId,
      quantity,
      price,
      value: price * quantity,
      currency: 'USD',
    });
  }

  trackRemoveFromCart(productId) {
    this.#enqueue('remove_from_cart', {
      item_id: productId,
    });
  }

  trackPurchase(orderData = {}) {
    this.#enqueue('purchase', {
      transaction_id: orderData.orderNumber || orderData.id,
      value: orderData.total || 0,
      tax: orderData.tax || 0,
      shipping: orderData.shipping || 0,
      currency: 'USD',
      items: (orderData.items || []).map(item => ({
        item_id: item.productId || item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity || 1,
      })),
      ...orderData,
    });

    this.#flushQueue();
  }

  trackSearch(query, results = []) {
    this.#enqueue('search', {
      search_term: query,
      results_count: results.length,
    });
  }

  trackFilter(filters) {
    this.#enqueue('filter', {
      filters: JSON.stringify(filters),
    });
  }

  trackWishlist(productId) {
    this.#enqueue('add_to_wishlist', {
      item_id: productId,
    });
  }

  trackShare(platform, productId) {
    this.#enqueue('share', {
      platform,
      item_id: productId,
      method: platform,
    });
  }

  trackLogin(method = 'email') {
    this.#enqueue('login', { method });
  }

  trackSignUp(method = 'email') {
    this.#enqueue('sign_up', { method });
  }

  trackCheckout(step = 1, data = {}) {
    this.#enqueue('checkout_progress', {
      checkout_step: step,
      ...data,
    });
  }

  trackScroll(depth) {
    this.#enqueue('scroll', { depth });
  }

  trackClick(element, data = {}) {
    this.#enqueue('click', {
      element,
      ...data,
    });
  }

  trackError(errorType, errorMessage) {
    this.#enqueue('error', {
      error_type: errorType,
      error_message: errorMessage,
    });
  }

  getAnalyticsData() {
    return {
      queueLength: this.#eventQueue.length,
      events: [...this.#eventQueue],
    };
  }

  clearAnalytics() {
    this.#eventQueue = [];
    storageManager.remove(ANALYTICS_STORAGE_KEY);
  }

  forceFlush() {
    this.#flushQueue();
  }

  destroy() {
    this.#flushQueue();
    if (this.#flushTimer) {
      clearInterval(this.#flushTimer);
      this.#flushTimer = null;
    }
    this.#isInitialized = false;
  }
}

const analytics = new Analytics();
export default analytics;

export function trackPageView(page, data) { return analytics.trackPageView(page, data); }
export function trackProductView(productId, productData) { return analytics.trackProductView(productId, productData); }
export function trackAddToCart(productId, quantity, price) { return analytics.trackAddToCart(productId, quantity, price); }
export function trackRemoveFromCart(productId) { return analytics.trackRemoveFromCart(productId); }
export function trackPurchase(orderData) { return analytics.trackPurchase(orderData); }
export function trackSearch(query, results) { return analytics.trackSearch(query, results); }
export function trackFilter(filters) { return analytics.trackFilter(filters); }
export function trackWishlist(productId) { return analytics.trackWishlist(productId); }
export function trackShare(platform, productId) { return analytics.trackShare(platform, productId); }
export function getAnalyticsData() { return analytics.getAnalyticsData(); }
export function clearAnalytics() { return analytics.clearAnalytics(); }
export function initAnalytics() { return analytics.init(); }
export function forceFlush() { return analytics.forceFlush(); }
export { analytics };
