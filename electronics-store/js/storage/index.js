class StorageService {
  _prefix;
  _memory;

  constructor(prefix = 'ee_') {
    this._prefix = prefix;
    this._memory = new Map();
  }

  _getKey(key) {
    return `${this._prefix}${key}`;
  }

  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(this._getKey(key));
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      if (parsed && parsed._expires && Date.now() > parsed._expires) {
        this.remove(key);
        return fallback;
      }
      return parsed._value !== undefined ? parsed._value : parsed;
    } catch {
      return this._memory.has(key) ? this._memory.get(key) : fallback;
    }
  }

  set(key, value, ttl = null) {
    try {
      const data = ttl ? { _value: value, _expires: Date.now() + ttl } : value;
      localStorage.setItem(this._getKey(key), JSON.stringify(data));
    } catch {
      this._memory.set(key, value);
    }
  }

  remove(key) {
    try {
      localStorage.removeItem(this._getKey(key));
    } catch {
      this._memory.delete(key);
    }
  }

  clear() {
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(this._prefix));
      keys.forEach(k => localStorage.removeItem(k));
    } catch {
      this._memory.clear();
    }
  }

  getCart() {
    return this.get('cart', { items: [], count: 0, total: 0 });
  }

  setCart(cart) {
    this.set('cart', cart);
  }

  getUser() {
    return this.get('user', null);
  }

  setUser(user) {
    this.set('user', user);
  }

  getWishlist() {
    return this.get('wishlist', { items: [] });
  }

  setWishlist(wishlist) {
    this.set('wishlist', wishlist);
  }

  getTheme() {
    return this.get('theme', 'light');
  }

  setTheme(theme) {
    this.set('theme', theme);
  }

  getCompare() {
    return this.get('compare', { items: [] });
  }

  setCompare(compare) {
    this.set('compare', compare);
  }

  getCheckoutForm() {
    return this.get('checkout_form', {});
  }

  setCheckoutForm(data) {
    this.set('checkout_form', data);
  }

  clearCheckoutForm() {
    this.remove('checkout_form');
  }

  getRecentSearches() {
    return this.get('recent_searches', []);
  }

  addRecentSearch(query) {
    const searches = this.getRecentSearches().filter(s => s.toLowerCase() !== query.toLowerCase());
    searches.unshift(query);
    this.set('recent_searches', searches.slice(0, 10));
  }

  clearRecentSearches() {
    this.remove('recent_searches');
  }

  getRecentlyViewed() {
    return this.get('recently_viewed', []);
  }

  setRecentlyViewed(items) {
    this.set('recently_viewed', items);
  }

  getOrders() {
    return this.get('orders', []);
  }

  setOrders(orders) {
    this.set('orders', orders);
  }

  getSavedForLater() {
    return this.get('saved_for_later', []);
  }

  setSavedForLater(items) {
    this.set('saved_for_later', items);
  }
}

export const storage = new StorageService();
export const storageManager = storage;
export default storage;
