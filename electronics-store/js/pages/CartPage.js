import { store } from '../state/Store.js';
import { formatPrice } from '../utils/index.js';
import { Skeleton } from '../components/Skeleton.js';

export class CartPage {
  _container;
  _element;
  _unsubscribe;
  _couponCode;
  _shippingCost;

  constructor() {
    this._container = null;
    this._element = null;
    this._unsubscribe = null;
    this._couponCode = '';
    this._shippingCost = 5.99;
  }

  render() {
    const cart = store.getState('cart');
    const { items, total, count } = cart;

    if (!items || items.length === 0) {
      return this._renderEmptyState();
    }

    return `
      <div class="cart-page">
        <div class="container">
          <div class="cart-page__header">
            <h1 class="cart-page__title">Shopping Cart</h1>
            <p class="cart-page__count">${count} ${count === 1 ? 'item' : 'items'}</p>
          </div>
          <div class="cart-page__layout">
            <div class="cart-page__items">
              ${this._renderCartItems(items)}
              ${this._renderCartActions()}
            </div>
            <div class="cart-page__sidebar">
              ${this._renderCouponSection()}
              ${this._renderCartSummary(total)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderCartItems(items) {
    return `
      <div class="cart-table" role="table" aria-label="Shopping cart items">
        <div class="cart-table__header" role="row">
          <span class="cart-table__header-cell cart-table__header-cell--product" role="columnheader">Product</span>
          <span class="cart-table__header-cell cart-table__header-cell--price" role="columnheader">Price</span>
          <span class="cart-table__header-cell cart-table__header-cell--quantity" role="columnheader">Quantity</span>
          <span class="cart-table__header-cell cart-table__header-cell--total" role="columnheader">Total</span>
          <span class="cart-table__header-cell cart-table__header-cell--remove" role="columnheader"></span>
        </div>
        <div class="cart-table__body" role="rowgroup">
          ${items.map(item => `
            <div class="cart-table__row" role="row" data-cart-item="${item.id}">
              <div class="cart-table__cell cart-table__cell--product" role="cell">
                <div class="cart-item">
                  <div class="cart-item__image">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                  </div>
                  <div class="cart-item__details">
                    <h3 class="cart-item__name">
                      <a href="#product/${item.id}">${item.name}</a>
                    </h3>
                    <p class="cart-item__category">${item.category || ''}</p>
                  </div>
                </div>
              </div>
              <div class="cart-table__cell cart-table__cell--price" role="cell">
                <span class="cart-item__price">${formatPrice(item.price)}</span>
              </div>
              <div class="cart-table__cell cart-table__cell--quantity" role="cell">
                <div class="cart-item__quantity">
                  <button class="cart-item__qty-btn" data-qty-minus aria-label="Decrease quantity">−</button>
                  <input type="number" class="cart-item__qty-input" value="${item.quantity}" min="1" max="99" aria-label="Quantity" data-qty-input>
                  <button class="cart-item__qty-btn" data-qty-plus aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div class="cart-table__cell cart-table__cell--total" role="cell">
                <span class="cart-item__total">${formatPrice(item.price * item.quantity)}</span>
              </div>
              <div class="cart-table__cell cart-table__cell--remove" role="cell">
                <button class="cart-item__remove" data-remove-item aria-label="Remove ${item.name}">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="cart-page__empty">
        <div class="cart-empty">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          <h2 class="cart-empty__title">Your cart is empty</h2>
          <p class="cart-empty__text">Looks like you haven't added any products yet.</p>
          <a href="#products" class="btn btn-primary btn-lg">Continue Shopping</a>
        </div>
      </div>
    `;
  }

  _renderCartActions() {
    return `
      <div class="cart-actions">
        <a href="#products" class="btn btn-outline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
          Continue Shopping
        </a>
        <button class="btn btn-outline btn-danger" data-clear-cart>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          Clear Cart
        </button>
      </div>
    `;
  }

  _renderCouponSection() {
    return `
      <div class="cart-coupon">
        <h3 class="cart-coupon__title">Apply Coupon</h3>
        <div class="cart-coupon__form">
          <label for="coupon-input" class="sr-only">Coupon code</label>
          <input type="text" id="coupon-input" class="cart-coupon__input" placeholder="Enter coupon code" value="${this._couponCode}" data-coupon-input>
          <button class="cart-coupon__apply btn btn-outline" data-coupon-apply>Apply</button>
        </div>
        <div class="cart-coupon__message" data-coupon-message hidden></div>
      </div>
    `;
  }

  _renderCartSummary(total) {
    const shipping = total >= 50 ? 0 : this._shippingCost;
    const grandTotal = total + shipping;

    return `
      <div class="cart-summary">
        <h3 class="cart-summary__title">Order Summary</h3>
        <div class="cart-summary__rows">
          <div class="cart-summary__row">
            <span>Subtotal</span>
            <span>${formatPrice(total)}</span>
          </div>
          <div class="cart-summary__row">
            <span>Shipping</span>
            <span>${shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
          </div>
          ${this._couponCode ? `
            <div class="cart-summary__row cart-summary__row--discount">
              <span>Discount</span>
              <span>-${formatPrice(total * 0.1)}</span>
            </div>
          ` : ''}
          <div class="cart-summary__row cart-summary__row--total">
            <span>Total</span>
            <span>${formatPrice(this._couponCode ? grandTotal - total * 0.1 : grandTotal)}</span>
          </div>
        </div>
        <a href="#checkout" class="btn btn-primary btn-lg btn-block">
          Proceed to Checkout
        </a>
        ${shipping > 0 ? `<p class="cart-summary__free-shipping">Add ${formatPrice(50 - total)} more for free shipping</p>` : '<p class="cart-summary__free-shipping cart-summary__free-shipping--eligible">Your order qualifies for free shipping!</p>'}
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
    this._element = container.firstElementChild;
    this._attachEvents();
    this._subscribeToState();
  }

  update() {
    if (!this._container) return;
    this._container.innerHTML = this.render();
    this._element = this._container.firstElementChild;
    if (this._element) this._attachEvents();
  }

  destroy() {
    if (this._unsubscribe) this._unsubscribe();
    this._container = null;
    this._element = null;
  }

  _attachEvents() {
    this._element?.querySelectorAll('[data-qty-plus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('[data-qty-input]');
        if (input) {
          const newVal = Math.min(99, parseInt(input.value, 10) + 1);
          input.value = newVal;
          const row = btn.closest('[data-cart-item]');
          const id = parseInt(row?.dataset.cartItem, 10);
          this._handleQuantityChange(id, newVal);
        }
      });
    });

    this._element?.querySelectorAll('[data-qty-minus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('[data-qty-input]');
        if (input) {
          const newVal = Math.max(1, parseInt(input.value, 10) - 1);
          input.value = newVal;
          const row = btn.closest('[data-cart-item]');
          const id = parseInt(row?.dataset.cartItem, 10);
          this._handleQuantityChange(id, newVal);
        }
      });
    });

    this._element?.querySelectorAll('[data-qty-input]').forEach(input => {
      input.addEventListener('change', () => {
        let val = parseInt(input.value, 10);
        if (isNaN(val) || val < 1) val = 1;
        if (val > 99) val = 99;
        input.value = val;
        const row = input.closest('[data-cart-item]');
        const id = parseInt(row?.dataset.cartItem, 10);
        this._handleQuantityChange(id, val);
      });
    });

    this._element?.querySelectorAll('[data-remove-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const row = btn.closest('[data-cart-item]');
        const id = parseInt(row?.dataset.cartItem, 10);
        this._handleRemoveItem(id);
      });
    });

    this._element?.querySelector('[data-clear-cart]')?.addEventListener('click', () => {
      store.dispatch({ type: 'CART_CLEAR' });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Cart cleared', type: 'info' } }));
    });

    this._element?.querySelector('[data-coupon-apply]')?.addEventListener('click', () => {
      const input = this._element?.querySelector('[data-coupon-input]');
      const code = input?.value.trim() || '';
      this._handleApplyCoupon(code);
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
      const item = store.getState('cart').items.find(i => i.id === id);
      if (item) {
        store.dispatch({ type: 'CART_UPDATE_QTY', payload: { id, quantity: qty } });
      }
    }
  }

  _handleRemoveItem(id) {
    if (id) {
      store.dispatch({ type: 'CART_REMOVE', payload: id });
    }
  }

  _handleApplyCoupon(code) {
    if (!code) return;
    this._couponCode = code;
    const msg = this._element?.querySelector('[data-coupon-message]');
    if (code.toUpperCase() === 'SAVE10') {
      if (msg) {
        msg.textContent = 'Coupon applied! 10% discount';
        msg.className = 'cart-coupon__message cart-coupon__message--success';
        msg.hidden = false;
      }
    } else {
      if (msg) {
        msg.textContent = 'Invalid coupon code';
        msg.className = 'cart-coupon__message cart-coupon__message--error';
        msg.hidden = false;
      }
    }
    this.update();
  }
}

export default CartPage;
