import { ApiClient } from './ApiClient.js';

export class FakeStoreApi extends ApiClient {
  constructor() {
    super({
      baseUrl: 'https://fakestoreapi.com',
      timeout: 15000,
      cacheTTL: 60000,
    });
  }

  _transformProduct(raw) {
    return {
      id: raw.id,
      name: raw.title,
      price: raw.price,
      description: raw.description,
      category: raw.category,
      image: raw.image,
      rating: {
        rate: raw.rating?.rate ?? 0,
        count: raw.rating?.count ?? 0,
      },
    };
  }

  _transformProducts(products) {
    return (products || []).map(p => this._transformProduct(p));
  }

  async getAllProducts() {
    const data = await this.get('/products');
    const transformed = this._transformProducts(data);
    return transformed.filter(p => p.category?.toLowerCase() === 'electronics');
  }

  async getProduct(id) {
    const data = await this.get(`/products/${id}`);
    return this._transformProduct(data);
  }

  async getAllCategories() {
    const data = await this.get('/products/categories');
    return data || [];
  }

  async getProductsByCategory(category) {
    const data = await this.get(`/products/category/${category}`);
    return this._transformProducts(data);
  }

  async getElectronics() {
    const all = await this.getAllProducts();
    return all.filter(
      p => p.category?.toLowerCase() === 'electronics'
    );
  }

  async getLimitedProducts(limit = 6) {
    const data = await this.get('/products', { limit: String(limit) });
    return this._transformProducts(data);
  }

  async getSortedProducts(sort = 'desc') {
    const data = await this.get('/products', { sort });
    return this._transformProducts(data);
  }
}
