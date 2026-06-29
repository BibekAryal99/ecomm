class Store {
  _state;
  _listeners;
  _reducer;

  constructor(initialState = {}, reducer = null) {
    this._state = initialState;
    this._listeners = new Map();
    this._reducer = reducer;
  }

  getState(key) {
    if (key) return this._state[key];
    return this._state;
  }

  setState(key, value) {
    if (typeof key === 'object' && key !== null) {
      this._state = { ...this._state, ...key };
      this._notify();
    } else if (value !== undefined) {
      this._state = { ...this._state, [key]: value };
      this._notify();
    } else if (typeof key === 'object' && key === null) {
      return;
    }
  }

  dispatch(action) {
    if (this._reducer) {
      const newState = this._reducer(this._state, action);
      if (newState !== this._state) {
        this._state = newState;
        this._notify(action);
      }
    }
  }

  subscribe(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(callback);
    return () => this._listeners.get(event)?.delete(callback);
  }

  subscribeToKey(key, callback) {
    const handler = (action) => {
      if (action && action.payload && action.payload.hasOwnProperty(key)) {
        callback(this._state[key]);
      } else if (!action) {
        callback(this._state[key]);
      }
    };
    return this.subscribe('*', handler);
  }

  _notify(action = null) {
    for (const callback of this._listeners.get('*') || []) {
      try { callback(action, this._state); } catch (e) { console.error(e); }
    }
  }

  reset() {
    this._state = {};
    this._notify({ type: 'RESET' });
  }
}

export const store = new Store({
  cart: { items: [], total: 0, count: 0 },
  user: null,
  wishlist: { items: [] },
  compare: { items: [] },
  ui: { theme: 'light', searchOpen: false, cartDrawerOpen: false, mobileMenuOpen: false },
  products: { items: [], loading: false, error: null },
  categories: [],
  flashSale: null,
}, (state, action) => {
  switch (action.type) {
    case 'CART_ADD':
    case 'CART_REMOVE':
    case 'CART_UPDATE_QTY':
    case 'CART_CLEAR':
      return cartReducer(state, action);
    case 'WISHLIST_ADD':
    case 'WISHLIST_REMOVE':
    case 'WISHLIST_CLEAR':
      return wishlistReducer(state, action);
    case 'COMPARE_ADD':
    case 'COMPARE_REMOVE':
    case 'COMPARE_CLEAR':
      return compareReducer(state, action);
    case 'SET_USER':
    case 'LOGOUT':
      return { ...state, user: action.payload };
    case 'SET_THEME':
      return { ...state, ui: { ...state.ui, theme: action.payload } };
    case 'SET_PRODUCTS':
      return { ...state, products: { ...state.products, ...action.payload } };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    default:
      return state;
  }
});

function cartReducer(state, action) {
  const items = [...state.cart.items];
  switch (action.type) {
    case 'CART_ADD': {
      const existing = items.find(i => i.id === action.payload.id);
      if (existing) {
        existing.quantity += action.payload.quantity || 1;
      } else {
        items.push({ ...action.payload, quantity: action.payload.quantity || 1 });
      }
      const count = items.reduce((s, i) => s + i.quantity, 0);
      const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
      return { ...state, cart: { items, count, total } };
    }
    case 'CART_REMOVE': {
      const filtered = items.filter(i => i.id !== action.payload);
      const count = filtered.reduce((s, i) => s + i.quantity, 0);
      const total = filtered.reduce((s, i) => s + i.price * i.quantity, 0);
      return { ...state, cart: { items: filtered, count, total } };
    }
    case 'CART_UPDATE_QTY': {
      const item = items.find(i => i.id === action.payload.id);
      if (item) item.quantity = Math.max(1, action.payload.quantity);
      const count = items.reduce((s, i) => s + i.quantity, 0);
      const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
      return { ...state, cart: { items, count, total } };
    }
    case 'CART_CLEAR':
      return { ...state, cart: { items: [], count: 0, total: 0 } };
    default:
      return state;
  }
}

function wishlistReducer(state, action) {
  const items = [...state.wishlist.items];
  switch (action.type) {
    case 'WISHLIST_ADD': {
      if (!items.find(i => i.id === action.payload.id)) {
        items.push(action.payload);
      }
      return { ...state, wishlist: { items } };
    }
    case 'WISHLIST_REMOVE':
      return { ...state, wishlist: { items: items.filter(i => i.id !== action.payload) } };
    case 'WISHLIST_CLEAR':
      return { ...state, wishlist: { items: [] } };
    default:
      return state;
  }
}

function compareReducer(state, action) {
  const items = [...state.compare.items];
  switch (action.type) {
    case 'COMPARE_ADD': {
      if (items.length >= 4) return state;
      if (!items.find(i => i.id === action.payload.id)) {
        items.push(action.payload);
      }
      return { ...state, compare: { items } };
    }
    case 'COMPARE_REMOVE':
      return { ...state, compare: { items: items.filter(i => i.id !== action.payload) } };
    case 'COMPARE_CLEAR':
      return { ...state, compare: { items: [] } };
    default:
      return state;
  }
}

export { store as appState, store };
export default store;
