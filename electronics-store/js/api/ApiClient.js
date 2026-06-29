export class ApiClient {
  _baseUrl;
  _headers;
  _timeout;
  _cache;
  _cacheTTL;

  constructor(config = {}) {
    this._baseUrl = config.baseUrl || '';
    this._headers = { 'Content-Type': 'application/json', ...config.headers };
    this._timeout = config.timeout || 10000;
    this._cache = new Map();
    this._cacheTTL = config.cacheTTL || 300000;
  }

  _buildUrl(endpoint, params = {}) {
    const url = new URL(`${this._baseUrl}${endpoint}`, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        url.searchParams.set(key, value);
      }
    });
    return url.toString();
  }

  _getCacheKey(endpoint, options = {}) {
    return `${options.method || 'GET'}:${endpoint}:${JSON.stringify(options.params || {})}`;
  }

  _getFromCache(key) {
    const cached = this._cache.get(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > this._cacheTTL) {
      this._cache.delete(key);
      return null;
    }
    return cached.data;
  }

  _setCache(key, data) {
    this._cache.set(key, { data, timestamp: Date.now() });
    if (this._cache.size > 100) {
      const oldest = this._cache.keys().next().value;
      this._cache.delete(oldest);
    }
  }

  _invalidateCache(endpoint) {
    const pattern = endpoint.replace(/:\w+/g, '[^:]+');
    const regex = new RegExp(pattern);
    for (const key of this._cache.keys()) {
      if (regex.test(key)) {
        this._cache.delete(key);
      }
    }
  }

  async request(endpoint, options = {}) {
    const { params, data, cache: useCache = true, ...fetchOptions } = options;
    const url = this._buildUrl(endpoint, params);
    const method = (options.method || 'GET').toUpperCase();
    const cacheKey = this._getCacheKey(endpoint, options);

    if (useCache && method === 'GET') {
      const cached = this._getFromCache(cacheKey);
      if (cached) return cached;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this._timeout);
    const signal = controller.signal;

    const requestOptions = {
      method,
      headers: { ...this._headers, ...fetchOptions.headers },
      signal,
      ...fetchOptions,
    };

    if (data && method !== 'GET') {
      requestOptions.body = JSON.stringify(data);
    }

    try {
      const response = await this._retryRequest(url, requestOptions, 0);
      clearTimeout(timeoutId);
      if (useCache && method === 'GET') {
        this._setCache(cacheKey, response);
      }
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw this._handleError(error);
    }
  }

  async _retryRequest(url, options, retries) {
    const maxRetries = 3;
    try {
      const response = await fetch(url, options);
      return await this._handleResponse(response);
    } catch (error) {
      if (retries < maxRetries && this._isRetryable(error)) {
        const delay = Math.pow(2, retries) * 500 + Math.random() * 500;
        await new Promise(resolve => setTimeout(resolve, delay));
        return this._retryRequest(url, options, retries + 1);
      }
      throw error;
    }
  }

  _isRetryable(error) {
    if (error.name === 'AbortError') return false;
    if (error instanceof TypeError) return true;
    if (error.status === 429) return true;
    if (error.status >= 500 && error.status < 600) return true;
    return false;
  }

  async _handleResponse(response) {
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
      error.status = response.status;
      try {
        error.body = await response.json();
      } catch {
        error.body = null;
      }
      throw error;
    }
    const text = await response.text();
    if (!text) return null;
    return JSON.parse(text);
  }

  _handleError(error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error(`Request timed out after ${this._timeout}ms`);
      timeoutError.code = 'TIMEOUT';
      return timeoutError;
    }
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      const networkError = new Error('Network error: unable to reach server');
      networkError.code = 'NETWORK';
      return networkError;
    }
    return error;
  }

  async get(endpoint, params = {}) {
    return this.request(endpoint, { method: 'GET', params });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, { method: 'POST', data });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, { method: 'PUT', data });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE', cache: false });
  }

  clearCache() {
    this._cache.clear();
  }

  setAuthToken(token) {
    if (token) {
      this._headers['Authorization'] = `Bearer ${token}`;
    } else {
      delete this._headers['Authorization'];
    }
  }
}
