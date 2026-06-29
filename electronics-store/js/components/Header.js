import { store } from '../state/Store.js';
import { MEGA_MENU_CATEGORIES } from '../utils/constants.js';
import { debounce } from '../utils/index.js';

export class Header {
  _element;
  _container;
  _unsubscribe;
  _searchTimeout;
  _isScrolled;
  _mobileMenuOpen;
  _searchOpen;

  constructor() {
    this._element = null;
    this._container = null;
    this._unsubscribe = null;
    this._searchTimeout = null;
    this._isScrolled = false;
    this._mobileMenuOpen = false;
    this._searchOpen = false;
  }

  render() {
    const state = store.getState();
    const cartCount = state.cart?.count || 0;
    const wishlistCount = state.wishlist?.items?.length || 0;
    const user = state.user;

    return `
      <div class="header__wrapper">
        <div class="header__top">
          <div class="container header__container">
            <button class="header__mobile-toggle" aria-label="Open menu" data-mobile-toggle>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>

            ${this._renderLogo()}

            <div class="header__search" data-header-search>
              <div class="header__search-inner">
                <svg class="header__search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="search" class="header__search-input" placeholder="Search products..." aria-label="Search products" data-search-input autocomplete="off">
                <button class="header__search-clear" aria-label="Clear search" data-search-clear hidden>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div class="header__search-dropdown" data-search-dropdown hidden></div>
            </div>

            <div class="header__actions">
              ${this._renderWishlistIcon(wishlistCount)}
              ${this._renderCartIcon(cartCount)}
              ${this._renderUserMenu(user)}
            </div>
          </div>
        </div>

        <nav class="header__nav" data-header-nav aria-label="Main navigation">
          <div class="container">
            <ul class="header__nav-list">
              <li class="header__nav-item">
                <a href="#home" class="header__nav-link" data-nav-link>Home</a>
              </li>
              <li class="header__nav-item header__nav-item--mega">
                <a href="#products" class="header__nav-link" data-nav-link data-mega-trigger>
                  Products
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </a>
                <div class="mega-menu" data-mega-menu>
                  <div class="container">
                    <div class="mega-menu__grid">
                      ${this._renderMegaMenuColumns()}
                    </div>
                  </div>
                </div>
              </li>
              <li class="header__nav-item">
                <a href="#products?filter=sale" class="header__nav-link" data-nav-link>Deals</a>
              </li>
              <li class="header__nav-item">
                <a href="#new-arrivals" class="header__nav-link" data-nav-link>New Arrivals</a>
              </li>
              <li class="header__nav-item">
                <a href="#compare" class="header__nav-link" data-nav-link>Compare</a>
              </li>
              <li class="header__nav-item">
                <a href="#account/orders" class="header__nav-link" data-nav-link>Orders</a>
              </li>
            </ul>
          </div>
        </nav>

        ${this._renderMobileMenu()}
      </div>
    `;
  }

  _renderLogo() {
    return `
      <a href="#home" class="header__logo" aria-label="EliteElectronics Home">
        <img src="../images/logo.svg" alt="EliteElectronics" class="header__logo-img" width="140" height="35">
      </a>
    `;
  }

  _renderWishlistIcon(count) {
    return `
      <a href="#wishlist" class="header__action-btn" aria-label="Wishlist (${count} items)" data-wishlist-link>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
        ${count > 0 ? `<span class="header__badge" data-wishlist-count>${count > 99 ? '99+' : count}</span>` : ''}
      </a>
    `;
  }

  _renderCartIcon(count) {
    return `
      <button class="header__action-btn" aria-label="Open cart (${count} items)" data-cart-toggle>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
        ${count > 0 ? `<span class="header__badge" data-cart-count>${count > 99 ? '99+' : count}</span>` : ''}
      </button>
    `;
  }

  _renderUserMenu(user) {
    if (user) {
      return `
        <div class="header__user-menu" data-user-menu>
          <button class="header__action-btn header__user-btn" aria-label="Account menu" data-user-toggle>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </button>
          <div class="header__user-dropdown" data-user-dropdown hidden>
            <div class="header__user-info">
              <span class="header__user-name">${user.name || user.email || 'User'}</span>
              <span class="header__user-email">${user.email || ''}</span>
            </div>
            <hr>
            <a href="#account/profile" class="header__dropdown-link" data-nav-link>My Profile</a>
            <a href="#account/orders" class="header__dropdown-link" data-nav-link>My Orders</a>
            <a href="#account/addresses" class="header__dropdown-link" data-nav-link>Addresses</a>
            <a href="#account/settings" class="header__dropdown-link" data-nav-link>Settings</a>
            <hr>
            <button class="header__dropdown-link header__dropdown-link--danger" data-logout-btn>Sign Out</button>
          </div>
        </div>
      `;
    }
    return `
      <a href="#account/login" class="header__action-btn" aria-label="Sign in" data-login-link>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
          <polyline points="10 17 15 12 10 7"></polyline>
          <line x1="15" y1="12" x2="3" y2="12"></line>
        </svg>
      </a>
    `;
  }

  _renderMegaMenuColumns() {
    const mid = Math.ceil(MEGA_MENU_CATEGORIES.length / 2);
    const col1 = MEGA_MENU_CATEGORIES.slice(0, mid);
    const col2 = MEGA_MENU_CATEGORIES.slice(mid);

    return `
      <div class="mega-menu__col">
        <h3 class="mega-menu__title">Categories</h3>
        <ul class="mega-menu__list">
          ${col1.map(cat => `
            <li><a href="#products?category=${cat.slug}" class="mega-menu__link">${cat.name}</a></li>
          `).join('')}
        </ul>
      </div>
      <div class="mega-menu__col">
        <h3 class="mega-menu__title">&nbsp;</h3>
        <ul class="mega-menu__list">
          ${col2.map(cat => `
            <li><a href="#products?category=${cat.slug}" class="mega-menu__link">${cat.name}</a></li>
          `).join('')}
        </ul>
      </div>
      <div class="mega-menu__col mega-menu__col--featured">
        <div class="mega-menu__featured">
          <h3 class="mega-menu__featured-title">Summer Sale</h3>
          <p class="mega-menu__featured-text">Up to 40% off selected items</p>
          <a href="#products?filter=sale" class="btn btn-primary btn-sm">Shop Now</a>
        </div>
      </div>
    `;
  }

  _renderMobileMenu() {
    return `
      <div class="mobile-menu" data-mobile-menu aria-label="Mobile navigation" role="dialog" aria-modal="true" hidden>
        <div class="mobile-menu__header">
          <span class="mobile-menu__title">Menu</span>
          <button class="mobile-menu__close" aria-label="Close menu" data-mobile-close>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <nav class="mobile-menu__body">
          <ul class="mobile-menu__list">
            <li class="mobile-menu__item"><a href="#home" class="mobile-menu__link">Home</a></li>
            <li class="mobile-menu__item">
              <button class="mobile-menu__link mobile-menu__link--toggle" data-mobile-category-toggle>
                Categories
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <ul class="mobile-menu__sublist" data-mobile-sublist hidden>
                ${MEGA_MENU_CATEGORIES.map(cat => `
                  <li><a href="#products?category=${cat.slug}" class="mobile-menu__sublink">${cat.name}</a></li>
                `).join('')}
              </ul>
            </li>
            <li class="mobile-menu__item"><a href="#products?filter=sale" class="mobile-menu__link">Deals</a></li>
            <li class="mobile-menu__item"><a href="#new-arrivals" class="mobile-menu__link">New Arrivals</a></li>
            <li class="mobile-menu__item"><a href="#compare" class="mobile-menu__link">Compare</a></li>
            <li class="mobile-menu__item"><a href="#account/orders" class="mobile-menu__link">Orders</a></li>
          </ul>
          <hr>
          <ul class="mobile-menu__list">
            <li class="mobile-menu__item"><a href="#account/login" class="mobile-menu__link">Sign In</a></li>
            <li class="mobile-menu__item"><a href="#account/register" class="mobile-menu__link">Create Account</a></li>
          </ul>
        </nav>
      </div>
      <div class="mobile-menu-overlay" data-mobile-overlay hidden></div>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    this._container = container;
    container.innerHTML = this.render();
    this._element = container.querySelector('.header__wrapper');
    this._attachEvents();
    this._subscribeToState();
  }

  update() {
    if (!this._container) return;
    const scrollY = window.scrollY;
    const mobileMenuState = this._mobileMenuOpen;
    this._container.innerHTML = this.render();
    this._element = this._container.querySelector('.header__wrapper');
    this._attachEvents();
    window.scrollY = scrollY;
  }

  destroy() {
    if (this._unsubscribe) this._unsubscribe();
    window.removeEventListener('scroll', this._scrollHandler);
    document.removeEventListener('click', this._clickOutsideHandler);
    document.removeEventListener('keydown', this._escapeHandler);
    if (this._container) this._container.innerHTML = '';
    this._element = null;
    this._container = null;
  }

  _attachEvents() {
    window.removeEventListener('scroll', this._scrollHandler);
    this._scrollHandler = () => this._handleScroll();
    window.addEventListener('scroll', this._scrollHandler, { passive: true });

    document.removeEventListener('click', this._clickOutsideHandler);
    this._clickOutsideHandler = (e) => this._handleClickOutside(e);
    document.addEventListener('click', this._clickOutsideHandler);

    document.removeEventListener('keydown', this._escapeHandler);
    this._escapeHandler = (e) => this._handleEscape(e);
    document.addEventListener('keydown', this._escapeHandler);

    this._attachSearchEvents();
    this._attachNavEvents();
    this._attachCartEvents();
    this._attachMobileEvents();
    this._attachUserMenuEvents();
  }

  _subscribeToState() {
    if (this._unsubscribe) this._unsubscribe();
    this._unsubscribe = store.subscribe('*', () => this.update());
  }

  _attachSearchEvents() {
    const input = this._element?.querySelector('[data-search-input]');
    const clearBtn = this._element?.querySelector('[data-search-clear]');
    const dropdown = this._element?.querySelector('[data-search-dropdown]');

    if (!input) return;

    const handleSearch = debounce((query) => {
      if (query.length >= 2) {
        this._searchOpen = true;
        if (dropdown) {
          dropdown.innerHTML = `<div class="header__search-suggestions">
            <div class="header__search-loading">Searching...</div>
          </div>`;
          dropdown.hidden = false;
        }
        window.dispatchEvent(new CustomEvent('search:query', { detail: { query } }));
      } else {
        this._searchOpen = false;
        if (dropdown) dropdown.hidden = true;
      }
    }, 400);

    input.addEventListener('input', (e) => {
      handleSearch(e.target.value);
      if (clearBtn) clearBtn.hidden = !e.target.value;
    });

    input.addEventListener('focus', () => {
      if (input.value.length >= 2 && dropdown) dropdown.hidden = false;
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        input.blur();
        if (dropdown) dropdown.hidden = true;
      }
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.hash = `#search/${encodeURIComponent(input.value.trim())}`;
        if (dropdown) dropdown.hidden = true;
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        input.focus();
        clearBtn.hidden = true;
        if (dropdown) dropdown.hidden = true;
        this._searchOpen = false;
      });
    }
  }

  _attachNavEvents() {
    const megaTrigger = this._element?.querySelector('[data-mega-trigger]');
    const megaMenu = this._element?.querySelector('[data-mega-menu]');

    if (megaTrigger && megaMenu) {
      megaTrigger.addEventListener('mouseenter', () => megaMenu.classList.add('mega-menu--open'));
      megaTrigger.addEventListener('mouseleave', () => megaMenu.classList.remove('mega-menu--open'));

      const megaParent = megaTrigger.closest('.header__nav-item--mega');
      if (megaParent) {
        megaParent.addEventListener('mouseenter', () => megaMenu.classList.add('mega-menu--open'));
        megaParent.addEventListener('mouseleave', () => megaMenu.classList.remove('mega-menu--open'));
      }
    }
  }

  _attachCartEvents() {
    const cartToggle = this._element?.querySelector('[data-cart-toggle]');
    if (cartToggle) {
      cartToggle.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('cart:toggle'));
      });
    }
  }

  _attachMobileEvents() {
    const toggle = this._element?.querySelector('[data-mobile-toggle]');
    const close = this._element?.querySelector('[data-mobile-close]');
    const menu = this._element?.querySelector('[data-mobile-menu]');
    const overlay = this._element?.querySelector('[data-mobile-overlay]');
    const categoryToggle = this._element?.querySelector('[data-mobile-category-toggle]');
    const sublist = this._element?.querySelector('[data-mobile-sublist]');

    const openMobile = () => {
      this._mobileMenuOpen = true;
      if (menu) menu.hidden = false;
      if (overlay) overlay.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        menu?.classList.add('mobile-menu--open');
        overlay?.classList.add('mobile-menu-overlay--open');
      });
    };

    const closeMobile = () => {
      this._mobileMenuOpen = false;
      menu?.classList.remove('mobile-menu--open');
      overlay?.classList.remove('mobile-menu-overlay--open');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (menu) menu.hidden = true;
        if (overlay) overlay.hidden = true;
      }, 300);
    };

    toggle?.addEventListener('click', openMobile);
    close?.addEventListener('click', closeMobile);
    overlay?.addEventListener('click', closeMobile);

    categoryToggle?.addEventListener('click', () => {
      if (sublist) {
        sublist.hidden = !sublist.hidden;
        categoryToggle.classList.toggle('mobile-menu__link--active');
      }
    });
  }

  _attachUserMenuEvents() {
    const userToggle = this._element?.querySelector('[data-user-toggle]');
    const userDropdown = this._element?.querySelector('[data-user-dropdown]');
    const logoutBtn = this._element?.querySelector('[data-logout-btn]');

    if (userToggle && userDropdown) {
      userToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !userDropdown.hidden;
        userDropdown.hidden = isOpen;
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        store.dispatch({ type: 'LOGOUT', payload: null });
        userDropdown.hidden = true;
        window.location.hash = '#home';
      });
    }
  }

  _handleScroll() {
    const header = this._element?.closest('header');
    if (!header) return;
    const scrollY = window.scrollY;
    if (scrollY > 50 && !this._isScrolled) {
      this._isScrolled = true;
      header.classList.add('header--scrolled');
    } else if (scrollY <= 50 && this._isScrolled) {
      this._isScrolled = false;
      header.classList.remove('header--scrolled');
    }
  }

  _handleClickOutside(e) {
    const userDropdown = this._element?.querySelector('[data-user-dropdown]');
    if (userDropdown && !userDropdown.hidden) {
      const userMenu = this._element?.querySelector('[data-user-menu]');
      if (userMenu && !userMenu.contains(e.target)) {
        userDropdown.hidden = true;
      }
    }

    const searchDropdown = this._element?.querySelector('[data-search-dropdown]');
    if (searchDropdown && !searchDropdown.hidden) {
      const searchContainer = this._element?.querySelector('[data-header-search]');
      if (searchContainer && !searchContainer.contains(e.target)) {
        searchDropdown.hidden = true;
      }
    }
  }

  _handleEscape(e) {
    if (e.key === 'Escape') {
      if (this._mobileMenuOpen) {
        const close = this._element?.querySelector('[data-mobile-close]');
        close?.click();
      }
    }
  }
}

export default Header;
