export class StorageManager {
  #namespace;
  #memoryFallback;

  constructor(namespace = 'elite_elec_') {
    this.#namespace = namespace;
    this.#memoryFallback = new Map();
    this.#available = this.#checkAvailability();
  }

  #checkAvailability() {
    try {
      const key = `${this.#namespace}_test`;
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  #prefix(key) {
    return `${this.#namespace}${key}`;
  }

  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      if (this.#available) {
        localStorage.setItem(this.#prefix(key), serialized);
      } else {
        this.#memoryFallback.set(this.#prefix(key), serialized);
      }
      return true;
    } catch (error) {
      if (error instanceof DOMException && (
        error.name === 'QuotaExceededError' ||
        error.code === 22
      )) {
        this.#evictOldest();
        try {
          localStorage.setItem(this.#prefix(key), JSON.stringify(value));
          return true;
        } catch {
          return false;
        }
      }
      this.#memoryFallback.set(this.#prefix(key), JSON.stringify(value));
      return false;
    }
  }

  get(key, defaultValue = null) {
    try {
      let raw;
      if (this.#available) {
        raw = localStorage.getItem(this.#prefix(key));
      } else {
        raw = this.#memoryFallback.get(this.#prefix(key)) || null;
      }
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }

  remove(key) {
    if (this.#available) {
      localStorage.removeItem(this.#prefix(key));
    }
    this.#memoryFallback.delete(this.#prefix(key));
  }

  clear() {
    if (this.#available) {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this.#namespace)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    }
    for (const key of this.#memoryFallback.keys()) {
      if (key.startsWith(this.#namespace)) {
        this.#memoryFallback.delete(key);
      }
    }
  }

  getAll() {
    const result = {};
    if (this.#available) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this.#namespace)) {
          const key = k.slice(this.#namespace.length);
          try {
            result[key] = JSON.parse(localStorage.getItem(k));
          } catch {
            result[key] = null;
          }
        }
      }
    }
    for (const [k, v] of this.#memoryFallback) {
      if (k.startsWith(this.#namespace)) {
        const key = k.slice(this.#namespace.length);
        try {
          result[key] = JSON.parse(v);
        } catch {
          result[key] = null;
        }
      }
    }
    return result;
  }

  #evictOldest() {
    const items = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(this.#namespace)) {
        items.push({ key: k, time: Date.now() });
      }
    }
    items.sort((a, b) => a.time - b.time);
    if (items.length > 0) {
      const toRemove = items.slice(0, Math.max(1, Math.floor(items.length / 4)));
      toRemove.forEach(item => localStorage.removeItem(item.key));
    }
  }

  setCart(cart) { return this.set('cart', cart); }
  getCart(defaultValue = []) { return this.get('cart', defaultValue); }
  setWishlist(wishlist) { return this.set('wishlist', wishlist); }
  getWishlist(defaultValue = []) { return this.get('wishlist', defaultValue); }
  setUser(user) { return this.set('user', user); }
  getUser(defaultValue = null) { return this.get('user', defaultValue); }
  setTheme(theme) { return this.set('theme', theme); }
  getTheme(defaultValue = 'light') { return this.get('theme', defaultValue); }
  setRecentlyViewed(items) { return this.set('recentlyViewed', items); }
  getRecentlyViewed(defaultValue = []) { return this.get('recentlyViewed', defaultValue); }
  setOrders(orders) { return this.set('orders', orders); }
  getOrders(defaultValue = []) { return this.get('orders', defaultValue); }
  setCompare(items) { return this.set('compare', items); }
  getCompare(defaultValue = []) { return this.get('compare', defaultValue); }
}
