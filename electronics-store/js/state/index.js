import { store } from './Store.js';

export function createState(initialState = {}) {
  if (initialState && Object.keys(initialState).length > 0) {
    store.setState(initialState);
  }
  return store;
}

export function getAppState() {
  return store;
}

export function resetAppState() {
  store.reset();
}

export { StateManager } from './StateManager.js';
export { store, store as appState } from './Store.js';