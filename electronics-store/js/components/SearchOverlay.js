import { store } from '../state/Store.js';
import { storage } from '../storage/index.js';
import { debounce, escapeHtml } from '../utils/index.js';

export class SearchOverlay {
  _element;
  _container;
  _input;
  _resultsContainer;
  _suggestionsContainer;
  _recentContainer;
  _popularContainer;
  _isOpen;
  _selectedIndex;
  _abortController;

  constructor() {
    this._element = null;
    this._container = null;
    this._input = null;
    this._resultsContainer = null;
    this._suggestionsContainer = null;
    this._recentContainer = null;
    this._popularContainer = null;
    this._isOpen = false;
    this._selectedIndex = -1;
    this._abortController = null;
  }

  render() {
    const recentSearches = storage.getRecentSearches();

    return `
      <div class="search-overlay" data-search-overlay role="dialog" aria-modal="true" aria-label="Search" hidden>
        <div class="search-overlay__backdrop" data-search-backdrop></div>
        <div class="search-overlay__panel">
          <div class="search-overlay__header">
            <div class="search-overlay__input-wrapper">
              <svg class="search-overlay__input-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="search" class="search-overlay__input" placeholder="Search products, categories, brands..." aria-label="Search" autocomplete="off" data-search-input>
              <button class="search-overlay__clear" aria-label="Clear search" data-search-clear hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <button class="search-overlay__close" aria-label="Close search" data-search-close>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              <span class="search-overlay__close-text">Esc</span>
            </button>
          </div>

          <div class="search-overlay__body">
            <div class="search-overlay__initial" data-search-initial>
              ${recentSearches.length > 0 ? this._renderRecentSearches(recentSearches) : ''}
              ${this._renderPopularSearches()}
            </div>
            <div class="search-overlay__suggestions" data-search-suggestions hidden></div>
            <div class="search-overlay__results" data-search-results hidden></div>
            <div class="search-overlay__empty" data-search-empty hidden>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" color="var(--color-border-dark)">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <h3>No results found</h3>
              <p>Try adjusting your search terms or browse our categories.</p>
            </div>
            <div class="search-overlay__loading" data-search-loading hidden>
              <div class="loading-spinner"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderRecentSearches(searches) {
    return `
      <div class="search-overlay__section">
        <div class="search-overlay__section-header">
          <h3 class="search-overlay__section-title">Recent Searches</h3>
          <button class="search-overlay__clear-all" data-clear-recent aria-label="Clear recent searches">Clear</button>
        </div>
        <ul class="search-overlay__recent-list" data-recent-list>
          ${searches.map((s, i) => `
            <li>
              <button class="search-overlay__recent-item" data-recent-item="${i}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>${escapeHtml(s)}</span>
              </button>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }

  _renderPopularSearches() {
    const popular = ['Laptops', 'Headphones', 'Smartphones', 'Gaming', 'Cameras', 'Smart Watches'];
    return `
      <div class="search-overlay__section">
        <h3 class="search-overlay__section-title">Popular Searches</h3>
        <div class="search-overlay__popular-tags">
          ${popular.map(term => `
            <button class="search-overlay__popular-tag" data-popular-term="${term}">${term}</button>
          `).join('')}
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
    this._element = container.querySelector('[data-search-overlay]');
    this._input = this._element?.querySelector('[data-search-input]');
    this._resultsContainer = this._element?.querySelector('[data-search-results]');
    this._suggestionsContainer = this._element?.querySelector('[data-search-suggestions]');
    this._attachEvents();
  }

  open() {
    if (!this._element) return;
    this._isOpen = true;
    this._element.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      this._element.classList.add('search-overlay--open');
      this._input?.focus();
    });
  }

  close() {
    if (!this._element) return;
    this._isOpen = false;
    this._element.classList.remove('search-overlay--open');
    document.body.style.overflow = '';
    if (this._abortController) {
      this._abortController.abort();
      this._abortController = null;
    }
    setTimeout(() => {
      if (!this._isOpen) this._element.hidden = true;
    }, 350);
    this._resetResults();
  }

  toggle() {
    if (this._isOpen) this.close();
    else this.open();
  }

  _attachEvents() {
    if (!this._element) return;

    this._element.querySelector('[data-search-backdrop]')?.addEventListener('click', () => this.close());
    this._element.querySelector('[data-search-close]')?.addEventListener('click', () => this.close());

    this._element.querySelector('[data-clear-recent]')?.addEventListener('click', () => {
      storage.clearRecentSearches();
      const initial = this._element?.querySelector('[data-search-initial]');
      if (initial) {
        const recentSection = initial.querySelector('.search-overlay__section');
        if (recentSection) recentSection.remove();
      }
    });

    this._element?.querySelectorAll('[data-recent-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.querySelector('span')?.textContent || '';
        this._performSearch(text);
      });
    });

    this._element?.querySelectorAll('[data-popular-term]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._performSearch(btn.textContent || '');
      });
    });

    this._element?.querySelector('[data-search-clear]')?.addEventListener('click', () => {
      if (this._input) {
        this._input.value = '';
        this._input.focus();
        this._resetResults();
      }
    });

    this._handleInput = debounce((e) => {
      const query = e.target.value.trim();
      this._element.querySelector('[data-search-clear]').hidden = !query;
      if (query.length >= 2) {
        this._searchProducts(query);
      } else {
        this._resetResults();
      }
    }, 400);
    this._input?.addEventListener('input', (e) => this._handleInput(e));

    this._input?.addEventListener('keydown', (e) => this._handleKeydown(e));
  }

  _handleKeydown(e) {
    if (e.key === 'Escape') {
      if (this._input?.value) {
        this._input.value = '';
        this._resetResults();
      } else {
        this.close();
      }
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = this._getSearchableItems();
      if (items.length === 0) return;

      if (e.key === 'ArrowDown') {
        this._selectedIndex = Math.min(this._selectedIndex + 1, items.length - 1);
      } else {
        this._selectedIndex = Math.max(this._selectedIndex - 1, 0);
      }

      items.forEach((item, i) => {
        item.classList.toggle('search-overlay__item--selected', i === this._selectedIndex);
      });

      items[this._selectedIndex]?.scrollIntoView({ block: 'nearest' });
    }

    if (e.key === 'Enter') {
      if (this._selectedIndex >= 0) {
        const items = this._getSearchableItems();
        items[this._selectedIndex]?.click();
      } else if (this._input?.value.trim()) {
        const query = this._input.value.trim();
        storage.addRecentSearch(query);
        window.location.hash = `#search/${encodeURIComponent(query)}`;
        this.close();
      }
    }
  }

  _getSearchableItems() {
    const containers = [
      this._suggestionsContainer,
      this._resultsContainer,
    ];
    const items = [];
    containers.forEach(container => {
      if (container && !container.hidden) {
        container.querySelectorAll('[data-search-result], [data-suggestion-item]').forEach(el => items.push(el));
      }
    });
    return items;
  }

  _resetResults() {
    this._selectedIndex = -1;
    const initial = this._element?.querySelector('[data-search-initial]');
    const suggestions = this._suggestionsContainer;
    const results = this._resultsContainer;
    const empty = this._element?.querySelector('[data-search-empty]');
    const loading = this._element?.querySelector('[data-search-loading]');

    if (initial) initial.hidden = false;
    if (suggestions) { suggestions.hidden = true; suggestions.innerHTML = ''; }
    if (results) { results.hidden = true; results.innerHTML = ''; }
    if (empty) empty.hidden = true;
    if (loading) loading.hidden = true;
  }

  async _searchProducts(query) {
    const loading = this._element?.querySelector('[data-search-loading]');
    const initial = this._element?.querySelector('[data-search-initial]');
    const suggestions = this._suggestionsContainer;
    const results = this._resultsContainer;
    const empty = this._element?.querySelector('[data-search-empty]');

    if (initial) initial.hidden = true;
    if (loading) loading.hidden = false;
    if (suggestions) suggestions.hidden = true;
    if (results) results.hidden = true;
    if (empty) empty.hidden = true;

    if (this._abortController) this._abortController.abort();
    this._abortController = new AbortController();

    try {
      const { createApiClient } = await import('../api/index.js');
      const api = createApiClient();
      const products = await api.getAllProducts();

      const filtered = products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description?.toLowerCase().includes(query.toLowerCase()) ||
        p.category?.toLowerCase().includes(query.toLowerCase())
      );

      if (loading) loading.hidden = true;

      if (filtered.length === 0) {
        if (empty) empty.hidden = false;
        return;
      }

      const topResults = filtered.slice(0, 8);
      if (results) {
        results.hidden = false;
        results.innerHTML = `
          <div class="search-overlay__results-header">
            <h3 class="search-overlay__section-title">Products (${filtered.length})</h3>
            <a href="#search/${encodeURIComponent(query)}" class="search-overlay__view-all">View All</a>
          </div>
          <div class="search-overlay__results-grid">
            ${topResults.map(p => `
              <a href="#product/${p.id}" class="search-overlay__result-item" data-search-result data-product-id="${p.id}">
                <div class="search-overlay__result-image">
                  <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <div class="search-overlay__result-info">
                  <span class="search-overlay__result-name">${this._highlightMatch(p.name, query)}</span>
                  <span class="search-overlay__result-price">$${p.price.toFixed(2)}</span>
                </div>
              </a>
            `).join('')}
          </div>
        `;

        results.querySelectorAll('[data-search-result]').forEach(el => {
          el.addEventListener('click', () => {
            storage.addRecentSearch(query);
            this.close();
          });
        });
      }
    } catch (err) {
      if (loading) loading.hidden = true;
      console.error('Search error:', err);
    }
  }

  _performSearch(query) {
    if (!query) return;
    storage.addRecentSearch(query);
    window.location.hash = `#search/${encodeURIComponent(query)}`;
    this.close();
  }

  _highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return escaped.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  destroy() {
    if (this._container) this._container.innerHTML = '';
    document.body.style.overflow = '';
    this._element = null;
    this._container = null;
    this._input = null;
  }
}

export default SearchOverlay;
