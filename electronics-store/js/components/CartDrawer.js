import { store } from '../state/Store.js';
import { formatPrice } from '../utils/index.js';

export class CartDrawer {
  _element;
  _overlay;
  _container;
  _unsubscribe;
  _isOpen;

  constructor() {
    this._element = null;
    this._overlay = null;
    this._container = null;
    this._unsubscribe = null;
    this._isOpen = false;
  }

  render() {
    const state = store.getState();
    const cart = state.cart || { items: [], count: 0, total: 0 };

    return `
      <div class="cart-drawer" data-cart-drawer role="dialog" aria-modal="true" aria-label="Shopping Cart" hidden>
        <div class="cart-drawer__overlay" data-cart-overlay></div>
        <div class="cart-drawer__panel">
          ${this._renderHeader(cart)}
          <div class="cart-drawer__body" data-cart-body>
            ${cart.items.length === 0 ? this._renderEmptyState() : this._renderCartItems(cart.items)}
          </div>
          ${cart.items.length > 0 ? this._renderFooter(cart) : ''}
        </div>
      </div>
    `;
  }

  _renderHeader(cart) {
    return `
      <div class="cart-drawer__header">
        <h2 class="cart-drawer__title">
          Shopping Cart
          <span class="cart-drawer__count">(${cart.count} ${cart.count === 1 ? 'item' : 'items'})</span>
        </h2>
        <button class="cart-drawer__close" aria-label="Close cart" data-cart-close>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
  }

  _renderCartItems(items) {
    return `
      <ul class="cart-drawer__items" role="list">
        ${items.map(item => `
          <li class="cart-drawer__item" data-cart-item="${item.id}" role="listitem">
            <div class="cart-drawer__item-image">
              <img src="${item.image}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-drawer__item-details">
              <h3 class="cart-drawer__item-name">
                <a href="#product/${item.id}">${item.name}</a>
              </h3>
              <div class="cart-drawer__item-price">${formatPrice(item.price)}</div>
              <div class="cart-drawer__item-actions">
                <div class="cart-drawer__quantity">
                  <button class="cart-drawer__qty-btn" data-qty-minus aria-label="Decrease quantity">−</button>
                  <input type="number" class="cart-drawer__qty-input" value="${item.quantity}" min="1" max="99" aria-label="Quantity" data-qty-input>
                  <button class="cart-drawer__qty-btn" data-qty-plus aria-label="Increase quantity">+</button>
                </div>
                <button class="cart-drawer__remove" data-remove-item aria-label="Remove ${item.name}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </li>
        `).join('')}
      </ul>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="cart-drawer__empty">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
        <h3 class="cart-drawer__empty-title">Your cart is empty</h3>
        <p class="cart-drawer__empty-text">Looks like you haven't added anything yet.</p>
        <button class="btn btn-primary" data-cart-continue>Continue Shopping</button>
      </div>
    `;
  }

  _renderFooter(cart) {
    return `
      <div class="cart-drawer__footer">
        <div class="cart-drawer__summary">
          <div class="cart-drawer__summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(cart.total)}</span>
          </div>
          <div class="cart-drawer__summary-row cart-drawer__summary-row--shipping">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div class="cart-drawer__summary-row cart-drawer__summary-row--total">
            <span>Total</span>
            <span>${formatPrice(cart.total)}</span>
          </div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-checkout-btn>
          Checkout — ${formatPrice(cart.total)}
        </button>
        <button class="btn btn-link btn-block" data-cart-continue>Continue Shopping</button>
      </div>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    this._container = container;
    container.innerHTML = this.render();
    this._element = container.querySelector('[data-cart-drawer]');
    this._overlay = container.querySelector('[data-cart-overlay]');
    this._attachEvents();
    this._subscribeToState();
  }

  open() {
    if (!this._element) return;
    this._isOpen = true;
    this._element.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      this._element.classList.add('cart-drawer--open');
    });
  }

  close() {
    if (!this._element) return;
    this._isOpen = false;
    this._element.classList.remove('cart-drawer--open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!this._isOpen) this._element.hidden = true;
    }, 350);
  }

  toggle() {
    if (this._isOpen) this.close();
    else this.open();
  }

  update() {
    if (!this._container) return;
    const wasOpen = this._isOpen;
    this._container.innerHTML = this.render();
    this._element = this._container.querySelector('[data-cart-drawer]');
    this._overlay = this._container.querySelector('[data-cart-overlay]');
    this._attachEvents();
    if (wasOpen) {
      this._element.hidden = false;
      requestAnimationFrame(() => {
        this._element.classList.add('cart-drawer--open');
      });
    }
  }

  destroy() {
    if (this._unsubscribe) this._unsubscribe();
    if (this._container) this._container.innerHTML = '';
    document.body.style.overflow = '';
    this._element = null;
    this._overlay = null;
    this._container = null;
  }

  _attachEvents() {
    this._element?.querySelector('[data-cart-close]')?.addEventListener('click', () => this.close());
    this._overlay?.addEventListener('click', () => this.close());

    document.querySelectorAll('[data-cart-continue]').forEach(el => {
      el.addEventListener('click', () => {
        this.close();
        window.location.hash = '#products';
      });
    });

    this._element?.querySelector('[data-checkout-btn]')?.addEventListener('click', () => {
      this.close();
      window.location.hash = '#checkout';
    });

    this._element?.querySelectorAll('[data-qty-plus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('[data-qty-input]');
        if (input) {
          const newVal = parseInt(input.value, 10) + 1;
          if (newVal <= 99) {
            input.value = newVal;
            const item = btn.closest('[data-cart-item]');
            const id = parseInt(item?.dataset.cartItem, 10);
            this._handleQuantityChange(id, newVal);
          }
        }
      });
    });

    this._element?.querySelectorAll('[data-qty-minus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('[data-qty-input]');
        if (input) {
          const newVal = parseInt(input.value, 10) - 1;
          if (newVal >= 1) {
            input.value = newVal;
            const item = btn.closest('[data-cart-item]');
            const id = parseInt(item?.dataset.cartItem, 10);
            this._handleQuantityChange(id, newVal);
          }
        }
      });
    });

    this._element?.querySelectorAll('[data-qty-input]').forEach(input => {
      input.addEventListener('change', () => {
        let val = parseInt(input.value, 10);
        if (isNaN(val) || val < 1) val = 1;
        if (val > 99) val = 99;
        input.value = val;
        const item = input.closest('[data-cart-item]');
        const id = parseInt(item?.dataset.cartItem, 10);
        this._handleQuantityChange(id, val);
      });
    });

    this._element?.querySelectorAll('[data-remove-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('[data-cart-item]');
        const id = parseInt(item?.dataset.cartItem, 10);
        this._handleRemoveItem(id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._isOpen) this.close();
    });
  }

  _subscribeToState() {
    if (this._unsubscribe) this._unsubscribe();
    this._unsubscribe = store.subscribe('*', (action) => {
      if (action && action.type && action.type.startsWith('CART_')) {
        this.update();
      }
    });
  }

  _handleQuantityChange(id, qty) {
    if (id) {
      store.dispatch({ type: 'CART_UPDATE_QTY', payload: { id, quantity: qty } });
    }
  }

  _handleRemoveItem(id) {
    if (id) {
      store.dispatch({ type: 'CART_REMOVE', payload: id });
    }
  }
}

export default CartDrawer;
