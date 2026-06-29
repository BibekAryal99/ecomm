import { store } from '../state/Store.js';
import { formatPrice, truncate, generateStars } from '../utils/index.js';
import { ProductCard } from '../components/ProductCard.js';
import { Skeleton } from '../components/Skeleton.js';
import { storage } from '../storage/index.js';

export class ProductDetailPage {
  _container;
  _element;
  _product;
  _allProducts;
  _relatedProducts;
  _frequentlyBought;
  _activeTab;
  _selectedImage;
  _quantity;

  constructor() {
    this._container = null;
    this._element = null;
    this._product = null;
    this._allProducts = [];
    this._relatedProducts = [];
    this._frequentlyBought = [];
    this._activeTab = 'description';
    this._selectedImage = 0;
    this._quantity = 1;
  }

  async load(productId) {
    try {
      const { createApiClient } = await import('../api/index.js');
      const api = createApiClient();
      const [product, allProducts] = await Promise.all([
        api.getProduct(productId),
        api.getAllProducts(),
      ]);
      this._product = product;
      this._allProducts = allProducts;
      this._relatedProducts = allProducts
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

      this._frequentlyBought = [...allProducts]
        .filter(p => p.id !== product.id && p.category === product.category)
        .sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0))
        .slice(0, 3);

      const rv = storage.getRecentlyViewed();
      const filtered = rv.filter(r => r.id !== product.id);
      filtered.unshift({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        viewedAt: new Date().toISOString(),
      });
      storage.setRecentlyViewed(filtered.slice(0, 20));

      return product;
    } catch (err) {
      throw err;
    }
  }

  render() {
    if (!this._product) {
      return new Skeleton().renderProductDetailSkeleton();
    }

    const p = this._product;
    const rating = p.rating || { rate: 0, count: 0 };
    const stars = generateStars(rating.rate);

    return `
      <div class="product-detail">
        <div class="container">
          ${this._renderBreadcrumb()}
          <div class="product-detail__main">
            <div class="product-detail__gallery">
              ${this._renderGallery()}
            </div>
            <div class="product-detail__info">
              ${this._renderProductInfo()}
              ${this._renderPricing()}
              ${this._renderRating(stars, rating)}
              <div class="product-detail__description-short">
                <p>${truncate(p.description, 200)}</p>
              </div>
              ${this._renderStockInfo()}
              ${this._renderActions()}
              ${this._renderDeliveryInfo()}
              ${this._renderWarrantyInfo()}
            </div>
          </div>
          ${this._renderTabs()}
          ${this._renderFrequentlyBought()}
          ${this._renderRecentlyViewed()}
          ${this._renderRelatedProducts()}
        </div>
      </div>
    `;
  }

  _renderBreadcrumb() {
    const p = this._product;
    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="#home">Home</a></li>
          <li><a href="#products">Products</a></li>
          ${p.category ? `<li><a href="#products?category=${encodeURIComponent(p.category)}">${p.category}</a></li>` : ''}
          <li aria-current="page">${p.name}</li>
        </ol>
      </nav>
    `;
  }

  _renderGallery() {
    return `
      <div class="product-gallery">
        <div class="product-gallery__main" data-gallery-main>
          <img src="${this._product.image}" alt="${this._product.name}" class="product-gallery__image" data-gallery-image>
          <button class="product-gallery__zoom" aria-label="Zoom image" data-gallery-zoom>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              <line x1="11" y1="8" x2="11" y2="14"></line>
              <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
          </button>
        </div>
        <div class="product-gallery__thumbs" data-gallery-thumbs>
          ${[this._product.image, ...(this._product.images || [])].slice(0, 5).map((img, i) => `
            <button class="product-gallery__thumb ${i === 0 ? 'product-gallery__thumb--active' : ''}" data-thumb="${i}" aria-label="View image ${i + 1}">
              <img src="${img}" alt="" loading="lazy">
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  _renderProductInfo() {
    const p = this._product;
    return `
      <div class="product-info">
        <p class="product-info__sku">SKU: EL-${String(p.id).padStart(5, '0')}</p>
        <h1 class="product-info__title">${p.name}</h1>
        <p class="product-info__category">
          <a href="#products?category=${encodeURIComponent(p.category || '')}">${p.category || ''}</a>
        </p>
      </div>
    `;
  }

  _renderPricing() {
    const p = this._product;
    const inStock = (p.rating?.count || 0) > 0;

    return `
      <div class="product-pricing">
        <div class="product-pricing__current">${formatPrice(p.price)}</div>
        ${inStock
          ? '<span class="product-pricing__stock product-pricing__stock--in"><span class="stock-dot"></span> In Stock</span>'
          : '<span class="product-pricing__stock product-pricing__stock--out">Out of Stock</span>'
        }
      </div>
    `;
  }

  _renderRating(stars, rating) {
    return `
      <div class="product-rating" role="img" aria-label="${rating.rate} out of 5 stars">
        <div class="stars">
          ${Array.from({ length: stars.full }, () => `<svg class="star star--filled" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
          ${Array.from({ length: stars.half }, () => `<svg class="star star--half" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="var(--star-color-empty)"/></linearGradient></defs><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#half)"></polygon></svg>`).join('')}
          ${Array.from({ length: stars.empty }, () => `<svg class="star star--empty" width="18" height="18" viewBox="0 0 24 24" fill="var(--star-color-empty)"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`).join('')}
        </div>
        <a href="#reviews" class="product-rating__link">${rating.count} reviews</a>
      </div>
    `;
  }

  _renderStockInfo() {
    return `
      <div class="product-stock-info">
        <div class="product-stock-info__item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>Free shipping on orders over $50</span>
        </div>
        <div class="product-stock-info__item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>30-day easy returns</span>
        </div>
      </div>
    `;
  }

  _renderActions() {
    return `
      <div class="product-actions">
        <div class="product-actions__quantity">
          <label for="detail-qty" class="sr-only">Quantity</label>
          <button class="product-actions__qty-btn" data-qty-minus aria-label="Decrease quantity">−</button>
          <input type="number" id="detail-qty" class="product-actions__qty-input" value="${this._quantity}" min="1" max="99" data-qty-input>
          <button class="product-actions__qty-btn" data-qty-plus aria-label="Increase quantity">+</button>
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-add-cart>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          Add to Cart — ${formatPrice(this._product.price * this._quantity)}
        </button>
        <button class="btn btn-outline btn-lg btn-block" data-buy-now>Buy Now</button>
        <div class="product-actions__extra">
          <button class="product-actions__extra-btn" data-wishlist-toggle>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            Add to Wishlist
          </button>
          <button class="product-actions__extra-btn" data-compare-toggle>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            Compare
          </button>
          <button class="product-actions__extra-btn" data-share-btn>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
            Share
          </button>
        </div>
      </div>
    `;
  }

  _renderDeliveryInfo() {
    return `
      <div class="product-delivery">
        <h3 class="product-delivery__title">Delivery Information</h3>
        <ul class="product-delivery__list">
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
            Free standard shipping on orders over $50
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Express delivery available (2-3 business days)
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            Easy 30-day returns
          </li>
        </ul>
      </div>
    `;
  }

  _renderWarrantyInfo() {
    return `
      <div class="product-warranty">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        <span><strong>1 Year Warranty</strong> included. Extended warranty available at checkout.</span>
      </div>
    `;
  }

  _renderTabs() {
    const p = this._product;
    const tabs = [
      { id: 'description', label: 'Description' },
      { id: 'specifications', label: 'Specifications' },
      { id: 'reviews', label: `Reviews (${p.rating?.count || 0})` },
      { id: 'faq', label: 'FAQ' },
    ];

    return `
      <div class="product-tabs">
        <div class="product-tabs__nav" role="tablist" aria-label="Product information">
          ${tabs.map(t => `
            <button class="product-tabs__tab ${this._activeTab === t.id ? 'product-tabs__tab--active' : ''}" role="tab" aria-selected="${this._activeTab === t.id}" aria-controls="tab-${t.id}" data-tab="${t.id}" id="tab-btn-${t.id}">
              ${t.label}
            </button>
          `).join('')}
        </div>
        <div class="product-tabs__content">
          <div class="product-tabs__panel ${this._activeTab === 'description' ? 'product-tabs__panel--active' : ''}" id="tab-description" role="tabpanel" aria-labelledby="tab-btn-description">
            <div class="product-description">
              <h2>Description</h2>
              <p>${p.description || 'No description available.'}</p>
            </div>
          </div>
          <div class="product-tabs__panel ${this._activeTab === 'specifications' ? 'product-tabs__panel--active' : ''}" id="tab-specifications" role="tabpanel" aria-labelledby="tab-btn-specifications">
            ${this._renderSpecifications()}
          </div>
          <div class="product-tabs__panel ${this._activeTab === 'reviews' ? 'product-tabs__panel--active' : ''}" id="tab-reviews" role="tabpanel" aria-labelledby="tab-btn-reviews">
            ${this._renderReviews()}
          </div>
          <div class="product-tabs__panel ${this._activeTab === 'faq' ? 'product-tabs__panel--active' : ''}" id="tab-faq" role="tabpanel" aria-labelledby="tab-btn-faq">
            ${this._renderFAQ()}
          </div>
        </div>
      </div>
    `;
  }

  _renderSpecifications() {
    const specs = [
      { label: 'Brand', value: 'EliteElectronics' },
      { label: 'Model', value: `EL-${String(this._product.id).padStart(5, '0')}` },
      { label: 'Category', value: this._product.category || 'General' },
      { label: 'Condition', value: 'New' },
      { label: 'Warranty', value: '1 Year Limited' },
    ];

    return `
      <div class="product-specs">
        <h2>Specifications</h2>
        <table class="specs-table">
          <tbody>
            ${specs.map(s => `
              <tr>
                <th>${s.label}</th>
                <td>${s.value}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  _renderReviews() {
    const p = this._product;
    const rating = p.rating || { rate: 0, count: 0 };
    const percent = Math.round((rating.rate / 5) * 100);

    const reviews = [
      { name: 'Alex T.', rating: 5, date: '2 months ago', text: 'Excellent product! Exceeded my expectations in every way.', verified: true },
      { name: 'Jordan K.', rating: 4, date: '1 month ago', text: 'Great value for the price. Would recommend to anyone looking for quality.', verified: true },
    ];

    return `
      <div class="product-reviews">
        <div class="product-reviews__summary">
          <div class="product-reviews__score">
            <span class="product-reviews__score-value">${rating.rate}</span>
            <span class="product-reviews__score-out">/ 5</span>
          </div>
          <div class="product-reviews__stars">
            ${Array.from({ length: 5 }, (_, i) => `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="${i < Math.round(rating.rate) ? 'var(--star-color)' : 'var(--star-color-empty)'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            `).join('')}
          </div>
          <p class="product-reviews__count">${rating.count} reviews</p>
          <div class="product-reviews__bar">
            <div class="product-reviews__bar-fill" style="width:${percent}%"></div>
          </div>
        </div>
        <div class="product-reviews__list">
          ${reviews.map(r => `
            <div class="review-card">
              <div class="review-card__header">
                <div class="review-card__avatar">${r.name.charAt(0)}</div>
                <div>
                  <span class="review-card__name">${r.name}</span>
                  <div class="stars">
                    ${Array.from({ length: 5 }, (_, i) => `
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="${i < r.rating ? 'var(--star-color)' : 'var(--star-color-empty)'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    `).join('')}
                  </div>
                </div>
                <span class="review-card__date">${r.date}</span>
              </div>
              <p class="review-card__text">${r.text}</p>
              ${r.verified ? '<span class="review-card__verified">✓ Verified Purchase</span>' : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  _renderFAQ() {
    const faqs = [
      { q: 'Is this product covered by warranty?', a: 'Yes, all products come with a 1-year limited warranty. Extended warranty options are available at checkout.' },
      { q: 'What is the return policy?', a: 'We offer a 30-day return policy for most items. Products must be in original condition with all accessories.' },
      { q: 'How long does shipping take?', a: 'Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days. Next-day delivery is available for select areas.' },
    ];

    return `
      <div class="product-faq">
        <h2>Frequently Asked Questions</h2>
        ${faqs.map((faq, i) => `
          <details class="faq-item" ${i === 0 ? 'open' : ''}>
            <summary class="faq-item__question">${faq.q}</summary>
            <p class="faq-item__answer">${faq.a}</p>
          </details>
        `).join('')}
      </div>
    `;
  }

  _renderFrequentlyBought() {
    if (this._frequentlyBought.length < 2) return '';

    return `
      <section class="section frequently-bought" aria-label="Frequently bought together">
        <h2 class="section-title">Frequently Bought Together</h2>
        <p class="section-subtitle">Customers who viewed this also bought these items</p>
        <div class="product-grid product-grid--3">
          ${this._frequentlyBought.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}
        </div>
      </section>
    `;
  }

  _renderRecentlyViewed() {
    const items = storage.getRecentlyViewed().filter(r => r.id !== this._product?.id);
    if (items.length === 0) return '';

    const products = items
      .map(rv => this._allProducts.find(p => p.id === rv.id))
      .filter(Boolean)
      .slice(0, 4);

    if (products.length === 0) return '';

    return `
      <section class="section recently-viewed" aria-label="Recently viewed products">
        <h2 class="section-title">Recently Viewed</h2>
        <div class="product-grid product-grid--4">
          ${products.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}
        </div>
      </section>
    `;
  }

  _renderRelatedProducts() {
    if (this._relatedProducts.length === 0) return '';

    return `
      <section class="section related-products" aria-label="Related products">
        <h2 class="section-title">Related Products</h2>
        <div class="product-grid product-grid--4">
          ${this._relatedProducts.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}
        </div>
      </section>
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
    this._attachGalleryEvents();
    this._attachTabEvents();
    this._attachActionEvents();
  }

  _attachGalleryEvents() {
    this._element?.querySelectorAll('[data-thumb]').forEach(thumb => {
      thumb.addEventListener('click', () => {
        const idx = parseInt(thumb.dataset.thumb, 10);
        const img = this._element?.querySelector('[data-gallery-image]');
        const src = thumb.querySelector('img')?.src;
        if (img && src) {
          img.src = src;
          this._element?.querySelectorAll('[data-thumb]').forEach(t => t.classList.remove('product-gallery__thumb--active'));
          thumb.classList.add('product-gallery__thumb--active');
        }
      });
    });

    this._element?.querySelector('[data-gallery-zoom]')?.addEventListener('click', (e) => {
      this._handleImageZoom(e);
    });

    const mainImage = this._element?.querySelector('[data-gallery-main]');
    if (mainImage) {
      mainImage.addEventListener('mousemove', (e) => {
        const rect = mainImage.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        const img = mainImage.querySelector('img');
        if (img) {
          img.style.transformOrigin = `${x}% ${y}%`;
        }
      });
      mainImage.addEventListener('mouseenter', () => {
        const img = mainImage.querySelector('img');
        if (img) img.style.transform = 'scale(1.5)';
      });
      mainImage.addEventListener('mouseleave', () => {
        const img = mainImage.querySelector('img');
        if (img) img.style.transform = 'scale(1)';
      });
    }
  }

  _attachTabEvents() {
    this._element?.querySelectorAll('[data-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        this._activeTab = tabId;
        this._element?.querySelectorAll('[data-tab]').forEach(t => {
          t.classList.toggle('product-tabs__tab--active', t.dataset.tab === tabId);
          t.setAttribute('aria-selected', t.dataset.tab === tabId ? 'true' : 'false');
        });
        this._element?.querySelectorAll('.product-tabs__panel').forEach(p => {
          p.classList.toggle('product-tabs__panel--active', p.id === `tab-${tabId}`);
        });
      });
    });
  }

  _attachActionEvents() {
    const qtyInput = this._element?.querySelector('[data-qty-input]');
    const qtyPlus = this._element?.querySelector('[data-qty-plus]');
    const qtyMinus = this._element?.querySelector('[data-qty-minus]');
    const addCart = this._element?.querySelector('[data-add-cart]');
    const buyNow = this._element?.querySelector('[data-buy-now]');
    const wishlistBtn = this._element?.querySelector('[data-wishlist-toggle]');
    const compareBtn = this._element?.querySelector('[data-compare-toggle]');
    const shareBtn = this._element?.querySelector('[data-share-btn]');

    qtyPlus?.addEventListener('click', () => {
      if (qtyInput) {
        this._quantity = Math.min(99, parseInt(qtyInput.value, 10) + 1);
        qtyInput.value = this._quantity;
        if (addCart) addCart.innerHTML = `Add to Cart — ${formatPrice(this._product.price * this._quantity)}`;
      }
    });

    qtyMinus?.addEventListener('click', () => {
      if (qtyInput) {
        this._quantity = Math.max(1, parseInt(qtyInput.value, 10) - 1);
        qtyInput.value = this._quantity;
        if (addCart) addCart.innerHTML = `Add to Cart — ${formatPrice(this._product.price * this._quantity)}`;
      }
    });

    qtyInput?.addEventListener('change', () => {
      let val = parseInt(qtyInput.value, 10);
      if (isNaN(val) || val < 1) val = 1;
      if (val > 99) val = 99;
      this._quantity = val;
      qtyInput.value = val;
      if (addCart) addCart.innerHTML = `Add to Cart — ${formatPrice(this._product.price * this._quantity)}`;
    });

    addCart?.addEventListener('click', () => {
      const p = this._product;
      store.dispatch({ type: 'CART_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, quantity: this._quantity } });
      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: `${p.name} added to cart`, type: 'success' } }));
    });

    buyNow?.addEventListener('click', () => {
      const p = this._product;
      store.dispatch({ type: 'CART_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, quantity: this._quantity } });
      window.location.hash = '#checkout';
    });

    wishlistBtn?.addEventListener('click', () => {
      const p = this._product;
      const inWishlist = store.getState('wishlist').items.some(i => i.id === p.id);
      if (inWishlist) {
        store.dispatch({ type: 'WISHLIST_REMOVE', payload: p.id });
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Removed from wishlist', type: 'info' } }));
      } else {
        store.dispatch({ type: 'WISHLIST_ADD', payload: { id: p.id, name: p.name, price: p.price, image: p.image, category: p.category } });
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Added to wishlist', type: 'success' } }));
      }
    });

    compareBtn?.addEventListener('click', () => {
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
    });

    shareBtn?.addEventListener('click', () => {
      if (navigator.share) {
        navigator.share({ title: this._product.name, url: window.location.href }).catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href).then(() => {
          window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Link copied to clipboard', type: 'success' } }));
        }).catch(() => {});
      }
    });
  }

  _handleImageZoom(event) {
    window.dispatchEvent(new CustomEvent('modal:open', { detail: { body: `<img src="${this._product.image}" alt="${this._product.name}" style="max-width:100%;max-height:80vh;object-fit:contain;margin:0 auto;display:block">` } }));
  }
}

export default ProductDetailPage;
