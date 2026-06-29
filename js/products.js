export function createProductCard(product, wishlist) {
  const stars = getStarHTML(product.rating.rate);
  const category = product.category || '';
  const brand = extractBrand(product);
  const inStock = product.rating.count > 0;
  const isNew = product.id > 16;
  const onSale = product.originalPrice && product.price < product.originalPrice;
  const inWishlist = wishlist?.has(product.id);

  return `
    <div class="card" data-id="${product.id}">
      <div class="card-img-wrap">
        <a href="product.html?id=${product.id}">
          <img class="card-img" src="${product.image}" alt="${product.title}" loading="lazy">
        </a>
        <div class="card-badges">
          ${isNew ? '<span class="badge badge-new">New</span>' : ''}
          ${onSale ? '<span class="badge badge-sale">Sale</span>' : ''}
          ${!inStock ? '<span class="badge" style="background:var(--text-tertiary);color:white">Out of Stock</span>' : ''}
        </div>
        ${inStock ? `
        <div class="card-wishlist">
          <button class="wishlist-btn toggle-wishlist" data-id="${product.id}" data-title="${product.title.replace(/"/g, '&quot;')}" data-price="${product.price}" data-image="${product.image}" aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}">
            <span class="material-icons">${inWishlist ? 'favorite' : 'favorite_border'}</span>
          </button>
        </div>` : ''}
      </div>
      <div class="card-body">
        <div class="card-category">
          <a href="products.html?cat=${encodeURIComponent(category)}" onclick="event.stopPropagation()">${category}</a>
        </div>
        <a href="product.html?id=${product.id}" class="card-title-link">
          <div class="card-title">${product.title}</div>
        </a>
        ${brand ? `<div class="card-brand">${brand}</div>` : ''}
        <div class="card-rating">
          <span class="card-stars">${stars}</span>
          <span>(${product.rating.count})</span>
        </div>
        <div class="card-price">
          <span class="card-price-current">$${product.price.toFixed(2)}</span>
          ${onSale ? `<span class="card-price-old">$${product.originalPrice.toFixed(2)}</span>` : ''}
        </div>
        <div class="card-stock" style="font-size:0.75rem;margin-bottom:10px;color:${inStock ? 'var(--success)' : 'var(--error)'}">
          ${inStock ? '✓ In Stock' : '✕ Out of Stock'}
        </div>
        <div class="card-actions">
          <button class="btn btn-primary btn-sm btn-full add-to-cart" data-id="${product.id}" data-title="${product.title.replace(/"/g, '&quot;')}" data-price="${product.price}" data-image="${product.image}" ${!inStock ? 'disabled' : ''}>${inStock ? 'Add to Cart' : 'Sold Out'}</button>
        </div>
      </div>
    </div>
  `;
}

export function createProductCardHorizontal(product, wishlist) {
  const stars = getStarHTML(product.rating.rate);
  const onSale = product.originalPrice && product.price < product.originalPrice;
  const inStock = product.rating.count > 0;

  return `
    <div class="card" data-id="${product.id}" style="display:flex">
      <div class="card-img-wrap" style="flex-shrink:0">
        <a href="product.html?id=${product.id}">
          <img class="card-img" src="${product.image}" alt="${product.title}" loading="lazy" style="width:200px">
        </a>
      </div>
      <div class="card-body" style="flex:1">
        <div class="card-category">${product.category}</div>
        <a href="product.html?id=${product.id}" class="card-title-link">
          <div class="card-title">${product.title}</div>
        </a>
        <div class="card-rating">
          <span class="card-stars">${stars}</span>
          <span>(${product.rating.count})</span>
        </div>
        <div class="card-price">
          <span class="card-price-current">$${product.price.toFixed(2)}</span>
          ${onSale ? `<span class="card-price-old">$${product.originalPrice.toFixed(2)}</span>` : ''}
        </div>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${product.description}</p>
        <div class="card-stock" style="font-size:0.8rem;margin-bottom:10px;color:${inStock ? 'var(--success)' : 'var(--error)'}">${inStock ? '✓ In Stock' : '✕ Out of Stock'}</div>
        <div class="card-actions">
          <button class="btn btn-primary btn-sm add-to-cart" data-id="${product.id}" data-title="${product.title.replace(/"/g, '&quot;')}" data-price="${product.price}" data-image="${product.image}" ${!inStock ? 'disabled' : ''}>${inStock ? 'Add to Cart' : 'Sold Out'}</button>
          <button class="btn btn-ghost btn-sm toggle-wishlist" data-id="${product.id}" data-title="${product.title.replace(/"/g, '&quot;')}" data-price="${product.price}" data-image="${product.image}"><span class="material-icons">favorite_border</span></button>
        </div>
      </div>
    </div>
  `;
}

export function createSkeletonCards(count = 8) {
  return Array.from({ length: count }, () => `
    <div class="skeleton skeleton-card">
      <div class="skeleton-img"></div>
      <div style="padding:16px">
        <div class="skeleton-text w50"></div>
        <div class="skeleton-text"></div>
        <div class="skeleton-text w75"></div>
      </div>
    </div>
  `).join('');
}

export function getStarHTML(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  let html = '';
  for (let i = 0; i < full; i++) html += '<span class="material-icons" style="font-size:inherit;color:#FEBC2E">star</span>';
  if (half) html += '<span class="material-icons" style="font-size:inherit;color:#FEBC2E">star_half</span>';
  for (let i = 0; i < empty; i++) html += '<span class="material-icons" style="font-size:inherit;color:#FEBC2E">star_border</span>';
  return html;
}

export function renderProducts(products, container, view = 'grid', wishlist = null) {
  if (!container) return;
  container.classList.toggle('list', view === 'list');
  container.innerHTML = products.length
    ? (view === 'list'
        ? products.map(p => createProductCardHorizontal(p, wishlist)).join('')
        : products.map(p => createProductCard(p, wishlist)).join(''))
    : `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon"><span class="material-icons" style="font-size:2rem">inventory_2</span></div><h3>No products found</h3><p>Try adjusting your filters or search terms.</p></div>`;
}

export function setupAddToCartButtons(cart) {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    e.preventDefault();
    const product = {
      id: Number(btn.dataset.id),
      title: btn.dataset.title,
      price: Number(btn.dataset.price),
      image: btn.dataset.image,
    };
    cart.add(product);
  });
}

export function setupWishlistButtons(wishlist) {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.toggle-wishlist');
    if (!btn) return;
    e.preventDefault();
    const product = {
      id: Number(btn.dataset.id),
      title: btn.dataset.title,
      price: Number(btn.dataset.price),
      image: btn.dataset.image,
    };
    const added = wishlist.toggle(product);
    btn.innerHTML = added ? '<span class="material-icons">favorite</span>' : '<span class="material-icons">favorite_border</span>';
  });
}

export function extractBrand(product) {
  const title = product.title || '';
  const knownBrands = ['Apple', 'Samsung', 'Sony', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'Microsoft', 'Google', 'Bose', 'Beats', 'JBL', 'Logitech', 'Razer', 'Corsair', 'NVIDIA', 'AMD', 'Intel', 'Philips', 'Panasonic', 'LG', 'Toshiba', 'Canon', 'Nikon', 'Fitbit', 'Garmin', 'Huawei', 'Xiaomi', 'OnePlus'];
  const lower = title.toLowerCase();
  for (const brand of knownBrands) {
    if (lower.includes(brand.toLowerCase())) return brand;
  }
  return '';
}

export function getSalePrice(price) {
  const discounts = [0.1, 0.15, 0.2, 0.25, 0.3];
  const discount = discounts[Math.floor(Math.random() * discounts.length)];
  return price / (1 - discount);
}
