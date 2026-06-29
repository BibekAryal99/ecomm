export class AuthService {
  #stateManager;
  #storageManager;
  #sessionTimer;
  #sessionTimeout;
  #apiBase;

  constructor(stateManager, storage) {
    this.#stateManager = stateManager;
    this.#storageManager = storage;
    this.#sessionTimeout = 3600000;
    this.#apiBase = '/api/auth';
    this.#loadSession();
  }

  #getToken() {
    const user = this.#storageManager.getUser();
    return user?.token || null;
  }

  #setToken(token) {
    const user = this.#storageManager.getUser() || {};
    user.token = token;
    this.#storageManager.setUser(user);
  }

  async #request(endpoint, options = {}) {
    const { method = 'GET', body, auth = true } = options;
    const headers = { 'Content-Type': 'application/json' };

    if (auth) {
      const token = this.#getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const config = { method, headers };
    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.#apiBase}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    return data;
  }

  #loadSession() {
    const user = this.#storageManager.getUser();
    if (user && user.token) {
      const sessionAge = Date.now() - (user._sessionStart || Date.now());
      if (sessionAge < this.#sessionTimeout) {
        this.#stateManager.setState({ user });
        this.#startSessionTimer();
      } else {
        this.#storageManager.remove('user');
      }
    }
  }

  #startSessionTimer() {
    this.#clearSessionTimer();
    this.#sessionTimer = setTimeout(() => {
      this.logout();
    }, this.#sessionTimeout);
  }

  #clearSessionTimer() {
    if (this.#sessionTimer) {
      clearTimeout(this.#sessionTimer);
      this.#sessionTimer = null;
    }
  }

  async login(email, password) {
    try {
      const data = await this.#request('/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      });

      const sessionUser = {
        ...data.user,
        token: data.token,
        _sessionStart: Date.now(),
      };

      this.#storageManager.setUser(sessionUser);
      this.#stateManager.setState({ user: sessionUser });
      this.#startSessionTimer();

      return { success: true, user: sessionUser };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async register(userData) {
    try {
      const data = await this.#request('/register', {
        method: 'POST',
        body: userData,
        auth: false,
      });

      const sessionUser = {
        ...data.user,
        token: data.token,
        _sessionStart: Date.now(),
      };

      this.#storageManager.setUser(sessionUser);
      this.#stateManager.setState({ user: sessionUser });
      this.#startSessionTimer();

      return { success: true, user: sessionUser };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  logout() {
    this.#clearSessionTimer();
    this.#storageManager.remove('user');
    this.#stateManager.setState({ user: null });
  }

  getUser() {
    return this.#stateManager.getState('user');
  }

  isAuthenticated() {
    const user = this.#stateManager.getState('user');
    return !!user && !!user.token;
  }

  async updateProfile(data) {
    try {
      const result = await this.#request('/profile', {
        method: 'PUT',
        body: data,
      });

      const user = this.#stateManager.getState('user');
      const updated = { ...user, ...result.user, token: user.token, _sessionStart: user._sessionStart };

      this.#storageManager.setUser(updated);
      this.#stateManager.setState({ user: updated });
      return { success: true, user: updated };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async addAddress(address) {
    try {
      const result = await this.#request('/addresses', {
        method: 'POST',
        body: address,
      });

      const user = this.#stateManager.getState('user');
      const addresses = [...(user.addresses || []), result.address];
      const updated = { ...user, addresses };

      this.#storageManager.setUser(updated);
      this.#stateManager.setState({ user: updated });
      return { success: true, address: result.address };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async updateAddress(id, address) {
    try {
      const result = await this.#request(`/addresses/${id}`, {
        method: 'PUT',
        body: address,
      });

      const user = this.#stateManager.getState('user');
      const addresses = (user.addresses || []).map(a =>
        a.id === id ? { ...a, ...result.address } : a
      );
      const updated = { ...user, addresses };

      this.#storageManager.setUser(updated);
      this.#stateManager.setState({ user: updated });
      return { success: true, address: result.address };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async deleteAddress(id) {
    try {
      await this.#request(`/addresses/${id}`, {
        method: 'DELETE',
      });

      const user = this.#stateManager.getState('user');
      const addresses = (user.addresses || []).filter(a => a.id !== id);
      const updated = { ...user, addresses };

      this.#storageManager.setUser(updated);
      this.#stateManager.setState({ user: updated });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  getAddresses() {
    const user = this.#stateManager.getState('user');
    return user?.addresses || [];
  }

  async changePassword(current, newPassword) {
    try {
      await this.#request('/change-password', {
        method: 'POST',
        body: { currentPassword: current, newPassword },
      });
      return { success: true, message: 'Password changed successfully' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async requestPasswordReset(email) {
    try {
      await this.#request('/forgot-password', {
        method: 'POST',
        body: { email },
      });
      return { success: true, message: 'Password reset link sent to email' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async resetPassword(token, newPassword) {
    try {
      await this.#request('/reset-password', {
        method: 'POST',
        body: { token, newPassword },
      });
      return { success: true, message: 'Password reset successfully' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}
