export class StateManager {
  #state;
  #listeners;
  #computed;

  constructor(initialState = {}) {
    this.#state = { ...initialState };
    this.#listeners = new Map();
    this.#computed = new Map();
  }

  getState(key) {
    if (key !== undefined) {
      return this.#state[key];
    }
    return { ...this.#state };
  }

  setState(partialState) {
    const prevState = { ...this.#state };
    const changedKeys = [];

    for (const key of Object.keys(partialState)) {
      if (this.#state[key] !== partialState[key]) {
        changedKeys.push(key);
      }
    }

    if (changedKeys.length === 0) return;

    this.#state = { ...this.#state, ...partialState };

    for (const key of changedKeys) {
      this.notify(key, this.#state[key], prevState[key]);
    }

    this.#updateComputed();
  }

  subscribe(key, callback) {
    if (!this.#listeners.has(key)) {
      this.#listeners.set(key, new Set());
    }
    this.#listeners.get(key).add(callback);
    return () => this.unsubscribe(key, callback);
  }

  unsubscribe(key, callback) {
    const listeners = this.#listeners.get(key);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.#listeners.delete(key);
      }
    }
  }

  notify(key, value, prevValue) {
    const listeners = this.#listeners.get(key);
    if (listeners) {
      for (const callback of listeners) {
        try {
          callback(value, prevValue);
        } catch (error) {
          console.error(`StateManager: error in listener for "${key}":`, error);
        }
      }
    }
    const wildcardListeners = this.#listeners.get('*');
    if (wildcardListeners) {
      for (const callback of wildcardListeners) {
        try {
          callback(key, value, prevValue);
        } catch (error) {
          console.error(`StateManager: error in wildcard listener:`, error);
        }
      }
    }
  }

  defineComputed(key, deps, computeFn) {
    this.#computed.set(key, { deps, computeFn });
    this.#updateComputed(key);
  }

  #updateComputed(changedKey) {
    for (const [key, { deps, computeFn }] of this.#computed) {
      if (changedKey && !deps.includes(changedKey)) continue;
      try {
        const depsValues = deps.reduce((acc, dep) => {
          acc[dep] = this.#state[dep];
          return acc;
        }, {});
        const newValue = computeFn(depsValues, { ...this.#state });
        if (this.#state[key] !== newValue) {
          this.#state[key] = newValue;
          this.notify(key, newValue);
        }
      } catch (error) {
        console.error(`StateManager: error computing "${key}":`, error);
      }
    }
  }

  reset() {
    this.#state = {};
    this.#listeners.clear();
    this.#computed.clear();
  }
}
