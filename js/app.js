import { fetchAllProducts, getCategories, getRelatedProducts } from './api.js';
import { initTheme } from './theme.js';
import { initSearch } from './search.js';
import { Cart } from './cart.js';
import { Wishlist } from './wishlist.js';
import { renderProducts, createSkeletonCards, setupAddToCartButtons, setupWishlistButtons, getStarHTML, extractBrand } from './products.js';
import { ProductFilter } from './filters.js';
import { storage } from './storage.js';

let allProducts = [];
let cart, wishlist, filter;

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  cart = new Cart();
  wishlist = new Wishlist();

  cart.updateBadge();
  setupAddToCartButtons(cart);
  setupWishlistButtons(wishlist);
  setupBackToTop();
  setupNewsletter();
  setupAccountModal();
  setupCategoryNav();

  const page = document.body.dataset.page;

  try {
    allProducts = await fetchAllProducts();
    allProducts = allProducts.map(p => ({
      ...p,
      originalPrice: p.id % 4 === 0 ? p.price * (1 + [0.15, 0.2, 0.25][p.id % 3]) : null,
      brand: extractBrand(p),
    }));
    filter = new ProductFilter(allProducts);
    initSearch(allProducts);

    if (page === 'home') initHome();
    if (page === 'catalog') initCatalog();
    if (page === 'product') initProductDetail();
    if (page === 'cart') initCartPage();
    if (page === 'wishlist') initWishlistPage();
  } catch (err) {
    console.error('Failed to load products:', err);
    document.querySelectorAll('.product-grid, .featured-grid, .category-grid').forEach(el => {
      if (el) el.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><span class="material-icons" style="font-size:2rem">warning</span></div><h3>Failed to load products</h3><p>Please check your connection and try again.</p></div>';
    });
  }

  setupMobileMenu();
  setupThemeToggle();
  setupRipple();
});

function initHome() {
  initHeroSlider();
  renderCategorySections();
  renderFeaturedSection();
  renderBestSellers();
  renderTrending();
  renderTopRated();
}

function renderFeaturedSection() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  grid.innerHTML = createSkeletonCards(4);
  const featured = allProducts.filter(p => p.rating.rate >= 4).slice(0, 4);
  renderProducts(featured, grid, 'grid', wishlist);
}

function renderBestSellers() {
  const grid = document.getElementById('bestGrid');
  if (!grid) return;
  grid.innerHTML = createSkeletonCards(4);
  const best = [...allProducts].sort((a, b) => b.rating.count - a.rating.count).slice(0, 4);
  renderProducts(best, grid, 'grid', wishlist);
}

function renderTrending() {
  const grid = document.getElementById('trendingGrid');
  if (!grid) return;
  grid.innerHTML = createSkeletonCards(4);
  const trending = [...allProducts].sort(() => 0.5 - Math.random()).slice(0, 4);
  renderProducts(trending, grid, 'grid', wishlist);
}

function renderTopRated() {
  const grid = document.getElementById('topGrid');
  if (!grid) return;
  grid.innerHTML = createSkeletonCards(4);
  const top = [...allProducts].sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 4);
  renderProducts(top, grid, 'grid', wishlist);
}

function renderCategorySections() {
  const container = document.getElementById('categorySections');
  if (!container || !allProducts.length) return;

  const cats = getCategories(allProducts);
  const icons = {
    'electronics': 'computer',
    'jewelery': 'diamond',
    "men's clothing": 'checkroom',
    "women's clothing": 'woman',
  };

  container.innerHTML = cats.map(cat => {
    const products = allProducts.filter(p => p.category === cat).slice(0, 4);
    if (!products.length) return '';
    const icon = icons[cat] || 'category';
    return `
      <section class="section">
        <div class="container">
          <div class="section-header fade-in">
            <span class="section-tag"><span class="material-icons" style="font-size:1rem;vertical-align:middle">${icon}</span> ${cat}</span>
            <h2 class="section-title">${cat}</h2>
            <p class="section-desc">Browse our ${cat} collection.</p>
            <a href="products.html?cat=${encodeURIComponent(cat)}" class="btn btn-outline btn-sm">View All</a>
          </div>
          <div class="product-grid category-grid" data-category="${cat}">
            ${products.map(p => createProductCardHTML(p)).join('')}
          </div>
        </div>
      </section>
    `;
  }).join('');
}

function createProductCardHTML(product) {
  const stars = getStarHTML(product.rating.rate);
  return `
    <div class="card">
      <a href="product.html?id=${product.id}">
        <img class="card-img" src="${product.image}" alt="${product.title}" loading="lazy">
      </a>
      <div class="card-body" style="padding:12px 16px 16px">
        <div class="card-title" style="font-size:0.85rem">${product.title}</div>
        <div class="card-rating" style="margin:4px 0">
          <span class="card-stars">${stars}</span>
          <span>(${product.rating.count})</span>
        </div>
        <div class="card-price-current" style="font-size:1.1rem">$${product.price.toFixed(2)}</div>
      </div>
    </div>
  `;
}

function initCatalog() {
  const grid = document.getElementById('catalogGrid');
  const count = document.getElementById('catalogCount');
  const sortSelect = document.getElementById('sortSelect');
  const searchInput = document.getElementById('catalogSearch');
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  const priceRange = document.getElementById('priceRange');
  const ratingFilter = document.getElementById('ratingFilter');
  const gridView = document.getElementById('gridView');
  const listView = document.getElementById('listView');
  const clearFilters = document.getElementById('clearFilters');
  const loadMore = document.getElementById('loadMore');
  const categoryFilter = document.getElementById('categoryFilter');
  const brandFilter = document.getElementById('brandFilter');

  let currentView = 'grid';
  let itemsPerPage = 8;
  let currentPage = 1;
  let filteredProducts = [];

  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  const sortParam = params.get('sort');
  const searchParam = params.get('search');

  if (catParam) filter.setFilter('categories', [catParam]);
  if (sortParam && sortSelect) sortSelect.value = sortParam;
  if (searchParam && searchInput) {
    searchInput.value = searchParam;
    filter.setFilter('search', searchParam);
  }

  renderCategoryFilters(categoryFilter);
  renderBrandFilters(brandFilter);

  function renderPage() {
    filteredProducts = filter.apply();
    const end = itemsPerPage * currentPage;
    const pageItems = filteredProducts.slice(0, end);

    renderProducts(pageItems, grid, currentView, wishlist);
    if (count) count.textContent = `${filteredProducts.length} products`;
    if (loadMore) loadMore.style.display = filteredProducts.length > end ? '' : 'none';
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      filter.setFilter('sort', sortSelect.value);
      currentPage = 1;
      renderPage();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filter.setFilter('search', searchInput.value);
      currentPage = 1;
      renderPage();
    });
  }

  if (priceMin) {
    priceMin.addEventListener('input', () => {
      filter.setFilter('minPrice', Number(priceMin.value) || 0);
      currentPage = 1;
      renderPage();
    });
  }

  if (priceMax) {
    priceMax.addEventListener('input', () => {
      filter.setFilter('maxPrice', Number(priceMax.value) || Infinity);
      currentPage = 1;
      renderPage();
    });
  }

  if (priceRange) {
    priceRange.addEventListener('input', () => {
      const val = Number(priceRange.value);
      filter.setFilter('maxPrice', val);
      if (priceMax) priceMax.value = val;
      currentPage = 1;
      renderPage();
    });
  }

  if (ratingFilter) {
    ratingFilter.addEventListener('change', () => {
      filter.setFilter('minRating', Number(ratingFilter.value));
      currentPage = 1;
      renderPage();
    });
  }

  if (gridView) {
    gridView.addEventListener('click', () => {
      currentView = 'grid';
      gridView.classList.add('active');
      if (listView) listView.classList.remove('active');
      renderPage();
    });
  }

  if (listView) {
    listView.addEventListener('click', () => {
      currentView = 'list';
      listView.classList.add('active');
      if (gridView) gridView.classList.remove('active');
      renderPage();
    });
  }

  if (clearFilters) {
    clearFilters.addEventListener('click', () => {
      filter.resetFilters();
      if (sortSelect) sortSelect.value = 'featured';
      if (searchInput) searchInput.value = '';
      if (priceMin) priceMin.value = '';
      if (priceMax) priceMax.value = '';
      if (priceRange) priceRange.value = 1000;
      if (ratingFilter) ratingFilter.value = '0';
      updateCategoryFilterUI();
      updateBrandFilterUI();
      currentPage = 1;
      renderPage();
    });
  }

  if (loadMore) {
    loadMore.addEventListener('click', () => {
      currentPage++;
      renderPage();
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      if (e.target.type === 'checkbox') {
        filter.toggleCategory(e.target.value);
        currentPage = 1;
        renderPage();
      }
    });
  }

  if (brandFilter) {
    brandFilter.addEventListener('change', (e) => {
      if (e.target.type === 'checkbox') {
        filter.toggleBrand(e.target.value);
        currentPage = 1;
        renderPage();
      }
    });
  }

  const catBtns = document.querySelectorAll('[data-category]');
  catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = 1;
      const cat = btn.dataset.category;
      filter.setFilter('categories', [cat]);
      updateCategoryFilterUI();
      renderPage();
    });
  });

  renderPage();

  if (catParam) {
    updateCategoryFilterUI();
  }
}

function renderCategoryFilters(container) {
  if (!container) return;
  const cats = filter.getCategories();
  const activeCats = filter.filters.categories || [];
  container.innerHTML = cats.map(cat => `
    <label class="filter-checkbox">
      <input type="checkbox" value="${cat}" ${activeCats.includes(cat) ? 'checked' : ''}>
      <span>${cat}</span>
    </label>
  `).join('');
}

function renderBrandFilters(container) {
  if (!container) return;
  const brands = filter.getBrands();
  const activeBrands = filter.filters.brands || [];
  container.innerHTML = brands.map(brand => `
    <label class="filter-checkbox">
      <input type="checkbox" value="${brand}" ${activeBrands.includes(brand) ? 'checked' : ''}>
      <span>${brand}</span>
    </label>
  `).join('');
}

function updateCategoryFilterUI() {
  const container = document.getElementById('categoryFilter');
  if (!container) return;
  const activeCats = filter.filters.categories || [];
  container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.checked = activeCats.includes(cb.value);
  });
}

function updateBrandFilterUI() {
  const container = document.getElementById('brandFilter');
  if (!container) return;
  const activeBrands = filter.filters.brands || [];
  container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.checked = activeBrands.includes(cb.value);
  });
}

async function initProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id || !allProducts.length) {
    document.getElementById('productDetail')?.classList.add('hidden');
    document.querySelector('.page-loader')?.classList.remove('hidden');
    return;
  }

  const loader = document.getElementById('pageLoader');
  const detail = document.getElementById('productDetail');

  const prod = allProducts.find(p => p.id === Number(id));
  if (!prod) {
    if (loader) loader.innerHTML = '<div class="empty-state"><h3>Product not found</h3><a href="products.html" class="btn btn-primary">Browse Products</a></div>';
    return;
  }

  storage.addRecentlyViewed(prod);

  if (loader) loader.style.display = 'none';
  if (detail) detail.style.display = '';

  renderProductDetail(prod);
  renderRelatedProducts(prod);
  renderRecentlyViewed();
}

function renderProductDetail(product) {
  const container = document.getElementById('productDetail');
  if (!container) return;

  const stars = getStarHTML(product.rating.rate);
  const brand = extractBrand(product);
  const inStock = product.rating.count > 0;

  const specs = [
    { label: 'Category', value: product.category },
    { label: 'Brand', value: brand || 'Generic' },
    { label: 'Rating', value: `${product.rating.rate} / 5` },
    { label: 'Reviews', value: product.rating.count },
    { label: 'Product ID', value: `#${product.id}` },
    { label: 'Stock Status', value: inStock ? 'In Stock' : 'Out of Stock' },
  ];

  container.innerHTML = `
    <div class="product-detail-layout">
      <div class="product-images">
        <div class="product-main-img-wrap">
          <img class="product-main-img" id="mainImage" src="${product.image}" alt="${product.title}">
          <button class="product-zoom-btn" id="zoomBtn" aria-label="Zoom image"><span class="material-icons">zoom_in</span></button>
        </div>
        <div class="product-thumbs">
          <img class="product-thumb active" src="${product.image}" alt="${product.title}">
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">
          <a href="products.html?cat=${encodeURIComponent(product.category)}">${product.category}</a>
        </div>
        <h1 class="product-title">${product.title}</h1>
        ${brand ? `<div class="product-brand">by ${brand}</div>` : ''}
        <div class="product-info-rating">
          <span class="card-stars">${stars}</span>
          <span>${product.rating.rate} <span style="color:var(--text-tertiary)">(${product.rating.count} reviews)</span></span>
        </div>
        <div class="product-info-price">$${product.price.toFixed(2)}</div>
        <div class="product-stock" style="color:${inStock ? 'var(--success)' : 'var(--error)'};font-weight:600">
          ${inStock ? '✓ In Stock' : '✕ Currently Unavailable'}
        </div>
        <div class="product-tabs">
          <div class="product-tabs-header">
            <button class="product-tab active" data-tab="desc">Description</button>
            <button class="product-tab" data-tab="specs">Specifications</button>
            <button class="product-tab" data-tab="reviews">Reviews (${product.rating.count})</button>
          </div>
          <div class="product-tabs-content">
            <div class="product-tab-panel active" id="tab-desc">
              <p class="product-info-desc">${product.description}</p>
            </div>
            <div class="product-tab-panel" id="tab-specs">
              <table class="product-specs-table">
                ${specs.map(s => `<tr><td>${s.label}</td><td>${s.value}</td></tr>`).join('')}
              </table>
            </div>
            <div class="product-tab-panel" id="tab-reviews">
              <div class="reviews-summary">
                <div class="reviews-average">
                  <span class="reviews-average-score">${product.rating.rate}</span>
                  <div class="card-stars" style="font-size:1.5rem">${stars}</div>
                  <span>${product.rating.count} reviews</span>
                </div>
                <div class="reviews-bars">
                  ${[5,4,3,2,1].map(star => {
                    const pct = star <= Math.round(product.rating.rate) ? 60 : star === Math.round(product.rating.rate) ? 30 : 10;
                    return `
                      <div class="review-bar-row">
                        <span>${star} ★</span>
                        <div class="review-bar-track"><div class="review-bar-fill" style="width:${pct}%"></div></div>
                        <span>${pct}%</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
              <div class="reviews-list">
                <div class="review-item">
                  <div class="review-header">
                    <span class="review-author">Verified Buyer</span>
                    <span class="card-stars">${getStarHTML(4)}</span>
                    <span class="review-date">${new Date().toLocaleDateString()}</span>
                  </div>
                  <p class="review-text">Great product! Fast shipping and exactly as described. Would recommend to anyone looking for quality electronics.</p>
                </div>
                <div class="review-item">
                  <div class="review-header">
                    <span class="review-author">Happy Customer</span>
                    <span class="card-stars">${getStarHTML(5)}</span>
                    <span class="review-date">${new Date(Date.now() - 86400000 * 7).toLocaleDateString()}</span>
                  </div>
                  <p class="review-text">Excellent quality and value for money. The product exceeded my expectations in every way.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="product-info-qty">
          <span>Quantity:</span>
          <div class="qty-control">
            <button class="qty-btn" id="qtyDec">−</button>
            <input class="qty-input" id="qtyInput" type="number" value="1" min="1" max="99">
            <button class="qty-btn" id="qtyInc">+</button>
          </div>
        </div>
        <div class="product-info-actions">
          <button class="btn btn-primary btn-lg" id="addToCartDetail" ${!inStock ? 'disabled' : ''}>${inStock ? 'Add to Cart' : 'Sold Out'}</button>
          <button class="btn btn-outline btn-lg" id="buyNow" ${!inStock ? 'disabled' : ''}>Buy Now</button>
          <button class="btn btn-secondary btn-icon toggle-wishlist" data-id="${product.id}" data-title="${product.title.replace(/"/g, '&quot;')}" data-price="${product.price}" data-image="${product.image}" aria-label="Toggle wishlist">
            <span class="material-icons">${wishlist?.has(product.id) ? 'favorite' : 'favorite_border'}</span>
          </button>
        </div>
        <div class="product-share">
          <span>Share:</span>
          <button class="share-btn" data-share="twitter" aria-label="Share on Twitter"><span class="material-icons">alternate_email</span></button>
          <button class="share-btn" data-share="facebook" aria-label="Share on Facebook"><span class="material-icons">thumb_up</span></button>
          <button class="share-btn" data-share="copy" aria-label="Copy link"><span class="material-icons">link</span></button>
        </div>
        <div class="product-policies">
          <div class="policy-item"><span class="material-icons">local_shipping</span> <span>Free shipping on orders over $100</span></div>
          <div class="policy-item"><span class="material-icons">replay</span> <span>30-day easy returns</span></div>
          <div class="policy-item"><span class="material-icons">security</span> <span>Secure checkout with Stripe</span></div>
        </div>
      </div>
    </div>
  `;

  setupProductTabs();
  setupQuantityControls();
  setupImageZoom();
  setupShareButtons(product);
  setupCartButtons(product);
}

function setupProductTabs() {
  const container = document.querySelector('.product-tabs');
  if (!container) return;
  container.addEventListener('click', (e) => {
    const tab = e.target.closest('.product-tab');
    if (!tab) return;
    container.querySelectorAll('.product-tab').forEach(t => t.classList.remove('active'));
    container.querySelectorAll('.product-tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById(`tab-${tab.dataset.tab}`);
    if (panel) panel.classList.add('active');
  });
}

function setupQuantityControls() {
  document.getElementById('qtyDec')?.addEventListener('click', () => {
    const input = document.getElementById('qtyInput');
    if (input && Number(input.value) > 1) input.value = Number(input.value) - 1;
  });
  document.getElementById('qtyInc')?.addEventListener('click', () => {
    const input = document.getElementById('qtyInput');
    if (input && Number(input.value) < 99) input.value = Number(input.value) + 1;
  });
}

function setupImageZoom() {
  const mainImg = document.getElementById('mainImage');
  const zoomBtn = document.getElementById('zoomBtn');
  if (!mainImg) return;

  const toggleZoom = () => {
    mainImg.classList.toggle('zoomed');
    const overlay = document.querySelector('.product-zoom-overlay');
    if (mainImg.classList.contains('zoomed')) {
      if (!overlay) {
        const o = document.createElement('div');
        o.className = 'product-zoom-overlay';
        o.onclick = () => { mainImg.classList.remove('zoomed'); o.remove(); };
        document.body.appendChild(o);
      }
    } else {
      document.querySelector('.product-zoom-overlay')?.remove();
    }
  };

  zoomBtn?.addEventListener('click', toggleZoom);

  mainImg.addEventListener('mousemove', (e) => {
    if (!mainImg.classList.contains('zoomed')) {
      const { left, top, width, height } = mainImg.getBoundingClientRect();
      const x = (e.clientX - left) / width;
      const y = (e.clientY - top) / height;
      mainImg.style.transformOrigin = `${x * 100}% ${y * 100}%`;
    }
  });
  mainImg.addEventListener('mouseenter', () => {
    if (!mainImg.classList.contains('zoomed')) mainImg.style.transform = 'scale(1.5)';
  });
  mainImg.addEventListener('mouseleave', () => {
    if (!mainImg.classList.contains('zoomed')) mainImg.style.transform = 'scale(1)';
  });
}

function setupShareButtons(product) {
  document.querySelectorAll('[data-share]').forEach(btn => {
    btn.addEventListener('click', () => {
      const url = window.location.href;
      const text = `Check out ${product.title} at ElectroStore!`;
      switch (btn.dataset.share) {
        case 'twitter':
          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
          break;
        case 'facebook':
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
          break;
        case 'copy':
          navigator.clipboard.writeText(url).then(() => {
            cart.showToast('Link copied to clipboard!', 'info');
          }).catch(() => {
            const textarea = document.createElement('textarea');
            textarea.value = url;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            textarea.remove();
            cart.showToast('Link copied to clipboard!', 'info');
          });
          break;
      }
    });
  });
}

function setupCartButtons(product) {
  document.getElementById('addToCartDetail')?.addEventListener('click', () => {
    const qty = Number(document.getElementById('qtyInput')?.value || 1);
    cart.add({ id: product.id, title: product.title, price: product.price, image: product.image }, qty);
  });

  document.getElementById('buyNow')?.addEventListener('click', () => {
    const qty = Number(document.getElementById('qtyInput')?.value || 1);
    cart.add({ id: product.id, title: product.title, price: product.price, image: product.image }, qty);
    window.location.href = 'checkout.html';
  });
}

function renderRelatedProducts(product) {
  const container = document.getElementById('relatedProducts');
  if (!container || !allProducts.length) return;
  const related = getRelatedProducts(allProducts, product.category, product.id, 4);
  container.innerHTML = related.length ? related.map(p => `
    <a href="product.html?id=${p.id}" class="card">
      <img class="card-img" src="${p.image}" alt="${p.title}" loading="lazy">
      <div class="card-body" style="padding:12px 16px 16px">
        <div class="card-title" style="font-size:0.85rem">${p.title}</div>
        <div class="card-price-current" style="font-size:1.1rem">$${p.price.toFixed(2)}</div>
      </div>
    </a>
  `).join('') : '';
}

function renderRecentlyViewed() {
  const container = document.getElementById('recentlyViewed');
  if (!container) return;
  const viewed = storage.getRecentlyViewed();
  container.innerHTML = viewed.length ? viewed.slice(0, 4).map(p => `
    <a href="product.html?id=${p.id}" class="card">
      <img class="card-img" src="${p.image}" alt="${p.title}" loading="lazy">
      <div class="card-body" style="padding:12px 16px 16px">
        <div class="card-title" style="font-size:0.85rem">${p.title}</div>
        <div class="card-price-current" style="font-size:1.1rem">$${p.price.toFixed(2)}</div>
      </div>
    </a>
  `).join('') : '';
}

function initCartPage() {
  const container = document.getElementById('cartItems');
  const summary = document.getElementById('cartSummary');
  if (!container) return;

  function render() {
    const items = cart.items;
    if (!items.length) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><span class="material-icons" style="font-size:2rem">shopping_cart</span></div><h3>Your cart is empty</h3><p>Browse our products and add items to your cart.</p><a href="products.html" class="btn btn-primary">Shop Now</a></div>';
      if (summary) summary.style.display = 'none';
      return;
    }

    if (summary) summary.style.display = '';

    container.innerHTML = items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img class="cart-item-img" src="${item.image}" alt="${item.title}" loading="lazy">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
          <div class="cart-item-actions">
            <div class="qty-control">
              <button class="qty-btn cart-qty-dec">−</button>
              <input class="qty-input cart-qty" type="number" value="${item.quantity}" min="1" max="99" readonly>
              <button class="qty-btn cart-qty-inc">+</button>
            </div>
            <span class="cart-item-save toggle-wishlist" data-id="${item.id}" data-title="${item.title.replace(/"/g, '&quot;')}" data-price="${item.price}" data-image="${item.image}">Save for later</span>
            <span class="cart-item-remove cart-remove">Remove</span>
          </div>
        </div>
      </div>
    `).join('');

    renderSummary();
  }

  function renderSummary() {
    if (!summary) return;
    const subtotal = cart.getTotal();
    const shipping = subtotal > 100 ? 0 : 9.99;
    const tax = subtotal * 0.08;

    const couponCode = sessionStorage.getItem('es_coupon') || '';
    const discount = couponCode ? subtotal * 0.1 : 0;
    const total = subtotal + shipping + tax - discount;

    summary.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span></div>
      <div class="summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
      ${discount > 0 ? `<div class="summary-row" style="color:var(--success)"><span>Coupon (SAVE10)</span><span>-$${discount.toFixed(2)}</span></div>` : ''}
      <div class="coupon-input">
        <input type="text" placeholder="Coupon code" id="couponInput" value="${couponCode}">
        <button class="btn btn-secondary btn-sm" id="applyCoupon">Apply</button>
      </div>
      <div id="couponMsg" style="font-size:0.8rem;margin-top:4px"></div>
      <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
      ${subtotal < 100 ? `<div class="free-shipping-notice" style="font-size:0.8rem;color:var(--accent);text-align:center;margin:8px 0">Add $${(100 - subtotal).toFixed(2)} more for free shipping!</div>` : '<div class="free-shipping-notice" style="font-size:0.8rem;color:var(--success);text-align:center;margin:8px 0">You qualify for FREE shipping!</div>'}
      <a href="checkout.html" class="btn btn-primary btn-full" style="margin-top:16px">Proceed to Checkout</a>
      <a href="products.html" class="btn btn-ghost btn-full" style="margin-top:8px">Continue Shopping</a>
    `;

    setupCoupon();
  }

  function setupCoupon() {
    const msg = document.getElementById('couponMsg');
    document.getElementById('applyCoupon')?.addEventListener('click', () => {
      const input = document.getElementById('couponInput');
      const code = input?.value.trim().toUpperCase();
      if (!code) {
        if (msg) msg.textContent = 'Please enter a coupon code';
        return;
      }
      if (code === 'SAVE10') {
        sessionStorage.setItem('es_coupon', code);
        if (msg) { msg.textContent = 'Coupon applied: 10% off!'; msg.style.color = 'var(--success)'; }
        render();
      } else {
        sessionStorage.removeItem('es_coupon');
        if (msg) { msg.textContent = 'Invalid coupon code'; msg.style.color = 'var(--error)'; }
        render();
      }
    });
  }

  container.addEventListener('click', (e) => {
    const item = e.target.closest('.cart-item');
    if (!item) return;
    const id = Number(item.dataset.id);

    if (e.target.classList.contains('cart-qty-dec')) {
      const input = item.querySelector('.cart-qty');
      const val = Math.max(1, Number(input.value) - 1);
      input.value = val;
      cart.updateQuantity(id, val);
      render();
    }
    if (e.target.classList.contains('cart-qty-inc')) {
      const input = item.querySelector('.cart-qty');
      const val = Math.min(99, Number(input.value) + 1);
      input.value = val;
      cart.updateQuantity(id, val);
      render();
    }
    if (e.target.classList.contains('cart-remove')) {
      cart.remove(id);
      cart.showToast('Item removed from cart', 'info');
      render();
    }
  });

  render();
}

function initWishlistPage() {
  const container = document.getElementById('wishlistGrid');
  if (!container) return;

  function render() {
    const items = wishlist.items;
    if (!items.length) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><span class="material-icons" style="font-size:2rem">favorite_border</span></div><h3>Your wishlist is empty</h3><p>Save items you love to your wishlist.</p><a href="products.html" class="btn btn-primary">Browse Products</a></div>';
      return;
    }

    container.innerHTML = items.map(item => `
      <div class="card" data-id="${item.id}">
        <a href="product.html?id=${item.id}"><img class="card-img" src="${item.image}" alt="${item.title}" loading="lazy"></a>
        <div class="card-body">
          <div class="card-title">${item.title}</div>
          <div class="card-price-current">$${item.price.toFixed(2)}</div>
          <div class="card-actions" style="margin-top:12px">
            <button class="btn btn-primary btn-sm btn-full add-to-cart" data-id="${item.id}" data-title="${item.title.replace(/"/g, '&quot;')}" data-price="${item.price}" data-image="${item.image}">Add to Cart</button>
            <button class="btn btn-ghost btn-sm btn-full wishlist-remove" data-id="${item.id}">Remove</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.wishlist-remove');
    if (btn) {
      wishlist.remove(Number(btn.dataset.id));
      wishlist.showToast('Removed from wishlist', 'info');
      render();
    }
  });

  render();
}

function setupBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.innerHTML = '<span class="material-icons">keyboard_arrow_up</span>';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function setupNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    const email = input?.value.trim();
    if (!email) return;

    const subscribers = JSON.parse(localStorage.getItem('es_subscribers') || '[]');
    if (subscribers.includes(email)) {
      cart.showToast('You\'re already subscribed!', 'info');
    } else {
      subscribers.push(email);
      localStorage.setItem('es_subscribers', JSON.stringify(subscribers));
      input.value = '';
      cart.showToast('Thanks for subscribing! Check your inbox.', 'success');
    }
  });
}

function setupAccountModal() {
  const loginTriggers = document.querySelectorAll('[data-open-login]');
  const registerTriggers = document.querySelectorAll('[data-open-register]');

  if (!loginTriggers.length && !registerTriggers.length) return;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'authModal';
  modal.innerHTML = `
    <div class="modal">
      <button class="modal-close" id="authModalClose"><span class="material-icons">close</span></button>
      <div id="authContent"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => modal.classList.remove('open');
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.getElementById('authModalClose')?.addEventListener('click', closeModal);

  async function apiLogin(email, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  }

  async function apiRegister(body) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
  }

  function showLogin() {
    modal.classList.add('open');
    document.getElementById('authContent').innerHTML = `
      <h2 class="modal-title">Welcome Back</h2>
      <p style="color:var(--text-secondary);margin-bottom:20px">Sign in to your account</p>
      <form id="loginForm" onsubmit="return false">
        <div class="form-group" style="margin-bottom:16px">
          <label style="display:block;margin-bottom:6px;font-weight:500">Email</label>
          <input type="email" id="loginEmail" placeholder="your@email.com" required>
        </div>
        <div class="form-group" style="margin-bottom:16px">
          <label style="display:block;margin-bottom:6px;font-weight:500">Password</label>
          <input type="password" id="loginPassword" placeholder="Enter your password" required>
        </div>
        <button class="btn btn-primary btn-full" type="submit">Sign In</button>
      </form>
      <p style="text-align:center;margin-top:16px;color:var(--text-secondary)">Don't have an account? <a href="#" id="switchToRegister" style="color:var(--accent);font-weight:600">Sign Up</a></p>
    `;
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      try {
        const data = await apiLogin(email, password);
        localStorage.setItem('es_current_user', JSON.stringify(data.user));
        localStorage.setItem('es_token', data.token);
        cart.showToast('Signed in successfully!', 'success');
        closeModal();
        updateAuthUI();
      } catch (err) {
        cart.showToast(err.message, 'error');
      }
    });
    document.getElementById('switchToRegister')?.addEventListener('click', (e) => { e.preventDefault(); showRegister(); });
  }

  function showRegister() {
    modal.classList.add('open');
    document.getElementById('authContent').innerHTML = `
      <h2 class="modal-title">Create Account</h2>
      <p style="color:var(--text-secondary);margin-bottom:20px">Join ElectroStore today</p>
      <form id="registerForm" onsubmit="return false">
        <div class="form-group" style="margin-bottom:16px">
          <label style="display:block;margin-bottom:6px;font-weight:500">Full Name</label>
          <input type="text" id="regName" placeholder="John Doe" required>
        </div>
        <div class="form-group" style="margin-bottom:16px">
          <label style="display:block;margin-bottom:6px;font-weight:500">Email</label>
          <input type="email" id="regEmail" placeholder="your@email.com" required>
        </div>
        <div class="form-group" style="margin-bottom:16px">
          <label style="display:block;margin-bottom:6px;font-weight:500">Password</label>
          <input type="password" id="regPassword" placeholder="At least 8 characters" required minlength="8">
        </div>
        <button class="btn btn-primary btn-full" type="submit">Create Account</button>
      </form>
      <p style="text-align:center;margin-top:16px;color:var(--text-secondary)">Already have an account? <a href="#" id="switchToLogin" style="color:var(--accent);font-weight:600">Sign In</a></p>
    `;
    document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value;
      const email = document.getElementById('regEmail').value;
      const password = document.getElementById('regPassword').value;
      const names = name.split(' ');
      const firstName = names[0] || '';
      const lastName = names.slice(1).join(' ') || '';
      try {
        const data = await apiRegister({ email, password, firstName, lastName });
        localStorage.setItem('es_current_user', JSON.stringify(data.user));
        localStorage.setItem('es_token', data.token);
        cart.showToast('Account created! Welcome!', 'success');
        closeModal();
        updateAuthUI();
      } catch (err) {
        cart.showToast(err.message, 'error');
      }
    });
    document.getElementById('switchToLogin')?.addEventListener('click', (e) => { e.preventDefault(); showLogin(); });
  }

  loginTriggers.forEach(el => el.addEventListener('click', showLogin));
  registerTriggers.forEach(el => el.addEventListener('click', showRegister));
}

function updateAuthUI() {
  const user = JSON.parse(localStorage.getItem('es_current_user') || 'null');
  document.querySelectorAll('[data-auth-user]').forEach(el => {
    if (user) { el.textContent = user.name; el.style.display = ''; }
    else el.style.display = 'none';
  });
  document.querySelectorAll('[data-auth-login]').forEach(el => el.style.display = user ? 'none' : '');
  document.querySelectorAll('[data-auth-logout]').forEach(el => el.style.display = user ? '' : 'none');
}

function setupCategoryNav() {
  document.querySelectorAll('[data-category]').forEach(el => {
    el.addEventListener('click', () => {
      const cat = el.dataset.category;
      window.location.href = `products.html?cat=${encodeURIComponent(cat)}`;
    });
  });
}

function setupMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const nav = document.querySelector('.header-nav');
  if (!hamburger || !nav) return;
  hamburger.addEventListener('click', () => {
    nav.classList.toggle('open');
    hamburger.classList.toggle('active');
  });
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      hamburger.classList.remove('active');
    });
  });
}

function setupThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    import('./theme.js').then(m => m.toggleTheme());
  });
}

function initHeroSlider() {
  const slider = document.querySelector('[data-hero-slider]');
  if (!slider) return;

  const slides = slider.querySelectorAll('[data-hero-slide]');
  const dots = slider.querySelectorAll('[data-hero-dot]');
  const prevBtn = slider.querySelector('[data-hero-prev]');
  const nextBtn = slider.querySelector('[data-hero-next]');
  const total = slides.length;
  if (total < 2) return;

  let current = 0;
  let interval;

  function goTo(index) {
    slides.forEach((s, i) => {
      s.classList.toggle('hero-slide--active', i === index);
    });
    dots.forEach((d, i) => {
      d.classList.toggle('hero-dot--active', i === index);
    });
    current = index;
  }

  function next() { goTo((current + 1) % total); }
  function prev() { goTo((current - 1 + total) % total); }

  function resetInterval() {
    clearInterval(interval);
    interval = setInterval(next, 5000);
  }

  prevBtn?.addEventListener('click', () => { prev(); resetInterval(); });
  nextBtn?.addEventListener('click', () => { next(); resetInterval(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); resetInterval(); });
  });

  interval = setInterval(next, 5000);
}

function setupRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}
