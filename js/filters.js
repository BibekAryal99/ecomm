export class ProductFilter {
  constructor(products) {
    this.allProducts = products;
    this.filters = {
      search: '',
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: Infinity,
      minRating: 0,
      sort: 'featured',
      inStock: false,
      onSale: false,
    };
  }

  getCategories() {
    return [...new Set(this.allProducts.map(p => p.category))].sort();
  }

  getBrands() {
    return [...new Set(this.allProducts.map(p => this._extractBrand(p)))].filter(Boolean).sort();
  }

  _extractBrand(product) {
    const title = product.title || '';
    const knownBrands = ['Apple', 'Samsung', 'Sony', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'Microsoft', 'Google', 'Bose', 'Beats', 'JBL', 'Logitech', 'Razer', 'Corsair', 'NVIDIA', 'AMD', 'Intel', 'Philips', 'Panasonic', 'LG', 'Toshiba', 'Canon', 'Nikon', 'Fitbit', 'Garmin', 'Huawei', 'Xiaomi', 'OnePlus'];
    const lower = title.toLowerCase();
    for (const brand of knownBrands) {
      if (lower.includes(brand.toLowerCase())) return brand;
    }
    const firstWord = title.split(' ')[0];
    if (firstWord && firstWord.length > 1) return firstWord.replace(/[^a-zA-Z0-9]/g, '');
    return '';
  }

  setFilter(key, value) {
    this.filters[key] = value;
  }

  toggleCategory(category) {
    const cats = this.filters.categories;
    const idx = cats.indexOf(category);
    if (idx >= 0) cats.splice(idx, 1);
    else cats.push(category);
  }

  toggleBrand(brand) {
    const brands = this.filters.brands;
    const idx = brands.indexOf(brand);
    if (idx >= 0) brands.splice(idx, 1);
    else brands.push(brand);
  }

  resetFilters() {
    this.filters = {
      search: '',
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: Infinity,
      minRating: 0,
      sort: 'featured',
      inStock: false,
      onSale: false,
    };
  }

  apply() {
    let result = [...this.allProducts];
    const { search, categories, brands, minPrice, maxPrice, minRating, inStock, onSale } = this.filters;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (categories.length > 0) {
      result = result.filter(p => categories.includes(p.category));
    }

    if (brands.length > 0) {
      result = result.filter(p => brands.includes(this._extractBrand(p)));
    }

    if (minPrice > 0) result = result.filter(p => p.price >= minPrice);
    if (maxPrice < Infinity) result = result.filter(p => p.price <= maxPrice);
    if (minRating > 0) result = result.filter(p => p.rating.rate >= minRating);
    if (inStock) result = result.filter(p => p.rating.count > 0);
    if (onSale) result = result.filter(p => p.originalPrice && p.price < p.originalPrice);

    result = this.sort(result);
    return result;
  }

  sort(products) {
    const s = this.filters.sort;
    switch (s) {
      case 'price-asc': return products.sort((a, b) => a.price - b.price);
      case 'price-desc': return products.sort((a, b) => b.price - a.price);
      case 'rating': return products.sort((a, b) => b.rating.rate - a.rating.rate);
      case 'name-asc': return products.sort((a, b) => a.title.localeCompare(b.title));
      case 'name-desc': return products.sort((a, b) => b.title.localeCompare(a.title));
      case 'popularity': return products.sort((a, b) => b.rating.count - a.rating.count);
      default: return products;
    }
  }
}
