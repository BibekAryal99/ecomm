export class Skeleton {
  constructor() {
    this._container = null;
  }

  render(type = 'card') {
    switch (type) {
      case 'card': return this.renderProductCardSkeleton();
      case 'text': return this.renderTextSkeleton();
      case 'image': return this.renderImageSkeleton();
      case 'table': return this.renderTableSkeleton();
      case 'product-detail': return this.renderProductDetailSkeleton();
      case 'cart-item': return this.renderCartItemSkeleton();
      default: return this.renderTextSkeleton();
    }
  }

  renderProductCardSkeleton() {
    return `<div class="skeleton-card" role="status" aria-label="Loading product">
      <div class="skeleton-image shimmer"></div>
      <div class="skeleton-body">
        <div class="skeleton-text skeleton-text--short shimmer"></div>
        <div class="skeleton-text skeleton-text--medium shimmer"></div>
        <div class="skeleton-text skeleton-text--long shimmer"></div>
        <div class="skeleton-price shimmer"></div>
        <div class="skeleton-button shimmer"></div>
      </div>
    </div>`;
  }

  renderTextSkeleton(lines = 3) {
    const lineItems = Array.from({ length: lines }, (_, i) =>
      `<div class="skeleton-text ${i === lines - 1 ? 'skeleton-text--short' : ''} shimmer"></div>`
    ).join('');
    return `<div class="skeleton-text-block" role="status" aria-label="Loading content">${lineItems}</div>`;
  }

  renderImageSkeleton() {
    return `<div class="skeleton-image skeleton-image--rect shimmer" role="status" aria-label="Loading image"></div>`;
  }

  renderTableSkeleton(rows = 5, cols = 4) {
    const headerCells = Array.from({ length: cols }, () =>
      '<th class="skeleton-th shimmer"></th>'
    ).join('');
    const rowCells = Array.from({ length: rows }, () =>
      `<tr>${Array.from({ length: cols }, () => '<td class="skeleton-td shimmer"></td>').join('')}</tr>`
    ).join('');
    return `<table class="skeleton-table" role="status" aria-label="Loading table">
      <thead><tr>${headerCells}</tr></thead>
      <tbody>${rowCells}</tbody>
    </table>`;
  }

  renderProductDetailSkeleton() {
    return `<div class="skeleton-detail" role="status" aria-label="Loading product details">
      <div class="skeleton-detail__gallery">
        <div class="skeleton-image skeleton-image--main shimmer"></div>
        <div class="skeleton-thumbnails">
          ${Array.from({ length: 4 }, () => '<div class="skeleton-image skeleton-image--thumb shimmer"></div>').join('')}
        </div>
      </div>
      <div class="skeleton-detail__info">
        <div class="skeleton-breadcrumb shimmer"></div>
        <div class="skeleton-text skeleton-text--long shimmer"></div>
        <div class="skeleton-text skeleton-text--medium shimmer"></div>
        <div class="skeleton-rating shimmer"></div>
        <div class="skeleton-price skeleton-price--large shimmer"></div>
        <div class="skeleton-text skeleton-text--long shimmer"></div>
        <div class="skeleton-text skeleton-text--long shimmer"></div>
        <div class="skeleton-button shimmer"></div>
        <div class="skeleton-button skeleton-button--secondary shimmer"></div>
      </div>
    </div>`;
  }

  renderCartItemSkeleton() {
    return `<div class="skeleton-cart-item" role="status" aria-label="Loading cart item">
      <div class="skeleton-image skeleton-image--cart shimmer"></div>
      <div class="skeleton-cart-item__details">
        <div class="skeleton-text skeleton-text--medium shimmer"></div>
        <div class="skeleton-text skeleton-text--short shimmer"></div>
        <div class="skeleton-price shimmer"></div>
      </div>
    </div>`;
  }

  mount(container) {
    this._container = container;
  }

  remove() {
    if (this._container) {
      this._container.innerHTML = '';
    }
  }

  show(container, type = 'card') {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (container) {
      container.innerHTML = this.render(type);
    }
  }

  hide(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (container) {
      container.innerHTML = '';
    }
  }
}

export default Skeleton;
