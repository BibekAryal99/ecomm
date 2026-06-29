import { Modal } from './Modal.js';
import { store } from '../state/Store.js';
import { formatPrice, truncate, generateStars } from '../utils/index.js';

export class QuickView {
  _modal;
  _currentProduct;

  constructor() {
    this._modal = new Modal({ size: 'lg', className: 'quick-view-modal' });
    this._currentProduct = null;
  }

  open(product) {
    this._currentProduct = product;
    const html = this.render(product);
    this._modal.setContent({ body: html });
    this._modal.open();
    this._attachEvents();
  }

  close() {
    this._modal.close();
    this._currentProduct = null;
  }

  render(product) {
    if (!product) return '<div class="quick-view__error">Product not available</div>';

    const rating = product.rating || { rate: 0, count: 0 };
    const stars = generateStars(rating.rate || 0);

    return `
      <div class="quick-view">
        <div class="quick-view__gallery">
          <div class="quick-view__main-image">
            <img src="${product.image}" alt="${product.name}" loading="eager">
          </div>
        </div>
        <div class="quick-view__info">
          <p class="quick-view__category">${product.category || ''}</p>
          <h2 class="quick-view__title">${product.name}</h2>
          <div class="quick-view__rating" role="img" aria-label="${rating.rate} out of 5 stars">
            <div class="stars">
              ${Array.from({ length: stars.full }, () => `<svg class="star star--filled" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
              ${Array.from({ length: stars.half }, () => `<svg class="star star--half" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="var(--star-color-empty)"/></linearGradient></defs><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#half)"></polygon></svg>`).join('')}
              ${Array.from({ length: stars.empty }, () => `<svg class="star star--empty" width="16" height="16" viewBox="0 0 24 24" fill="var(--star-color-empty)"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
            </div>
            <span class="quick-view__rating-count">${rating.count} reviews</span>
          </div>
          ${this._renderPricing(product)}
          <p class="quick-view__description">${truncate(product.description, 250)}</p>
          <div class="quick-view__actions">
            <div class="quick-view__quantity">
              <label for="qv-quantity" class="sr-only">Quantity</label>
              <button class="quick-view__qty-btn" data-qv-qty-minus aria-label="Decrease">−</button>
              <input type="number" id="qv-quantity" class="quick-view__qty-input" value="1" min="1" max="99" data-qv-qty>
              <button class="quick-view__qty-btn" data-qv-qty-plus aria-label="Increase">+</button>
            </div>
            <button class="btn btn-primary btn-lg btn-block" data-qv-add-cart>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              Add to Cart — ${formatPrice(product.price)}
            </button>
            <a href="#product/${product.id}" class="btn btn-link">View Full Details</a>
          </div>
        </div>
      </div>
    `;
  }

  _renderPricing(product) {
    if (product.originalPrice && product.price < product.originalPrice) {
      return `
        <div class="quick-view__pricing">
          <span class="quick-view__current-price">${formatPrice(product.price)}</span>
          <span class="quick-view__original-price">${formatPrice(product.originalPrice)}</span>
          <span class="quick-view__discount">Save ${formatPrice(product.originalPrice - product.price)}</span>
        </div>
      `;
    }
    return `
      <div class="quick-view__pricing">
        <span class="quick-view__current-price">${formatPrice(product.price)}</span>
      </div>
    `;
  }

  _attachEvents() {
    const qtyInput = document.querySelector('[data-qv-qty]');
    const qtyPlus = document.querySelector('[data-qv-qty-plus]');
    const qtyMinus = document.querySelector('[data-qv-qty-minus]');
    const addCart = document.querySelector('[data-qv-add-cart]');

    qtyPlus?.addEventListener('click', () => {
      if (qtyInput) {
        const val = Math.min(99, parseInt(qtyInput.value, 10) + 1);
        qtyInput.value = val;
      }
    });

    qtyMinus?.addEventListener('click', () => {
      if (qtyInput) {
        const val = Math.max(1, parseInt(qtyInput.value, 10) - 1);
        qtyInput.value = val;
      }
    });

    addCart?.addEventListener('click', () => {
      if (!this._currentProduct) return;
      const qty = parseInt(qtyInput?.value || '1', 10);
      const p = this._currentProduct;
      store.dispatch({ type: 'CART_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, quantity: qty } });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${p.name} added to cart`, type: 'success' } }));
      this.close();
    });
  }
}

export default QuickView;
