import { store } from '../state/Store.js';
import { authService } from '../services/index.js';
import { formatPrice } from '../utils/index.js';

export class AccountPage {
  _container;
  _element;
  _section;
  _orders;

  constructor() {
    this._container = null;
    this._element = null;
    this._section = 'login';
    this._orders = [];
  }

  render(section = 'login') {
    this._section = section;
    const user = store.getState('user');

    if (!user && section !== 'login' && section !== 'register') {
      return this._renderAuthForms('login');
    }

    if (!user) {
      return this._renderAuthForms(section === 'register' ? 'register' : 'login');
    }

    return `
      <div class="account-page">
        <div class="container">
          <div class="account-page__layout">
            <aside class="account-page__sidebar">
              ${this._renderAccountSidebar()}
            </aside>
            <div class="account-page__content">
              ${section === 'profile' ? this._renderProfileSection() : ''}
              ${section === 'orders' ? this._renderOrdersSection() : ''}
              ${section === 'order-detail' ? this._renderOrderDetailSection() : ''}
              ${section === 'addresses' ? this._renderAddressesSection() : ''}
              ${section === 'settings' ? this._renderSettingsSection() : ''}
              ${!['profile', 'orders', 'order-detail', 'addresses', 'settings'].includes(section) ? this._renderProfileSection() : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderAuthForms(activeTab) {
    return `
      <div class="account-page account-page--auth">
        <div class="container">
          <div class="auth-container">
            <div class="auth-header">
              <div class="auth-logo">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <rect width="32" height="32" rx="8" fill="var(--color-primary)"/>
                  <path d="M16 6L8 18h6v8l8-12h-6V6z" fill="white"/>
                </svg>
                <span>EliteElectronics</span>
              </div>
              <h1 class="auth-title">${activeTab === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
              <p class="auth-subtitle">${activeTab === 'login' ? 'Sign in to your account' : 'Join EliteElectronics today'}</p>
            </div>
            <div class="auth-tabs">
              <button class="auth-tab ${activeTab === 'login' ? 'auth-tab--active' : ''}" data-auth-tab="login">Sign In</button>
              <button class="auth-tab ${activeTab === 'register' ? 'auth-tab--active' : ''}" data-auth-tab="register">Register</button>
            </div>
            <div class="auth-form">
              ${activeTab === 'login' ? `
                <form data-login-form novalidate>
                  <div class="form-group">
                    <label for="login-email" class="form-label">Email</label>
                    <input type="email" id="login-email" class="form-input" placeholder="your@email.com" required data-login-email autocomplete="email">
                  </div>
                  <div class="form-group">
                    <label for="login-password" class="form-label">Password</label>
                    <input type="password" id="login-password" class="form-input" placeholder="Enter password" required data-login-password autocomplete="current-password">
                  </div>
                  <div class="auth-form__row">
                    <label class="checkbox-label">
                      <input type="checkbox" checked> Remember me
                    </label>
                    <a href="#account/forgot" class="auth-link">Forgot password?</a>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg btn-block">Sign In</button>
                </form>
                <p class="auth-switch">Don't have an account? <button class="auth-link" data-auth-tab="register">Register</button></p>
              ` : `
                <form data-register-form novalidate>
                  <div class="form-row">
                    <div class="form-group">
                      <label for="reg-first" class="form-label">First Name</label>
                      <input type="text" id="reg-first" class="form-input" placeholder="John" required data-reg-first autocomplete="given-name">
                    </div>
                    <div class="form-group">
                      <label for="reg-last" class="form-label">Last Name</label>
                      <input type="text" id="reg-last" class="form-input" placeholder="Doe" required data-reg-last autocomplete="family-name">
                    </div>
                  </div>
                  <div class="form-group">
                    <label for="reg-email" class="form-label">Email</label>
                    <input type="email" id="reg-email" class="form-input" placeholder="your@email.com" required data-reg-email autocomplete="email">
                  </div>
                  <div class="form-group">
                    <label for="reg-password" class="form-label">Password</label>
                    <input type="password" id="reg-password" class="form-input" placeholder="Create a password" required data-reg-password autocomplete="new-password" minlength="6">
                  </div>
                  <div class="form-group">
                    <label for="reg-confirm" class="form-label">Confirm Password</label>
                    <input type="password" id="reg-confirm" class="form-input" placeholder="Confirm password" required data-reg-confirm>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg btn-block">Create Account</button>
                </form>
                <p class="auth-switch">Already have an account? <button class="auth-link" data-auth-tab="login">Sign In</button></p>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderAccountSidebar() {
    const user = store.getState('user');
    return `
      <nav class="account-sidebar" aria-label="Account navigation">
        <div class="account-sidebar__user">
          <div class="account-sidebar__avatar">${(user?.name || 'U').charAt(0).toUpperCase()}</div>
          <div class="account-sidebar__info">
            <span class="account-sidebar__name">${user?.name || 'User'}</span>
            <span class="account-sidebar__email">${user?.email || ''}</span>
          </div>
        </div>
        <ul class="account-sidebar__nav">
          <li><a href="#account/profile" class="account-sidebar__link ${this._section === 'profile' ? 'account-sidebar__link--active' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            My Profile
          </a></li>
          <li><a href="#account/orders" class="account-sidebar__link ${this._section === 'orders' || this._section === 'order-detail' ? 'account-sidebar__link--active' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
            My Orders
          </a></li>
          <li><a href="#account/addresses" class="account-sidebar__link ${this._section === 'addresses' ? 'account-sidebar__link--active' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            Addresses
          </a></li>
          <li><a href="#account/settings" class="account-sidebar__link ${this._section === 'settings' ? 'account-sidebar__link--active' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            Settings
          </a></li>
          <li><hr></li>
          <li><button class="account-sidebar__link account-sidebar__link--danger" data-logout>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            Sign Out
          </button></li>
        </ul>
      </nav>
    `;
  }

  _renderProfileSection() {
    const user = store.getState('user');
    return `
      <div class="account-section">
        <h2 class="account-section__title">My Profile</h2>
        <form class="account-form" data-profile-form>
          <div class="form-row">
            <div class="form-group">
              <label for="profile-first" class="form-label">First Name</label>
              <input type="text" id="profile-first" class="form-input" value="${user?.firstName || ''}" data-profile-first>
            </div>
            <div class="form-group">
              <label for="profile-last" class="form-label">Last Name</label>
              <input type="text" id="profile-last" class="form-input" value="${user?.lastName || ''}" data-profile-last>
            </div>
          </div>
          <div class="form-group">
            <label for="profile-email" class="form-label">Email</label>
            <input type="email" id="profile-email" class="form-input" value="${user?.email || ''}" disabled>
          </div>
          <div class="form-group">
            <label for="profile-phone" class="form-label">Phone</label>
            <input type="tel" id="profile-phone" class="form-input" value="${user?.phone || ''}" data-profile-phone>
          </div>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </form>
      </div>
    `;
  }

  _renderOrdersSection() {
    return `
      <div class="account-section">
        <h2 class="account-section__title">My Orders</h2>
        <div class="orders-list">
          <div class="orders-list__empty">
            <p>You haven't placed any orders yet.</p>
            <a href="#products" class="btn btn-primary">Start Shopping</a>
          </div>
        </div>
      </div>
    `;
  }

  _renderOrderDetailSection() {
    return `
      <div class="account-section">
        <h2 class="account-section__title">Order Details</h2>
        <p>Order #EL-00000000</p>
        <div class="order-detail">
          <p>Order details would appear here with product list, shipping info, and status tracking.</p>
        </div>
        <a href="#account/orders" class="btn btn-outline">← Back to Orders</a>
      </div>
    `;
  }

  _renderAddressesSection() {
    return `
      <div class="account-section">
        <div class="account-section__header">
          <h2 class="account-section__title">My Addresses</h2>
          <button class="btn btn-primary btn-sm" data-add-address>Add New Address</button>
        </div>
        <div class="addresses-grid">
          <div class="address-card address-card--add" data-add-address>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Add New Address</span>
          </div>
        </div>
      </div>
    `;
  }

  _renderSettingsSection() {
    return `
      <div class="account-section">
        <h2 class="account-section__title">Settings</h2>
        <div class="settings-form">
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" checked> Email notifications for orders
            </label>
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox"> Email newsletters and promotions
            </label>
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" checked> SMS updates for delivery
            </label>
          </div>
          <button class="btn btn-primary">Save Preferences</button>
        </div>
      </div>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    this._container = container;
    container.innerHTML = this.render(this._section);
    this._element = container.firstElementChild;
    this._attachEvents();
  }

  destroy() {
    this._container = null;
    this._element = null;
  }

  _attachEvents() {
    this._attachAuthEvents();
    this._attachProfileEvents();

    this._element?.querySelectorAll('[data-auth-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.authTab;
        this._section = tab;
        if (this._container) {
          this._container.innerHTML = this.render(tab);
          this._element = this._container.firstElementChild;
          this._attachEvents();
        }
      });
    });

    this._element?.querySelector('[data-logout]')?.addEventListener('click', () => this._handleLogout());

    this._element?.querySelectorAll('[data-add-address]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Address form would open here', type: 'info' } }));
      });
    });
  }

  _attachAuthEvents() {
    this._element?.querySelector('[data-login-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = this._element?.querySelector('[data-login-email]')?.value;
      const password = this._element?.querySelector('[data-login-password]')?.value;
      if (email && password) {
        this._handleLogin({ email, password });
      }
    });

    this._element?.querySelector('[data-register-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const firstName = this._element?.querySelector('[data-reg-first]')?.value;
      const lastName = this._element?.querySelector('[data-reg-last]')?.value;
      const email = this._element?.querySelector('[data-reg-email]')?.value;
      const password = this._element?.querySelector('[data-reg-password]')?.value;
      const confirm = this._element?.querySelector('[data-reg-confirm]')?.value;

      if (password !== confirm) {
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Passwords do not match', type: 'error' } }));
        return;
      }

      if (firstName && lastName && email && password) {
        this._handleRegister({ firstName, lastName, email, password });
      }
    });
  }

  _attachProfileEvents() {
    this._element?.querySelector('[data-profile-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        firstName: this._element?.querySelector('[data-profile-first]')?.value,
        lastName: this._element?.querySelector('[data-profile-last]')?.value,
        phone: this._element?.querySelector('[data-profile-phone]')?.value,
      };
      this._handleUpdateProfile(data);
    });
  }

  async _handleLogin(data) {
    const result = await authService.login(data.email, data.password);
    if (!result.success) {
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: result.error, type: 'error' } }));
      return;
    }
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Signed in successfully!', type: 'success' } }));
    this._section = 'profile';
    if (this._container) {
      this._container.innerHTML = this.render('profile');
      this._element = this._container.firstElementChild;
      this._attachEvents();
    }
  }

  async _handleRegister(data) {
    const result = await authService.register({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
    });
    if (!result.success) {
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: result.error, type: 'error' } }));
      return;
    }
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Account created successfully!', type: 'success' } }));
    this._section = 'profile';
    if (this._container) {
      this._container.innerHTML = this.render('profile');
      this._element = this._container.firstElementChild;
      this._attachEvents();
    }
  }

  _handleLogout() {
    authService.logout();
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Signed out', type: 'info' } }));
    this._section = 'login';
    if (this._container) {
      this._container.innerHTML = this.render('login');
      this._element = this._container.firstElementChild;
      this._attachEvents();
    }
    window.location.hash = '#home';
  }

  async _handleUpdateProfile(data) {
    const result = await authService.updateProfile(data);
    if (!result.success) {
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: result.error, type: 'error' } }));
      return;
    }
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Profile updated successfully!', type: 'success' } }));
  }
}

export default AccountPage;
