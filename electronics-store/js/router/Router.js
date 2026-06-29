class Router {
  _routes;
  _outletSelector;
  _outlet;
  _currentRoute;
  _currentHandler;
  _currentData;
  _history;
  _historyIndex;
  _guards;
  _beforeTransition;
  _afterTransition;
  _prevRoute;

  constructor(routes = [], outletSelector = '#main-content') {
    this._routes = [];
    this._outletSelector = outletSelector;
    this._outlet = null;
    this._currentRoute = null;
    this._currentHandler = null;
    this._currentData = null;
    this._history = [];
    this._historyIndex = -1;
    this._guards = [];
    this._beforeTransition = null;
    this._afterTransition = null;

    routes.forEach(({ path, handler }) => this.addRoute(path, handler));
  }

  addRoute(path, handler) {
    const paramNames = [];
    const regexStr = path.replace(/:([^/]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });
    this._routes.push({
      path,
      handler,
      regex: new RegExp(`^${regexStr}$`),
      paramNames,
    });
    return this;
  }

  setBeforeTransition(callback) {
    this._beforeTransition = callback;
    return this;
  }

  setAfterTransition(callback) {
    this._afterTransition = callback;
    return this;
  }

  addGuard(guardFn) {
    this._guards.push(guardFn);
    return this;
  }

  async navigate(path, data = null) {
    if (this._beforeTransition) {
      const canProceed = this._beforeTransition({ from: this._currentRoute, to: path, data });
      if (canProceed === false) return;
    }

    for (const guard of this._guards) {
      const result = await guard(path, this._currentRoute);
      if (result === false) return;
      if (typeof result === 'string') {
        window.location.hash = result;
        return;
      }
    }

    if (path === this._currentRoute && !data) {
      return;
    }

    this._currentData = data;
    window.location.hash = path;
  }

  getCurrentRoute() {
    return this._currentRoute;
  }

  getRouteParams() {
    const match = this._findRoute(this._currentRoute);
    return match ? match.params : {};
  }

  start() {
    this._outlet = document.querySelector(this._outletSelector);
    if (!this._outlet) {
      console.error(`Router outlet "${this._outletSelector}" not found`);
      return;
    }

    window.addEventListener('hashchange', () => this._handleRoute());
    if (!window.location.hash || window.location.hash === '#') {
      window.location.hash = '#home';
    } else {
      this._handleRoute();
    }
  }

  _handleRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    const match = this._findRoute(hash);

    if (match) {
      if (this._prevRoute !== hash) {
        this._prevRoute = this._currentRoute;
        this._history.push({ route: hash, params: match.params, data: this._currentData });
        if (this._history.length > 50) this._history.shift();
        this._historyIndex = this._history.length - 1;
      }

      this._currentRoute = hash;
      this._currentHandler = match.handler;
      this._outlet.innerHTML = '';

      const result = match.handler(match.params, this._currentData);
      if (result instanceof Promise) {
        this._outlet.innerHTML = `<div class="page-loading"><div class="loading-spinner"></div></div>`;
        result.catch(err => {
          console.error('Route handler error:', err);
          this._outlet.innerHTML = `<div class="error-page">
            <div class="error-content">
              <h1>Something went wrong</h1>
              <p>${err.message || 'An unexpected error occurred'}</p>
              <button onclick="window.location.hash='#home'" class="btn btn-primary">Go Home</button>
            </div>
          </div>`;
        });
      }

      if (this._afterTransition) {
        this._afterTransition({ from: this._prevRoute, to: hash, params: match.params });
      }
    } else {
      this._handle404(hash);
    }

    this._updateActiveLinks(hash);
  }

  _findRoute(path) {
    const cleanPath = path.split('?')[0].replace(/^\/+/, '');
    for (const route of this._routes) {
      const match = cleanPath.match(route.regex);
      if (match) {
        const params = {};
        route.paramNames.forEach((name, index) => {
          params[name] = decodeURIComponent(match[index + 1]);
        });
        return { route: route.path, handler: route.handler, params };
      }
    }
    return null;
  }

  _handle404(hash) {
    this._currentRoute = hash;
    const notFoundRoute = this._routes.find(r => r.path === '404');
    if (notFoundRoute) {
      this._outlet.innerHTML = notFoundRoute.handler({ path: hash });
    } else {
      this._outlet.innerHTML = `<div class="error-page">
        <div class="error-content">
          <h1>404</h1>
          <p>Page not found: "${hash}"</p>
          <button onclick="window.location.hash='#home'" class="btn btn-primary">Go Home</button>
        </div>
      </div>`;
    }
  }

  _updateActiveLinks(currentPath) {
    document.querySelectorAll('[data-nav-link]').forEach(link => {
      const href = link.getAttribute('href');
      const linkPath = href ? href.replace(/^#/, '') : '';
      link.classList.toggle('active', linkPath === currentPath || currentPath.startsWith(linkPath));
    });
  }

  back() {
    if (this._historyIndex > 0) {
      this._historyIndex--;
      const entry = this._history[this._historyIndex];
      this._currentRoute = entry.route;
      window.location.hash = `#${entry.route}`;
    } else {
      window.location.hash = '#home';
    }
  }

  forward() {
    if (this._historyIndex < this._history.length - 1) {
      this._historyIndex++;
      const entry = this._history[this._historyIndex];
      this._currentRoute = entry.route;
      window.location.hash = `#${entry.route}`;
    }
  }

  getHistory() {
    return [...this._history];
  }

  destroy() {
    window.removeEventListener('hashchange', () => this._handleRoute());
    this._routes = [];
    this._history = [];
    this._historyIndex = -1;
  }
}

let routerInstance = null;

export function createRouter(routes = [], outletSelector = '#main-content') {
  if (!routerInstance) {
    routerInstance = new Router(routes, outletSelector);
  }
  return routerInstance;
}

export function getRouter() {
  return routerInstance;
}

export { Router };
export default Router;
