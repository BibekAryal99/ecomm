import { store } from '../state/Store.js';
import { ProductCard } from '../components/ProductCard.js';
import { formatPrice } from '../utils/index.js';

export class WishlistPage {
  _container;
  _element;
  _unsubscribe;

  constructor() {
    this._container = null;
    this._element = null;
    this._unsubscribe = null;
  }

  render() {
    const wishlist = store.getState('wishlist');
    const items = wishlist.items || [];

    if (items.length === 0) {
      return this._renderEmptyState();
    }

    return `
      <div class="wishlist-page">
        <div class="container">
          <div class="wishlist-page__header">
            <div>
              <h1 class="wishlist-page__title">My Wishlist</h1>
              <p class="wishlist-page__count">${items.length} ${items.length === 1 ? 'item' : 'items'}</p>
            </div>
            ${this._renderShareButton(items)}
          </div>
          <div class="wishlist-page__grid">
            ${items.map(item => {
              const card = new ProductCard(item, { showRating: true });
              return `
                <div class="wishlist-item" data-wishlist-item="${item.id}">
                  ${card.renderGridView()}
                  <div class="wishlist-item__overlay">
                    <button class="btn btn-primary btn-sm" data-move-to-cart="${item.id}">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <path d="M16 10a4 4 0 0 1-8 0"></path>
                      </svg>
                      Move to Cart
                    </button>
                    <button class="btn btn-outline btn-sm" data-remove-wishlist="${item.id}">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      Remove
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="wishlist-page">
        <div class="container">
          <div class="wishlist-page__empty">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <h2>Your wishlist is empty</h2>
            <p>Save your favorite items to revisit later.</p>
            <a href="#products" class="btn btn-primary btn-lg">Browse Products</a>
          </div>
        </div>
      </div>
    `;
  }

  _renderShareButton(items) {
    if (items.length === 0) return '';
    return `
      <button class="btn btn-outline" data-share-wishlist aria-label="Share wishlist">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
          <polyline points="16 6 12 2 8 6"></polyline>
          <line x1="12" y1="2" x2="12" y2="15"></line>
        </svg>
        Share Wishlist
      </button>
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
    this._element?.querySelectorAll('[data-remove-wishlist]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.removeWishlist, 10);
        this._handleRemove(id);
      });
    });

    this._element?.querySelectorAll('[data-move-to-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.moveToCart, 10);
        this._handleMoveToCart(id);
      });
    });

    this._element?.querySelector('[data-share-wishlist]')?.addEventListener('click', () => this._handleShare());
  }

  _subscribeToState() {
    if (this._unsubscribe) this._unsubscribe();
    this._unsubscribe = store.subscribe('*', (action) => {
      if (action && action.type && action.type.startsWith('WISHLIST_')) {
        this.update();
      }
    });
  }

  _handleRemove(id) {
    store.dispatch({ type: 'WISHLIST_REMOVE', payload: id });
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Removed from wishlist', type: 'info' } }));
  }

  _handleMoveToCart(id) {
    const item = store.getState('wishlist').items.find(i => i.id === id);
    if (item) {
      store.dispatch({ type: 'CART_ADD', payload: { ...item, quantity: 1 } });
      store.dispatch({ type: 'WISHLIST_REMOVE', payload: id });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${item.name} moved to cart`, type: 'success' } }));
    }
  }

  _handleShare() {
    const items = store.getState('wishlist').items;
    const text = `Check out my wishlist from EliteElectronics: ${items.map(i => i.name).join(', ')}`;
    if (navigator.share) {
      navigator.share({ title: 'My Wishlist', text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Wishlist copied to clipboard', type: 'success' } }));
      }).catch(() => {});
    }
  }
}

export default WishlistPage;
