import { store } from '../state/Store.js';
import { ProductCard } from '../components/ProductCard.js';
import { Skeleton } from '../components/Skeleton.js';
import { formatPrice, debounce } from '../utils/index.js';
import { PRODUCT_SORT_OPTIONS, ITEMS_PER_PAGE } from '../utils/constants.js';

export class ProductsPage {
  _container;
  _element;
  _products;
  _filteredProducts;
  _filters;
  _currentPage;
  _isLoading;
  _viewMode;
  _skeleton;

  constructor() {
    this._container = null;
    this._element = null;
    this._products = [];
    this._filteredProducts = [];
    this._filters = { category: '', sort: 'featured', search: '', minPrice: '', maxPrice: '', rating: '' };
    this._currentPage = 1;
    this._isLoading = false;
    this._viewMode = 'grid';
    this._skeleton = new Skeleton();
  }

  async load(filters = {}) {
    this._isLoading = true;
    try {
      const { createApiClient } = await import('../api/index.js');
      const api = createApiClient();
      const products = await api.getAllProducts();
      this._products = products;
      this._filters = { ...this._filters, ...this._parseFiltersFromURL(), ...filters };
      this._applyFilters();
      this._isLoading = false;
      return products;
    } catch (err) {
      this._isLoading = false;
      store.setState({ products: { items: [], loading: false, error: err.message } });
      throw err;
    }
  }

  render() {
    if (this._isLoading) {
      return `
        <div class="products-page">
          <div class="container">
            <div class="products-page__loading">
              ${Array.from({ length: 8 }, () => this._skeleton.renderProductCardSkeleton()).join('')}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="products-page">
        <div class="products-page__header">
          <div class="container">
            <h1 class="products-page__title">${this._filters.category ? this._filters.category.charAt(0).toUpperCase() + this._filters.category.slice(1) : 'All Products'}</h1>
            ${this._renderBreadcrumb()}
          </div>
        </div>
        <div class="container">
          <div class="products-page__layout">
            <aside class="products-page__sidebar" aria-label="Filters">
              ${this._renderFilterSidebar()}
            </aside>
            <div class="products-page__main">
              ${this._renderActiveFilters()}
              ${this._renderControlsBar()}
              ${this._filteredProducts.length === 0 ? this._renderEmptyState() : this._renderProductGrid()}
              ${this._renderPagination()}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderBreadcrumb() {
    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="#home">Home</a></li>
          <li><a href="#products">Products</a></li>
          ${this._filters.category ? `<li aria-current="page">${this._filters.category}</li>` : '<li aria-current="page">All Products</li>'}
        </ol>
      </nav>
    `;
  }

  _renderControlsBar() {
    return `
      <div class="products-page__controls">
        <p class="products-page__result-count">
          Showing <strong>${this._filteredProducts.length}</strong> ${this._filteredProducts.length === 1 ? 'product' : 'products'}
          ${this._filters.category ? `in <strong>${this._filters.category}</strong>` : ''}
        </p>
        <div class="products-page__controls-right">
          <div class="products-page__sort">
            <label for="sort-select" class="sr-only">Sort by</label>
            <select id="sort-select" class="form-select" data-sort-select>
              ${PRODUCT_SORT_OPTIONS.map(opt =>
                `<option value="${opt.value}" ${this._filters.sort === opt.value ? 'selected' : ''}>${opt.label}</option>`
              ).join('')}
            </select>
          </div>
          <div class="products-page__view-toggle" role="group" aria-label="View mode">
            <button class="products-page__view-btn ${this._viewMode === 'grid' ? 'products-page__view-btn--active' : ''}" data-view-grid aria-label="Grid view">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
            </button>
            <button class="products-page__view-btn ${this._viewMode === 'list' ? 'products-page__view-btn--active' : ''}" data-view-list aria-label="List view">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  _renderActiveFilters() {
    const active = [];
    if (this._filters.category) active.push({ key: 'category', label: this._filters.category });
    if (this._filters.minPrice) active.push({ key: 'minPrice', label: `Min: $${this._filters.minPrice}` });
    if (this._filters.maxPrice) active.push({ key: 'maxPrice', label: `Max: $${this._filters.maxPrice}` });
    if (this._filters.rating) active.push({ key: 'rating', label: `${this._filters.rating}★ & up` });
    if (this._filters.search) active.push({ key: 'search', label: `"${this._filters.search}"` });

    if (active.length === 0) return '';

    return `
      <div class="products-page__active-filters">
        <span class="products-page__filter-label">Filters:</span>
        ${active.map(f => `
          <button class="products-page__filter-tag" data-remove-filter="${f.key}">
            ${f.label}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        `).join('')}
        <button class="products-page__filter-clear" data-clear-filters>Clear All</button>
      </div>
    `;
  }

  _renderFilterSidebar() {
    const categories = store.getState('categories') || [];

    return `
      <div class="filter-sidebar">
        <div class="filter-section">
          <h3 class="filter-section__title">
            <button class="filter-section__toggle" aria-expanded="true" data-filter-toggle>
              Category
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </h3>
          <div class="filter-section__content" data-filter-content>
            <ul class="filter-list">
              <li>
                <button class="filter-link ${!this._filters.category ? 'filter-link--active' : ''}" data-filter-category="">
                  All Categories
                </button>
              </li>
              ${categories.map(cat => `
                <li>
                  <button class="filter-link ${this._filters.category === cat ? 'filter-link--active' : ''}" data-filter-category="${cat}">
                    ${cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>

        <div class="filter-section">
          <h3 class="filter-section__title">
            <button class="filter-section__toggle" aria-expanded="true" data-filter-toggle>
              Price Range
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </h3>
          <div class="filter-section__content" data-filter-content>
            <div class="filter-price">
              <div class="filter-price__inputs">
                <div class="filter-price__field">
                  <label for="min-price" class="sr-only">Min price</label>
                  <span class="filter-price__currency">$</span>
                  <input type="number" id="min-price" class="filter-price__input" placeholder="Min" value="${this._filters.minPrice}" min="0" data-filter-min-price>
                </div>
                <span class="filter-price__sep">to</span>
                <div class="filter-price__field">
                  <label for="max-price" class="sr-only">Max price</label>
                  <span class="filter-price__currency">$</span>
                  <input type="number" id="max-price" class="filter-price__input" placeholder="Max" value="${this._filters.maxPrice}" min="0" data-filter-max-price>
                </div>
              </div>
              <button class="btn btn-sm btn-outline btn-block" data-apply-price>Apply</button>
            </div>
          </div>
        </div>

        <div class="filter-section">
          <h3 class="filter-section__title">
            <button class="filter-section__toggle" aria-expanded="true" data-filter-toggle>
              Rating
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </h3>
          <div class="filter-section__content" data-filter-content>
            <ul class="filter-rating">
              ${[4, 3, 2, 1].map(r => `
                <li>
                  <button class="filter-rating__btn ${this._filters.rating == r ? 'filter-rating__btn--active' : ''}" data-filter-rating="${r}">
                    ${Array.from({ length: 5 }, (_, i) =>
                      `<svg width="16" height="16" viewBox="0 0 24 24" fill="${i < r ? 'var(--star-color)' : 'var(--star-color-empty)'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
                    ).join('')}
                    <span>& up</span>
                  </button>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  _renderProductGrid() {
    const start = (this._currentPage - 1) * ITEMS_PER_PAGE;
    const pageProducts = this._filteredProducts.slice(start, start + ITEMS_PER_PAGE);

    if (this._viewMode === 'list') {
      return `
        <div class="product-list">
          ${pageProducts.map(p => new ProductCard(p, { showRating: true, view: 'list' }).renderListView()).join('')}
        </div>
      `;
    }

    return `
      <div class="product-grid product-grid--4">
        ${pageProducts.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}
      </div>
    `;
  }

  _renderPagination() {
    const totalPages = Math.ceil(this._filteredProducts.length / ITEMS_PER_PAGE);
    if (totalPages <= 1) return '';

    return `
      <nav class="pagination" aria-label="Product pagination">
        <button class="pagination__btn ${this._currentPage <= 1 ? 'pagination__btn--disabled' : ''}" data-page="${this._currentPage - 1}" ${this._currentPage <= 1 ? 'disabled' : ''} aria-label="Previous page">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <div class="pagination__pages">
          ${Array.from({ length: totalPages }, (_, i) => i + 1).map(page =>
            page === this._currentPage
              ? `<span class="pagination__page pagination__page--active" aria-current="page">${page}</span>`
              : `<button class="pagination__page" data-page="${page}">${page}</button>`
          ).join('')}
        </div>
        <button class="pagination__btn ${this._currentPage >= totalPages ? 'pagination__btn--disabled' : ''}" data-page="${this._currentPage + 1}" ${this._currentPage >= totalPages ? 'disabled' : ''} aria-label="Next page">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </nav>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="products-page__empty">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <h2>No products found</h2>
        <p>Try adjusting your filters or search terms.</p>
        <button class="btn btn-primary" data-clear-filters>Clear Filters</button>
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
  }

  destroy() {
    this._container = null;
    this._element = null;
  }

  _attachEvents() {
    this._attachViewToggle();
    this._attachSortEvents();
    this._attachFilterEvents();
    this._attachPaginationEvents();
  }

  _attachViewToggle() {
    this._element?.querySelector('[data-view-grid]')?.addEventListener('click', () => {
      this._viewMode = 'grid';
      this._element.querySelector('[data-view-grid]')?.classList.add('products-page__view-btn--active');
      this._element.querySelector('[data-view-list]')?.classList.remove('products-page__view-btn--active');
      const grid = this._element?.querySelector('.product-grid, .product-list');
      if (grid) {
        const products = this._filteredProducts;
        const start = (this._currentPage - 1) * ITEMS_PER_PAGE;
        const page = products.slice(start, start + ITEMS_PER_PAGE);
        grid.outerHTML = `<div class="product-grid product-grid--4">${page.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}</div>`;
      }
    });

    this._element?.querySelector('[data-view-list]')?.addEventListener('click', () => {
      this._viewMode = 'list';
      this._element.querySelector('[data-view-list]')?.classList.add('products-page__view-btn--active');
      this._element.querySelector('[data-view-grid]')?.classList.remove('products-page__view-btn--active');
      const grid = this._element?.querySelector('.product-grid, .product-list');
      if (grid) {
        const products = this._filteredProducts;
        const start = (this._currentPage - 1) * ITEMS_PER_PAGE;
        const page = products.slice(start, start + ITEMS_PER_PAGE);
        grid.outerHTML = `<div class="product-list">${page.map(p => new ProductCard(p, { showRating: true }).renderListView()).join('')}</div>`;
      }
    });
  }

  _attachSortEvents() {
    this._element?.querySelector('[data-sort-select]')?.addEventListener('change', (e) => {
      this._filters.sort = e.target.value;
      this._applyFilters();
      this._currentPage = 1;
      this._updateURL();
      this._reRenderProducts();
    });
  }

  _attachFilterEvents() {
    this._element?.querySelectorAll('[data-filter-category]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._filters.category = btn.dataset.filterCategory;
        this._currentPage = 1;
        this._applyFilters();
        this._updateURL();
        this._reRenderProducts();
      });
    });

    this._element?.querySelector('[data-apply-price]')?.addEventListener('click', () => {
      const min = this._element?.querySelector('[data-filter-min-price]')?.value;
      const max = this._element?.querySelector('[data-filter-max-price]')?.value;
      this._filters.minPrice = min || '';
      this._filters.maxPrice = max || '';
      this._currentPage = 1;
      this._applyFilters();
      this._updateURL();
      this._reRenderProducts();
    });

    this._element?.querySelectorAll('[data-filter-rating]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._filters.rating = btn.dataset.filterRating;
        this._currentPage = 1;
        this._applyFilters();
        this._updateURL();
        this._reRenderProducts();
      });
    });

    this._element?.querySelectorAll('[data-remove-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.removeFilter;
        delete this._filters[key];
        if (key === 'category') this._filters.category = '';
        this._currentPage = 1;
        this._applyFilters();
        this._updateURL();
        this._reRenderProducts();
      });
    });

    this._element?.querySelectorAll('[data-clear-filters]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._filters = { category: '', sort: 'featured', search: '', minPrice: '', maxPrice: '', rating: '' };
        this._currentPage = 1;
        this._applyFilters();
        this._updateURL();
        this._reRenderProducts();
      });
    });

    this._element?.querySelectorAll('[data-filter-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const content = btn.parentElement.nextElementSibling;
        const expanded = btn.getAttribute('aria-expanded') === 'true' ? 'false' : 'true';
        btn.setAttribute('aria-expanded', expanded);
        if (content) content.hidden = expanded === 'false';
      });
    });
  }

  _attachPaginationEvents() {
    this._element?.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const page = parseInt(btn.dataset.page, 10);
        if (page >= 1 && page <= Math.ceil(this._filteredProducts.length / ITEMS_PER_PAGE)) {
          this._currentPage = page;
          window.scrollTo({ top: this._element?.offsetTop - 100, behavior: 'smooth' });
          this._reRenderProducts();
        }
      });
    });
  }

  _applyFilters() {
    let filtered = [...this._products];

    if (this._filters.category) {
      filtered = filtered.filter(p => p.category?.toLowerCase() === this._filters.category.toLowerCase());
    }

    if (this._filters.minPrice) {
      filtered = filtered.filter(p => p.price >= parseFloat(this._filters.minPrice));
    }

    if (this._filters.maxPrice) {
      filtered = filtered.filter(p => p.price <= parseFloat(this._filters.maxPrice));
    }

    if (this._filters.rating) {
      const minRating = parseInt(this._filters.rating, 10);
      filtered = filtered.filter(p => (p.rating?.rate || 0) >= minRating);
    }

    if (this._filters.search) {
      const q = this._filters.search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
      );
    }

    switch (this._filters.sort) {
      case 'price-asc': filtered.sort((a, b) => a.price - b.price); break;
      case 'price-desc': filtered.sort((a, b) => b.price - a.price); break;
      case 'rating': filtered.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)); break;
      case 'name-asc': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'name-desc': filtered.sort((a, b) => b.name.localeCompare(a.name)); break;
      case 'newest': filtered.sort((a, b) => b.id - a.id); break;
      default: break;
    }

    this._filteredProducts = filtered;
  }

  _reRenderProducts() {
    if (!this._element) return;
    const main = this._element.querySelector('.products-page__main');
    if (main) {
      main.innerHTML = `
        ${this._renderActiveFilters()}
        ${this._renderControlsBar()}
        ${this._filteredProducts.length === 0 ? this._renderEmptyState() : this._renderProductGrid()}
        ${this._renderPagination()}
      `;
      this._attachEvents();
    }
  }

  _updateURL() {
    const params = new URLSearchParams();
    if (this._filters.category) params.set('category', this._filters.category);
    if (this._filters.sort && this._filters.sort !== 'featured') params.set('sort', this._filters.sort);
    if (this._filters.minPrice) params.set('minPrice', this._filters.minPrice);
    if (this._filters.maxPrice) params.set('maxPrice', this._filters.maxPrice);
    if (this._filters.rating) params.set('rating', this._filters.rating);
    if (this._filters.search) params.set('search', this._filters.search);
    const qs = params.toString();
    const newHash = qs ? `#products?${qs}` : '#products';
    if (window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }
  }

  _parseFiltersFromURL() {
    const hash = window.location.hash;
    const qsIndex = hash.indexOf('?');
    if (qsIndex === -1) return {};
    const params = new URLSearchParams(hash.slice(qsIndex));
    const filters = {};
    for (const [key, value] of params) {
      if (value) filters[key] = value;
    }
    return filters;
  }
}

export default ProductsPage;
