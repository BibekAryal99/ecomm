import { storageManager } from '../storage/index.js';

export class ProductService {
  #apiClient;
  #stateManager;
  #storageManager;

  constructor(apiClient, stateManager, storage = storageManager) {
    this.#apiClient = apiClient;
    this.#stateManager = stateManager;
    this.#storageManager = storage;
  }

  async fetchProducts(forceRefresh = false) {
    const cached = this.#stateManager.getState('products');
    if (cached.length > 0 && !forceRefresh) return cached;

    this.#stateManager.setState({ isLoading: true, error: null });
    try {
      const products = await this.#apiClient.getAllProducts();
      const transformed = products.map(p => this.#transformProduct(p));
      this.#stateManager.setState({ products: transformed, isLoading: false });
      return transformed;
    } catch (error) {
      this.#stateManager.setState({ isLoading: false, error: error.message });
      throw error;
    }
  }

  async fetchProduct(id) {
    const cached = this.#stateManager.getState('products').find(p => p.id === id);
    if (cached) return cached;

    try {
      const product = await this.#apiClient.getProduct(id);
      return this.#transformProduct(product);
    } catch (error) {
      throw error;
    }
  }

  getProductById(id) {
    const products = this.#stateManager.getState('products');
    return products.find(p => p.id === id) || null;
  }

  getProductsByCategory(category) {
    const products = this.#stateManager.getState('products');
    return products.filter(
      p => p.category?.toLowerCase() === category?.toLowerCase()
    );
  }

  getFeaturedProducts(limit = 8) {
    const products = this.#stateManager.getState('products');
    return products.filter(p => p.rating?.rate >= 4).slice(0, limit);
  }

  getBestSellers(limit = 8) {
    const products = this.#stateManager.getState('products');
    return [...products]
      .sort((a, b) => (b.rating?.count || 0) - (a.rating?.count || 0))
      .slice(0, limit);
  }

  getTrendingProducts(limit = 8) {
    const recentlyViewed = this.#storageManager.getRecentlyViewed();
    if (recentlyViewed.length === 0) return this.getFeaturedProducts(limit);
    const products = this.#stateManager.getState('products');
    const viewedIds = new Set(recentlyViewed.map(r => r.id));
    const viewed = products.filter(p => viewedIds.has(p.id));
    const notViewed = products.filter(p => !viewedIds.has(p.id));
    const sorted = [...notViewed].sort(
      (a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)
    );
    return [...viewed, ...sorted].slice(0, limit);
  }

  getTopRated(limit = 8) {
    const products = this.#stateManager.getState('products');
    return [...products]
      .sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0))
      .slice(0, limit);
  }

  getNewArrivals(limit = 8) {
    const products = this.#stateManager.getState('products');
    return products.slice(-limit).reverse();
  }

  getRecommendedProducts(productId, limit = 4) {
    const product = this.getProductById(productId);
    if (!product) return [];
    const products = this.#stateManager.getState('products');
    const sameCategory = products.filter(
      p => p.category === product.category && p.id !== productId
    );
    if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
    const otherIds = new Set(sameCategory.map(p => p.id));
    otherIds.add(productId);
    const others = products.filter(p => !otherIds.has(p.id));
    return [...sameCategory, ...others].slice(0, limit);
  }

  searchProducts(query, filters = {}) {
    if (!query && Object.keys(filters).length === 0) {
      return this.#stateManager.getState('products');
    }
    const products = this.#stateManager.getState('products');
    let results = products;

    if (query) {
      const q = query.toLowerCase().trim();
      results = results.filter(
        p =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    return this.filterProducts(results, filters);
  }

  filterProducts(products, filters = {}) {
    let result = [...products];

    if (filters.category) {
      const cats = Array.isArray(filters.category) ? filters.category : [filters.category];
      result = result.filter(p =>
        cats.some(c => p.category?.toLowerCase() === c.toLowerCase())
      );
    }

    if (filters.minPrice !== undefined) {
      result = result.filter(p => p.price >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filters.maxPrice);
    }

    if (filters.minRating !== undefined) {
      result = result.filter(p => (p.rating?.rate || 0) >= filters.minRating);
    }

    if (filters.onSale !== undefined && filters.onSale) {
      result = result.filter(p => p.originalPrice && p.price < p.originalPrice);
    }

    if (filters.inStock !== undefined && filters.inStock) {
      result = result.filter(p => (p.rating?.count || 0) > 0);
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        p =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    if (filters.sortBy) {
      result = this.#localSort(result, filters.sortBy);
    }

    return result;
  }

  compareProducts(productIds) {
    const products = this.#stateManager.getState('products');
    return productIds
      .map(id => products.find(p => p.id === id))
      .filter(Boolean);
  }

  #transformProduct(raw) {
    return {
      id: raw.id,
      name: raw.name || raw.title || '',
      price: raw.price ?? 0,
      originalPrice: raw.originalPrice || null,
      description: raw.description || '',
      category: raw.category || '',
      image: raw.image || '',
      rating: raw.rating || { rate: 0, count: 0 },
      tags: raw.tags || [],
      features: raw.features || [],
      brand: raw.brand || '',
      sku: raw.sku || `SKU-${raw.id}`,
      createdAt: raw.createdAt || new Date().toISOString(),
    };
  }

  #localSort(products, sortBy) {
    const sorted = [...products];
    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
      case 'name-asc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'name-desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'popularity':
        return sorted.sort((a, b) => (b.rating?.count || 0) - (a.rating?.count || 0));
      default:
        return sorted;
    }
  }
}
