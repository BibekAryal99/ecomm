import { store } from '../state/Store.js';
import { formatPrice, truncate, calculateDiscount, generateStars, lazyLoad } from '../utils/index.js';

export class ProductCard {
  _product;
  _options;
  _element;
  _observer;

  constructor(product, options = {}) {
    this._product = product;
    this._options = {
      view: options.view || 'grid',
      showActions: options.showActions !== false,
      showRating: options.showRating !== false,
      showBadges: options.showBadges !== false,
      lazyImage: options.lazyImage !== false,
      listView: options.listView || false,
      ...options,
    };
    this._element = null;
    this._observer = null;
  }

  render() {
    if (this._options.listView) return this.renderListView();
    return this.renderGridView();
  }

  renderGridView() {
    const p = this._product;
    const discount = p.originalPrice ? calculateDiscount(p.originalPrice, p.price) : 0;
    const inWishlist = store.getState('wishlist').items.some(i => i.id === p.id);
    const inCompare = store.getState('compare').items.some(i => i.id === p.id);

    return `
      <article class="product-card" data-product-id="${p.id}" role="group" aria-label="${p.name}">
        <div class="product-card__image-wrapper">
          <a href="#product/${p.id}" class="product-card__image-link" data-product-link>
            ${this._renderBadges(p, discount)}
            <div class="product-card__image-container">
              <img class="product-card__image" 
                   ${this._options.lazyImage ? `data-src="${p.image}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect fill='%23e2e8f0' width='300' height='300'/%3E%3C/svg%3E"` : `src="${p.image}"`}
                   alt="${p.name}" 
                   loading="${this._options.lazyImage ? 'lazy' : 'eager'}"
                   ${this._options.lazyImage ? 'data-loaded="false"' : ''}>
            </div>
          </a>
          ${this._options.showActions ? `
            <div class="product-card__quick-actions">
              <button class="product-card__action-btn" aria-label="${inWishlist ? 'Remove from' : 'Add to'} wishlist" data-wishlist-btn>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </button>
              <button class="product-card__action-btn" aria-label="Quick view" data-quickview-btn>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
              <button class="product-card__action-btn ${inCompare ? 'product-card__action-btn--active' : ''}" aria-label="${inCompare ? 'Remove from' : 'Add to'} compare" data-compare-btn>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="20" x2="18" y2="10"></line>
                  <line x1="12" y1="20" x2="12" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
              </button>
            </div>
          ` : ''}
        </div>
        <div class="product-card__body">
          <p class="product-card__category">${p.category || ''}</p>
          <h3 class="product-card__title">
            <a href="#product/${p.id}" data-product-link>${truncate(p.name, 60)}</a>
          </h3>
          ${this._options.showRating ? this._renderRating(p.rating) : ''}
          ${this._renderPrice(p, discount)}
          ${this._options.showActions ? `
            <div class="product-card__actions">
              <button class="product-card__add-cart btn btn-primary btn-sm" data-add-cart-btn>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                Add to Cart
              </button>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  renderListView() {
    const p = this._product;
    const discount = p.originalPrice ? calculateDiscount(p.originalPrice, p.price) : 0;
    const inWishlist = store.getState('wishlist').items.some(i => i.id === p.id);

    return `
      <article class="product-card product-card--list" data-product-id="${p.id}" role="group" aria-label="${p.name}">
        <div class="product-card__image-wrapper product-card__image-wrapper--list">
          <a href="#product/${p.id}" data-product-link>
            ${p.badges?.includes('sale') || discount > 0 ? `<span class="product-card__badge product-card__badge--sale">-${discount}%</span>` : ''}
            <img class="product-card__image" src="${p.image}" alt="${p.name}" loading="lazy">
          </a>
        </div>
        <div class="product-card__body product-card__body--list">
          <p class="product-card__category">${p.category || ''}</p>
          <h3 class="product-card__title">
            <a href="#product/${p.id}" data-product-link>${p.name}</a>
          </h3>
          ${this._options.showRating ? this._renderRating(p.rating) : ''}
          <p class="product-card__description">${truncate(p.description, 150)}</p>
          ${this._renderPrice(p, discount)}
        </div>
        <div class="product-card__actions product-card__actions--list">
          <button class="btn btn-primary" data-add-cart-btn>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            Add to Cart
          </button>
          <button class="btn btn-outline" data-quickview-btn>Quick View</button>
          <button class="product-card__action-btn" aria-label="${inWishlist ? 'Remove from' : 'Add to'} wishlist" data-wishlist-btn>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
      </article>
    `;
  }

  _renderBadges(product, discount) {
    const badges = [];
    if (product.badges?.includes('new') || product.isNew) badges.push('New');
    if (product.badges?.includes('sale') || discount > 0) badges.push(`-${discount}%`);
    if (product.badges?.includes('bestseller') || product.bestSeller) badges.push('Best Seller');
    if (product.badges?.includes('trending')) badges.push('Trending');

    if (badges.length === 0) return '';
    return `<div class="product-card__badges">${badges.map((b, i) => {
      const typeMap = { New: 'new', '-': 'sale', 'Best Seller': 'bestseller', Trending: 'trending' };
      const type = Object.entries(typeMap).find(([k]) => b.includes(k))?.[1] || 'default';
      return `<span class="product-card__badge product-card__badge--${type}">${b}</span>`;
    }).join(' ')}</div>`;
  }

  _renderRating(rating) {
    if (!rating) return '';
    const r = rating.rate || rating || 0;
    const stars = generateStars(r);
    const count = rating.count || 0;

    return `
      <div class="product-card__rating" role="img" aria-label="${r} out of 5 stars">
        <div class="stars">
          ${Array.from({ length: stars.full }, () => `<svg class="star star--filled" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
          ${Array.from({ length: stars.half }, () => `<svg class="star star--half" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="var(--star-color-empty)"/></linearGradient></defs><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#half)"></polygon></svg>`).join('')}
          ${Array.from({ length: stars.empty }, () => `<svg class="star star--empty" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" color="var(--star-color-empty)"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
        </div>
        <span class="product-card__rating-count">(${count})</span>
      </div>
    `;
  }

  _renderPrice(product, discount) {
    if (product.originalPrice && product.price < product.originalPrice) {
      return `
        <div class="product-card__price">
          <span class="product-card__price-current">${formatPrice(product.price)}</span>
          <span class="product-card__price-original">${formatPrice(product.originalPrice)}</span>
        </div>
      `;
    }
    return `
      <div class="product-card__price">
        <span class="product-card__price-current">${formatPrice(product.price)}</span>
      </div>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    container.innerHTML = this.render();
    this._element = container.firstElementChild;

    if (this._options.lazyImage && this._element) {
      const img = this._element.querySelector('img[data-src]');
      if (img) {
        this._observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const target = entry.target;
              if (target.dataset.src) target.src = target.dataset.src;
              target.dataset.loaded = 'true';
              this._observer.unobserve(target);
            }
          });
        }, { rootMargin: '200px' });
        this._observer.observe(img);
      }
    }

    this._attachEvents();
  }

  _attachEvents() {
    if (!this._element) return;

    this._element.querySelector('[data-add-cart-btn]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._handleAddToCart();
    });

    this._element.querySelector('[data-wishlist-btn]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._handleWishlist();
    });

    this._element.querySelector('[data-compare-btn]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._handleCompare();
    });

    this._element.querySelector('[data-quickview-btn]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._handleQuickView();
    });

    this._element.querySelector('[data-product-link]')?.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey) return;
    });
  }

  _handleAddToCart() {
    const p = this._product;
    store.dispatch({ type: 'CART_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, quantity: 1 } });
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { product: p } }));
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${p.name} added to cart`, type: 'success' } }));
  }

  _handleWishlist() {
    const p = this._product;
    const inWishlist = store.getState('wishlist').items.some(i => i.id === p.id);
    if (inWishlist) {
      store.dispatch({ type: 'WISHLIST_REMOVE', payload: p.id });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${p.name} removed from wishlist`, type: 'info' } }));
    } else {
      store.dispatch({ type: 'WISHLIST_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, category: p.category } });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${p.name} added to wishlist`, type: 'success' } }));
    }
  }

  _handleCompare() {
    const p = this._product;
    const inCompare = store.getState('compare').items.some(i => i.id === p.id);
    if (inCompare) {
      store.dispatch({ type: 'COMPARE_REMOVE', payload: p.id });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Removed from comparison', type: 'info' } }));
    } else {
      const items = store.getState('compare').items;
      if (items.length >= 4) {
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Maximum 4 products for comparison', type: 'warning' } }));
        return;
      }
      store.dispatch({ type: 'COMPARE_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, category: p.category, rating: p.rating } });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Added to comparison', type: 'success' } }));
    }
  }

  _handleQuickView() {
    window.dispatchEvent(new CustomEvent('quickview:open', { detail: { product: this._product } }));
  }

  destroy() {
    if (this._observer) this._observer.disconnect();
    if (this._element) {
      this._element.innerHTML = '';
      this._element = null;
    }
  }
}

export default ProductCard;
