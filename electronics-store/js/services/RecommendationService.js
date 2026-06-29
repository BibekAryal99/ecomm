import { storageManager } from '../storage/index.js';

export class RecommendationService {
  #stateManager;
  #storageManager;
  #tagCache;

  constructor(stateManager, storage = storageManager) {
    this.#stateManager = stateManager;
    this.#storageManager = storage;
    this.#tagCache = new Map();
  }

  getRecentlyViewed() {
    return this.#storageManager.getRecentlyViewed();
  }

  addToRecentlyViewed(product) {
    if (!product) return;
    let recentlyViewed = this.#storageManager.getRecentlyViewed();
    recentlyViewed = recentlyViewed.filter(r => r.id !== product.id);
    recentlyViewed.unshift({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      viewedAt: new Date().toISOString(),
    });
    if (recentlyViewed.length > 20) {
      recentlyViewed = recentlyViewed.slice(0, 20);
    }
    this.#storageManager.setRecentlyViewed(recentlyViewed);
    this.#stateManager.setState({ recentlyViewed });
  }

  #getOrCacheTags(product) {
    const cached = this.#tagCache.get(product.id);
    if (cached) return cached;
    const tags = this.#extractTags(product);
    this.#tagCache.set(product.id, tags);
    if (this.#tagCache.size > 500) {
      const firstKey = this.#tagCache.keys().next().value;
      this.#tagCache.delete(firstKey);
    }
    return tags;
  }

  #extractTags(product) {
    const tags = new Set();
    if (product.category) tags.add(`cat:${product.category.toLowerCase()}`);
    if (product.brand) tags.add(`brand:${product.brand.toLowerCase()}`);
    if (product.tags && Array.isArray(product.tags)) {
      product.tags.forEach(t => tags.add(`tag:${t.toLowerCase()}`));
    }
    if (product.name) {
      const words = product.name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
      words.forEach(w => tags.add(`word:${w}`));
    }
    return tags;
  }

  #calculateSimilarity(product1, product2) {
    if (!product1 || !product2) return 0;
    const tags1 = this.#getOrCacheTags(product1);
    const tags2 = this.#getOrCacheTags(product2);
    if (tags1.size === 0 || tags2.size === 0) return 0;

    let intersection = 0;
    const smaller = tags1.size < tags2.size ? tags1 : tags2;
    const larger = tags1.size < tags2.size ? tags2 : tags1;
    for (const tag of smaller) {
      if (larger.has(tag)) intersection++;
    }

    const maxSimilarity = product1.category === product2.category ? 1 : 0.6;
    const rawScore = intersection / Math.max(tags1.size, tags2.size);
    return rawScore * maxSimilarity;
  }

  getRelatedProducts(productId, limit = 4) {
    const products = this.#stateManager.getState('products');
    const source = products.find(p => p.id === productId);
    if (!source) return [];

    const scored = products
      .filter(p => p.id !== productId)
      .map(p => ({ product: p, score: this.#calculateSimilarity(source, p) }))
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, limit).map(s => s.product);
  }

  getFrequentlyBoughtTogether(productId, limit = 3) {
    const orders = this.#stateManager.getState('orders');
    const productIdsInOrders = new Map();

    for (const order of orders) {
      const ids = (order.items || []).map(i => i.productId);
      if (ids.includes(productId)) {
        for (const id of ids) {
          if (id !== productId) {
            productIdsInOrders.set(id, (productIdsInOrders.get(id) || 0) + 1);
          }
        }
      }
    }

    if (productIdsInOrders.size > 0) {
      const products = this.#stateManager.getState('products');
      const sortedIds = [...productIdsInOrders.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([id]) => products.find(p => p.id === id))
        .filter(Boolean);
      if (sortedIds.length >= limit) return sortedIds.slice(0, limit);
    }

    return this.getRelatedProducts(productId, limit);
  }

  getCustomersAlsoViewed(productId, limit = 4) {
    const recentlyViewed = this.#storageManager.getRecentlyViewed();
    const viewedThisAlso = recentlyViewed.filter(
      r => r.id !== productId && this.#wasViewedTogether(productId, r.id)
    );
    const products = this.#stateManager.getState('products');
    const result = viewedThisAlso
      .map(r => products.find(p => p.id === r.id))
      .filter(Boolean)
      .slice(0, limit);

    if (result.length < limit) {
      const related = this.getRelatedProducts(productId, limit);
      const existingIds = new Set(result.map(p => p.id));
      for (const p of related) {
        if (!existingIds.has(p.id) && result.length < limit) {
          result.push(p);
          existingIds.add(p.id);
        }
      }
    }
    return result;
  }

  #wasViewedTogether(productId1, productId2) {
    const recentlyViewed = this.#storageManager.getRecentlyViewed();
    const idx1 = recentlyViewed.findIndex(r => r.id === productId1);
    const idx2 = recentlyViewed.findIndex(r => r.id === productId2);
    if (idx1 === -1 || idx2 === -1) return false;
    return Math.abs(idx1 - idx2) <= 3;
  }

  getTrendingProducts(limit = 8) {
    const products = this.#stateManager.getState('products');
    const recentlyViewed = this.#storageManager.getRecentlyViewed();
    const viewCounts = new Map();
    for (const rv of recentlyViewed) {
      viewCounts.set(rv.id, (viewCounts.get(rv.id) || 0) + 1);
    }

    return [...products]
      .map(p => ({
        product: p,
        score: (p.rating?.rate || 0) * 10 + (p.rating?.count || 0) * 0.1 + (viewCounts.get(p.id) || 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(s => s.product);
  }

  clearTagCache() {
    this.#tagCache.clear();
  }
}
