import { store } from '../state/Store.js';
import { formatPrice, truncate } from '../utils/index.js';

export class ComparePage {
  _container;
  _element;
  _unsubscribe;

  constructor() {
    this._container = null;
    this._element = null;
    this._unsubscribe = null;
  }

  render() {
    const compare = store.getState('compare');
    const items = compare.items || [];

    if (items.length === 0) {
      return this._renderEmptyState();
    }

    return `
      <div class="compare-page">
        <div class="container">
          <div class="compare-page__header">
            <h1 class="compare-page__title">Compare Products</h1>
            <p class="compare-page__count">${items.length} of 4 products</p>
          </div>
          ${this._renderCompareTable(items)}
          ${items.length < 4 ? this._renderAddMore() : ''}
        </div>
      </div>
    `;
  }

  _renderCompareTable(items) {
    const specs = [
      { label: 'Image', key: 'image', type: 'image' },
      { label: 'Name', key: 'name', type: 'text' },
      { label: 'Price', key: 'price', type: 'price' },
      { label: 'Rating', key: 'rating', type: 'rating' },
      { label: 'Category', key: 'category', type: 'text' },
      { label: 'Description', key: 'description', type: 'text' },
    ];

    return `
      <div class="compare-table-wrapper">
        <table class="compare-table">
          <tbody>
            <tr class="compare-table__row compare-table__row--actions">
              <th class="compare-table__label"></th>
              ${items.map(item => `
                <td class="compare-table__cell compare-table__cell--action">
                  <button class="compare-table__remove" data-remove="${item.id}" aria-label="Remove ${item.name}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </td>
              `).join('')}
              ${items.length < 4 ? `<td class="compare-table__cell compare-table__cell--empty"></td>` : ''}
            </tr>
            ${specs.map(spec => `
              <tr class="compare-table__row">
                <th class="compare-table__label">${spec.label}</th>
                ${items.map(item => `
                  <td class="compare-table__cell">
                    ${spec.type === 'image' ? `<img src="${item.image}" alt="${item.name}" class="compare-table__image">` : ''}
                    ${spec.type === 'text' ? `<span class="compare-table__text">${spec.key === 'description' ? truncate(item[spec.key] || 'N/A', 100) : item[spec.key] || 'N/A'}</span>` : ''}
                    ${spec.type === 'price' ? `<span class="compare-table__price">${formatPrice(item.price)}</span>` : ''}
                    ${spec.type === 'rating' ? `
                      <div class="compare-table__rating">
                        <span class="compare-table__stars">
                          ${Array.from({ length: 5 }, (_, i) =>
                            `<svg width="14" height="14" viewBox="0 0 24 24" fill="${i < Math.round((item.rating?.rate || 0)) ? 'var(--star-color)' : 'var(--star-color-empty)'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
                          ).join('')}
                        </span>
                        <span>(${item.rating?.count || 0})</span>
                      </div>
                    ` : ''}
                  </td>
                `).join('')}
                ${items.length < 4 ? `<td class="compare-table__cell compare-table__cell--empty"></td>` : ''}
              </tr>
            `).join('')}
            <tr class="compare-table__row">
              <th class="compare-table__label">Actions</th>
              ${items.map(item => `
                <td class="compare-table__cell">
                  <a href="#product/${item.id}" class="btn btn-outline btn-sm btn-block">View Details</a>
                  <button class="btn btn-primary btn-sm btn-block" data-add-cart-compare="${item.id}">Add to Cart</button>
                </td>
              `).join('')}
              ${items.length < 4 ? `<td class="compare-table__cell compare-table__cell--empty"></td>` : ''}
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  _renderAddMore() {
    return `
      <div class="compare-add-more">
        <a href="#products" class="compare-add-more__btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Add Product to Compare</span>
        </a>
      </div>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="compare-page">
        <div class="container">
          <div class="compare-page__empty">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
            <h2>No products to compare</h2>
            <p>Add products to compare their features side by side.</p>
            <a href="#products" class="btn btn-primary btn-lg">Browse Products</a>
          </div>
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
    this._element?.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.remove, 10);
        this._handleRemove(id);
      });
    });

    this._element?.querySelectorAll('[data-add-cart-compare]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.addCartCompare, 10);
        const item = store.getState('compare').items.find(i => i.id === id);
        if (item) {
          store.dispatch({ type: 'CART_ADD', payload: { ...item, quantity: 1 } });
          window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${item.name} added to cart`, type: 'success' } }));
        }
      });
    });
  }

  _subscribeToState() {
    if (this._unsubscribe) this._unsubscribe();
    this._unsubscribe = store.subscribe('*', (action) => {
      if (action && action.type && action.type.startsWith('COMPARE_')) {
        this.update();
      }
    });
  }

  _handleRemove(id) {
    store.dispatch({ type: 'COMPARE_REMOVE', payload: id });
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Removed from comparison', type: 'info' } }));
  }
}

export default ComparePage;
