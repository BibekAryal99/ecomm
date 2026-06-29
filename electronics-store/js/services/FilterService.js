import { SORT_OPTIONS } from '../utils/constants.js';

export class FilterService {
  #stateManager;

  constructor(stateManager) {
    this.#stateManager = stateManager;
  }

  getAllFilters() {
    const products = this.#stateManager.getState('products');
    return {
      categories: this.#getCategories(products),
      priceRange: this.getPriceRange(products),
      ratings: this.getRatingOptions(),
      sortOptions: this.getSortOptions(),
    };
  }

  getActiveFilters() {
    return this.#stateManager.getState('filters') || {};
  }

  applyFilters(filters) {
    this.#stateManager.setState({ filters: { ...filters } });
  }

  clearFilters() {
    this.#stateManager.setState({ filters: {} });
  }

  toggleFilter(filterType, value) {
    const current = { ...(this.#stateManager.getState('filters') || {}) };
    const currentValues = current[filterType];
    if (Array.isArray(currentValues)) {
      const index = currentValues.indexOf(value);
      if (index >= 0) {
        currentValues.splice(index, 1);
        if (currentValues.length === 0) delete current[filterType];
      } else {
        currentValues.push(value);
      }
    } else {
      if (current[filterType] === value) {
        delete current[filterType];
      } else {
        current[filterType] = value;
      }
    }
    this.#stateManager.setState({ filters: current });
  }

  removeFilter(filterType, value) {
    const current = { ...(this.#stateManager.getState('filters') || {}) };
    if (value !== undefined && Array.isArray(current[filterType])) {
      current[filterType] = current[filterType].filter(v => v !== value);
      if (current[filterType].length === 0) delete current[filterType];
    } else {
      delete current[filterType];
    }
    this.#stateManager.setState({ filters: current });
  }

  getFilteredProducts(filters, products) {
    let result = products || this.#stateManager.getState('products');
    result = [...result];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        p =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    if (filters.categories || filters.category) {
      const cats = filters.categories || (filters.category ? [filters.category] : []);
      if (cats.length > 0) {
        result = this.#filterByCategory(result, cats);
      }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      result = this.#filterByPrice(result, filters.minPrice, filters.maxPrice);
    }

    if (filters.minRating !== undefined) {
      result = this.#filterByRating(result, filters.minRating);
    }

    if (filters.brands) {
      const brands = Array.isArray(filters.brands) ? filters.brands : [filters.brands];
      result = result.filter(p => p.brand && brands.includes(p.brand));
    }

    if (filters.onSale) {
      result = result.filter(p => p.originalPrice && p.price < p.originalPrice);
    }

    if (filters.inStock) {
      result = result.filter(p => (p.rating?.count || 0) > 0);
    }

    if (filters.sortBy) {
      result = this.#sortProducts(result, filters.sortBy);
    }

    return result;
  }

  getPriceRange(products) {
    const items = products || this.#stateManager.getState('products');
    if (!items || items.length === 0) {
      return { min: 0, max: 10000 };
    }
    const prices = items.map(p => p.price).filter(p => p !== undefined);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }

  getRatingOptions() {
    return [4, 3, 2, 1];
  }

  getSortOptions() {
    return SORT_OPTIONS;
  }

  #getCategories(products) {
    const cats = new Set();
    for (const p of products) {
      if (p.category) cats.add(p.category);
    }
    return [...cats].sort();
  }

  #filterByPrice(products, min, max) {
    return products.filter(p => {
      if (min !== undefined && p.price < min) return false;
      if (max !== undefined && p.price > max) return false;
      return true;
    });
  }

  #filterByRating(products, minRating) {
    return products.filter(p => (p.rating?.rate || 0) >= minRating);
  }

  #filterByCategory(products, categories) {
    const lower = categories.map(c => c.toLowerCase());
    return products.filter(p =>
      lower.includes(p.category?.toLowerCase() || '')
    );
  }

  #sortProducts(products, sortBy) {
    const sorted = [...products];
    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
      case 'name-asc':
        return sorted.sort((a, b) => a.name?.localeCompare(b.name));
      case 'name-desc':
        return sorted.sort((a, b) => b.name?.localeCompare(a.name));
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      case 'popularity':
        return sorted.sort((a, b) => (b.rating?.count || 0) - (a.rating?.count || 0));
      default:
        return sorted;
    }
  }

  parseFilterFromURL(searchParams) {
    const filters = {};
    if (!searchParams) return filters;

    if (searchParams.get('search')) filters.search = searchParams.get('search');
    if (searchParams.get('category')) filters.category = searchParams.get('category');
    if (searchParams.get('minPrice')) filters.minPrice = Number(searchParams.get('minPrice'));
    if (searchParams.get('maxPrice')) filters.maxPrice = Number(searchParams.get('maxPrice'));
    if (searchParams.get('minRating')) filters.minRating = Number(searchParams.get('minRating'));
    if (searchParams.get('sortBy')) filters.sortBy = searchParams.get('sortBy');
    if (searchParams.get('brand')) filters.brands = searchParams.get('brand').split(',');

    const categories = searchParams.get('categories');
    if (categories) filters.categories = categories.split(',');

    return filters;
  }

  buildFilterURL(filters) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value === undefined || value === null || value === '') continue;
      if (Array.isArray(value)) {
        params.set(key, value.join(','));
      } else {
        params.set(key, String(value));
      }
    }
    return params.toString();
  }
}
