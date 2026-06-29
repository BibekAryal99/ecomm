const STORAGE_KEYS = {
  CART: 'es_cart',
  WISHLIST: 'es_wishlist',
  THEME: 'es_theme',
  SEARCH_HISTORY: 'es_search_history',
  RECENTLY_VIEWED: 'es_recently_viewed',
};

function getItem(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function setItem(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* ignore */ }
}

export const storage = {
  getCart() { return getItem(STORAGE_KEYS.CART) || []; },
  setCart(cart) { setItem(STORAGE_KEYS.CART, cart); },

  getWishlist() { return getItem(STORAGE_KEYS.WISHLIST) || []; },
  setWishlist(wishlist) { setItem(STORAGE_KEYS.WISHLIST, wishlist); },

  getTheme() { return getItem(STORAGE_KEYS.THEME) || 'dark'; },
  setTheme(theme) { setItem(STORAGE_KEYS.THEME, theme); },

  getSearchHistory() { return getItem(STORAGE_KEYS.SEARCH_HISTORY) || []; },
  setSearchHistory(history) { setItem(STORAGE_KEYS.SEARCH_HISTORY, history); },

  getRecentlyViewed() { return getItem(STORAGE_KEYS.RECENTLY_VIEWED) || []; },
  setRecentlyViewed(viewed) { setItem(STORAGE_KEYS.RECENTLY_VIEWED, viewed); },

  addRecentlyViewed(product) {
    const viewed = this.getRecentlyViewed();
    const filtered = viewed.filter(p => p.id !== product.id);
    filtered.unshift({ id: product.id, title: product.title, image: product.image, price: product.price });
    this.setRecentlyViewed(filtered.slice(0, 8));
  },
};
