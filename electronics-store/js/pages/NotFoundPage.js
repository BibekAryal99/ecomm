export class NotFoundPage {
  render() {
    return `
      <div class="not-found-page">
        <div class="container">
          <div class="not-found-content">
            <span class="not-found-code">404</span>
            <h1 class="not-found-title">Page Not Found</h1>
            <p class="not-found-text">The page you're looking for doesn't exist or has been moved.</p>
            <div class="not-found-actions">
              <a href="#home" class="btn btn-primary btn-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                Go Home
              </a>
              <a href="#products" class="btn btn-outline btn-lg">Browse Products</a>
            </div>
            <div class="not-found-links">
              <p>Try these popular pages:</p>
              <div class="not-found-links__grid">
                <a href="#products?category=electronics" class="not-found-link">Electronics</a>
                <a href="#products?category=laptops" class="not-found-link">Laptops</a>
                <a href="#products?category=smartphones" class="not-found-link">Smartphones</a>
                <a href="#account/login" class="not-found-link">Sign In</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  mount(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;
    container.innerHTML = this.render();
  }
}

export default NotFoundPage;
