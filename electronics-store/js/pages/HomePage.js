import { store } from '../state/Store.js';
import { formatPrice, truncate, debounce } from '../utils/index.js';
import { ProductCard } from '../components/ProductCard.js';
import { storage } from '../storage/index.js';

export class HomePage {
  _container;
  _element;
  _products;
  _carouselInterval;
  _currentSlide;

  constructor() {
    this._container = null;
    this._element = null;
    this._products = [];
    this._carouselInterval = null;
    this._currentSlide = 0;
  }

  async load() {
    try {
      const { createApiClient } = await import('../api/index.js');
      const api = createApiClient();
      const [products, categories] = await Promise.all([
        api.getAllProducts(),
        api.getAllCategories(),
      ]);
      this._products = products;
      store.setState({ products: { items: products, loading: false, error: null }, categories });
      return products;
    } catch (err) {
      store.setState({ products: { items: [], loading: false, error: err.message } });
      throw err;
    }
  }

  render() {
    const products = this._products;
    const categories = store.getState('categories') || [];

    return `
      ${this._renderAnnouncementBar()}
      ${this._renderHero()}
      ${this._renderFeaturedCategories(categories)}
      ${this._renderFlashSale(products.slice(0, 4))}
      ${this._renderBestSellers(products.slice(0, 8))}
      ${this._renderTrendingProducts(products.slice(4, 12))}
      ${this._renderTopRatedProducts(products.slice(0, 6))}
      ${this._renderNewArrivals(products.slice(2, 10))}
      ${this._renderBrandShowcase()}
      ${this._renderRecentlyViewed()}
      ${this._renderTestimonials()}
      ${this._renderNewsletter()}
      ${this._renderTrustIndicators()}
    `;
  }

  _renderAnnouncementBar() {
    return `
      <div class="announcement-bar">
        <div class="container">
          <div class="announcement-bar__content">
            <span class="announcement-bar__text">Free shipping on orders over $50</span>
            <span class="announcement-bar__separator">|</span>
            <span class="announcement-bar__text">Summer Sale — Up to 40% Off</span>
            <span class="announcement-bar__separator">|</span>
            <a href="#products?filter=sale" class="announcement-bar__link">Shop Now →</a>
          </div>
          <button class="announcement-bar__close" aria-label="Dismiss announcement">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  _renderHero() {
    const images = ['../images/hero-1.svg', '../images/hero-2.svg', '../images/hero-3.svg'];

    const slidesHtml = images.map((img, i) => `
      <div class="hero__slide${i === 0 ? ' hero__slide--active' : ''}" data-hero-slide="${i}">
        <img src="${img}" alt="" class="hero__slide-img" aria-hidden="true">
      </div>
    `).join('');

    const dotsHtml = images.map((_, i) => `
      <button class="hero__dot${i === 0 ? ' hero__dot--active' : ''}" data-hero-dot="${i}" aria-label="Go to slide ${i + 1}"></button>
    `).join('');

    return `
      <section class="hero hero-slider" aria-label="Hero banner" data-hero-slider>
        <div class="hero__slides" data-hero-slides>
          ${slidesHtml}
        </div>
        <button class="hero__arrow hero__arrow--prev" data-hero-prev aria-label="Previous slide">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button class="hero__arrow hero__arrow--next" data-hero-next aria-label="Next slide">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
        <div class="hero__dots" role="tablist" aria-label="Slide navigation">
          ${dotsHtml}
        </div>
      </section>
    `;
  }

  _renderFeaturedCategories(categories) {
    const cats = categories.length > 0 ? categories.slice(0, 6) :
      ['Electronics', 'Laptops', 'Smartphones', 'Audio', 'Gaming', 'Accessories'];

    return `
      <section class="section featured-categories" aria-label="Featured categories">
        <div class="container">
          <div class="section__header">
            <h2 class="section-title">Shop by Category</h2>
            <p class="section-subtitle">Browse our curated collection of premium electronics</p>
          </div>
          <div class="category-grid">
            ${cats.map((cat, i) => `
              <a href="#products?category=${encodeURIComponent(typeof cat === 'string' ? cat : cat.slug || cat)}" class="category-card" style="--delay: ${i * 0.1}s">
                <div class="category-card__icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                    <line x1="8" y1="21" x2="16" y2="21"></line>
                    <line x1="12" y1="17" x2="12" y2="21"></line>
                  </svg>
                </div>
                <h3 class="category-card__title">${typeof cat === 'string' ? cat : cat.name || cat}</h3>
                <span class="category-card__count">View Products →</span>
              </a>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderFlashSale(products) {
    const endTime = new Date();
    endTime.setHours(23, 59, 59, 999);

    return `
      <section class="section flash-sale" aria-label="Flash sale">
        <div class="container">
          <div class="flash-sale__header">
            <div class="flash-sale__header-left">
              <div class="flash-sale__badge">⚡ Flash Sale</div>
              <h2 class="section-title">Limited Time Offers</h2>
            </div>
            <div class="flash-sale__countdown" data-countdown data-end="${endTime.toISOString()}">
              <div class="countdown__item">
                <span class="countdown__value" data-countdown-hours>00</span>
                <span class="countdown__label">Hours</span>
              </div>
              <span class="countdown__sep">:</span>
              <div class="countdown__item">
                <span class="countdown__value" data-countdown-minutes>00</span>
                <span class="countdown__label">Minutes</span>
              </div>
              <span class="countdown__sep">:</span>
              <div class="countdown__item">
                <span class="countdown__value" data-countdown-seconds>00</span>
                <span class="countdown__label">Seconds</span>
              </div>
            </div>
          </div>
          <div class="flash-sale__grid">
            ${products.map(p => {
              const orig = p.price * (1 + Math.random() * 0.4);
              const saleProduct = { ...p, originalPrice: orig, badges: ['sale'] };
              const card = new ProductCard(saleProduct, { showRating: true, lazyImage: false });
              return card.renderGridView();
            }).join('')}
          </div>
          <div class="flash-sale__footer">
            <a href="#products?filter=sale" class="btn btn-outline">View All Deals →</a>
          </div>
        </div>
      </section>
    `;
  }

  _renderBestSellers(products) {
    return `
      <section class="section best-sellers" aria-label="Best selling products">
        <div class="container">
          <div class="section__header section__header--row">
            <div>
              <h2 class="section-title">Best Sellers</h2>
              <p class="section-subtitle">Our most popular products based on sales</p>
            </div>
            <a href="#products?sort=rating" class="btn btn-link">View All →</a>
          </div>
          <div class="product-carousel" data-carousel>
            <button class="carousel__btn carousel__btn--prev" aria-label="Previous" data-carousel-prev>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <div class="product-carousel__track" data-carousel-track>
              <div class="product-carousel__grid">
                ${products.map(p => {
                  const card = new ProductCard(p, { showRating: true, lazyImage: true });
                  return card.renderGridView();
                }).join('')}
              </div>
            </div>
            <button class="carousel__btn carousel__btn--next" aria-label="Next" data-carousel-next>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>
      </section>
    `;
  }

  _renderTrendingProducts(products) {
    return `
      <section class="section trending-products" aria-label="Trending products" style="background: var(--color-bg-secondary)">
        <div class="container">
          <div class="section__header">
            <h2 class="section-title">Trending Now</h2>
            <p class="section-subtitle">What everyone's talking about this week</p>
          </div>
          <div class="product-grid product-grid--4">
            ${products.map(p => {
              const card = new ProductCard({ ...p, badges: ['trending'] }, { showRating: true });
              return card.renderGridView();
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderTopRatedProducts(products) {
    return `
      <section class="section top-rated" aria-label="Top rated products">
        <div class="container">
          <div class="section__header">
            <h2 class="section-title">Top Rated</h2>
            <p class="section-subtitle">Highest customer ratings</p>
          </div>
          <div class="product-grid product-grid--3">
            ${products.map(p => {
              const card = new ProductCard({ ...p, badges: ['bestseller'] }, { showRating: true });
              return card.renderGridView();
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderNewArrivals(products) {
    return `
      <section class="section new-arrivals" aria-label="New arrivals" style="background: var(--color-bg-secondary)">
        <div class="container">
          <div class="section__header section__header--row">
            <div>
              <h2 class="section-title">New Arrivals</h2>
              <p class="section-subtitle">The latest products added to our store</p>
            </div>
            <a href="#products?sort=newest" class="btn btn-link">View All →</a>
          </div>
          <div class="product-grid product-grid--4">
            ${products.map(p => {
              const card = new ProductCard({ ...p, badges: ['new'] }, { showRating: true });
              return card.renderGridView();
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderBrandShowcase() {
    const brands = ['Samsung', 'Apple', 'Sony', 'LG', 'Bose', 'Dell', 'HP', 'Lenovo'];
    return `
      <section class="section brand-showcase" aria-label="Brands we carry">
        <div class="container">
          <h2 class="section-title" style="text-align:center">Trusted Brands</h2>
          <p class="section-subtitle" style="text-align:center;margin:0 auto 2rem">We partner with the world's leading technology companies</p>
          <div class="brand-grid">
            ${brands.map(b => `
              <div class="brand-card">
                <span class="brand-card__name">${b}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderRecentlyViewed() {
    const items = storage.getRecentlyViewed();
    if (!items || items.length === 0) return '';

    const products = this._products;
    const viewed = items
      .map(rv => products.find(p => p.id === rv.id))
      .filter(Boolean)
      .slice(0, 8);

    if (viewed.length === 0) return '';

    return `
      <section class="section recently-viewed" aria-label="Recently viewed products">
        <div class="container">
          <div class="section__header">
            <h2 class="section-title">Recently Viewed</h2>
            <p class="section-subtitle">Pick up where you left off</p>
          </div>
          <div class="product-grid product-grid--4">
            ${viewed.map(p => new ProductCard(p, { showRating: true }).renderGridView()).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderTestimonials() {
    const testimonials = [
      { name: 'Sarah M.', role: 'Tech Enthusiast', text: 'Excellent service and fast shipping. The laptop I ordered exceeded my expectations!', rating: 5 },
      { name: 'James R.', role: 'Professional Photographer', text: 'Best place for camera gear. Great prices and the customer support is outstanding.', rating: 5 },
      { name: 'Emily L.', role: 'Gamer', text: 'Built my entire gaming setup from here. Amazing selection of peripherals and components.', rating: 5 },
    ];

    return `
      <section class="section testimonials" aria-label="Customer testimonials">
        <div class="container">
          <div class="section__header">
            <h2 class="section-title">What Our Customers Say</h2>
            <p class="section-subtitle">Join 50,000+ satisfied customers</p>
          </div>
          <div class="testimonial-grid">
            ${testimonials.map(t => `
              <div class="testimonial-card">
                <div class="testimonial-card__stars">
                  ${Array.from({ length: t.rating }, () => `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--star-color)">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  `).join('')}
                </div>
                <p class="testimonial-card__text">"${t.text}"</p>
                <div class="testimonial-card__author">
                  <div class="testimonial-card__avatar">${t.name.charAt(0)}</div>
                  <div>
                    <span class="testimonial-card__name">${t.name}</span>
                    <span class="testimonial-card__role">${t.role}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderNewsletter() {
    return `
      <section class="section newsletter-section" aria-label="Newsletter signup" style="background: var(--gradient-primary); color: white;">
        <div class="container">
          <div class="newsletter-section__content" style="text-align:center">
            <h2 class="newsletter-section__title" style="color:white;font-size:var(--text-heading-md)">Stay Ahead of the Curve</h2>
            <p style="color:rgba(255,255,255,0.8);margin-bottom:1.5rem;max-width:500px;margin-left:auto;margin-right:auto">Get exclusive access to new arrivals, special promotions, and tech tips.</p>
            <form class="newsletter-section__form" data-newsletter-form>
              <div style="display:flex;gap:0.5rem;max-width:450px;margin:0 auto">
                <label for="home-newsletter" class="sr-only">Email</label>
                <input type="email" id="home-newsletter" class="form-input" placeholder="Enter your email" required style="flex:1">
                <button type="submit" class="btn btn-accent">Subscribe</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  _renderTrustIndicators() {
    const indicators = [
      { icon: 'shield', title: 'Secure Checkout', text: 'SSL encrypted payments' },
      { icon: 'truck', title: 'Free Shipping', text: 'Orders over $50' },
      { icon: 'refresh', title: 'Easy Returns', text: '30-day return policy' },
      { icon: 'headphones', title: '24/7 Support', text: 'Dedicated help center' },
    ];

    return `
      <section class="section trust-indicators" aria-label="Trust indicators">
        <div class="container">
          <div class="trust-grid">
            ${indicators.map(ind => `
              <div class="trust-card">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5">
                  ${ind.icon === 'shield' ? '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>' : ''}
                  ${ind.icon === 'truck' ? '<rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle>' : ''}
                  ${ind.icon === 'refresh' ? '<polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>' : ''}
                  ${ind.icon === 'headphones' ? '<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>' : ''}
                </svg>
                <h3 class="trust-card__title">${ind.title}</h3>
                <p class="trust-card__text">${ind.text}</p>
              </div>
            `).join('')}
          </div>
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
    this._initCarousels();
    this._initCountdown();
    this._initHeroSlider();
  }

  destroy() {
    if (this._carouselInterval) clearInterval(this._carouselInterval);
    if (this._heroInterval) clearInterval(this._heroInterval);
    this._container = null;
    this._element = null;
  }

  _attachEvents() {
    const announceClose = this._element?.querySelector('.announcement-bar__close');
    announceClose?.addEventListener('click', () => {
      const bar = announceClose.closest('.announcement-bar');
      if (bar) bar.style.display = 'none';
    });

    document.querySelectorAll('[data-newsletter-form]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('.form-input, .newsletter__input, [type="email"]');
        if (input?.value.trim()) {
          window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Thanks for subscribing!', type: 'success' } }));
          input.value = '';
        }
      });
    });
  }

  _initCarousels() {
    this._element?.querySelectorAll('[data-carousel]').forEach(carousel => {
      const track = carousel.querySelector('[data-carousel-track]');
      const prev = carousel.querySelector('[data-carousel-prev]');
      const next = carousel.querySelector('[data-carousel-next]');
      const grid = carousel.querySelector('.product-carousel__grid');
      if (!track || !grid) return;

      let scrollPos = 0;

      const scroll = (dir) => {
        const cardWidth = grid.querySelector('.product-card')?.offsetWidth || 280;
        const gap = 24;
        const scrollAmount = (cardWidth + gap) * 2;
        if (dir === 'next') {
          scrollPos = Math.min(scrollPos + scrollAmount, grid.scrollWidth - track.offsetWidth);
        } else {
          scrollPos = Math.max(scrollPos - scrollAmount, 0);
        }
        track.scrollTo({ left: scrollPos, behavior: 'smooth' });
      };

      prev?.addEventListener('click', () => scroll('prev'));
      next?.addEventListener('click', () => scroll('next'));
    });
  }

  _initCountdown() {
    const countdown = this._element?.querySelector('[data-countdown]');
    if (!countdown) return;

    const endTime = new Date(countdown.dataset.end).getTime();

    const update = () => {
      const now = Date.now();
      let diff = Math.max(0, endTime - now);

      const hours = Math.floor(diff / 3600000);
      diff -= hours * 3600000;
      const minutes = Math.floor(diff / 60000);
      diff -= minutes * 60000;
      const seconds = Math.floor(diff / 1000);

      const hEl = countdown.querySelector('[data-countdown-hours]');
      const mEl = countdown.querySelector('[data-countdown-minutes]');
      const sEl = countdown.querySelector('[data-countdown-seconds]');
      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
      if (sEl) sEl.textContent = String(seconds).padStart(2, '0');

      if (diff <= 0) clearInterval(interval);
    };

    update();
    const interval = setInterval(update, 1000);
  }

  _initHeroSlider() {
    const slider = this._element?.querySelector('[data-hero-slider]');
    if (!slider) return;

    const slides = slider.querySelectorAll('[data-hero-slide]');
    const dots = slider.querySelectorAll('[data-hero-dot]');
    const prevBtn = slider.querySelector('[data-hero-prev]');
    const nextBtn = slider.querySelector('[data-hero-next]');
    const total = slides.length;
    if (total < 2) return;

    let current = 0;

    const goTo = (index) => {
      slides.forEach((s, i) => {
        s.classList.toggle('hero__slide--active', i === index);
      });
      dots.forEach((d, i) => {
        d.classList.toggle('hero__dot--active', i === index);
      });
      current = index;
    };

    const next = () => goTo((current + 1) % total);
    const prev = () => goTo((current - 1 + total) % total);

    prevBtn?.addEventListener('click', () => { prev(); this._resetHeroInterval(); });
    nextBtn?.addEventListener('click', () => { next(); this._resetHeroInterval(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); this._resetHeroInterval(); });
    });

    this._startHeroInterval = () => {
      if (this._heroInterval) clearInterval(this._heroInterval);
      this._heroInterval = setInterval(next, 5000);
    };

    this._resetHeroInterval = () => {
      clearInterval(this._heroInterval);
      this._heroInterval = setInterval(next, 5000);
    };

    this._startHeroInterval();
  }
}

export default HomePage;
