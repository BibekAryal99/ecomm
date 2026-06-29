export class Footer {
  _element;
  _container;

  constructor() {
    this._element = null;
    this._container = null;
  }

  render() {
    return `
      <div class="footer">
        <div class="footer__newsletter">
          <div class="container">
            ${this._renderNewsletterSignup()}
          </div>
        </div>
        <div class="footer__main">
          <div class="container">
            <div class="footer__grid">
              ${this._renderCompanyInfo()}
              ${this._renderQuickLinks()}
              ${this._renderCustomerService()}
              ${this._renderSocialLinks()}
            </div>
          </div>
        </div>
        ${this._renderBottomBar()}
      </div>
    `;
  }

  _renderNewsletterSignup() {
    return `
      <div class="newsletter">
        <div class="newsletter__content">
          <h2 class="newsletter__title">Stay in the Loop</h2>
          <p class="newsletter__text">Subscribe for exclusive deals, new arrivals, and tech insights.</p>
        </div>
        <form class="newsletter__form" data-newsletter-form novalidate>
          <div class="newsletter__input-group">
            <label for="newsletter-email" class="sr-only">Email address</label>
            <input type="email" id="newsletter-email" class="newsletter__input" placeholder="Enter your email" required autocomplete="email">
            <button type="submit" class="newsletter__btn btn btn-primary">Subscribe</button>
          </div>
          <p class="newsletter__disclaimer">By subscribing, you agree to our Privacy Policy.</p>
        </form>
      </div>
    `;
  }

  _renderCompanyInfo() {
    return `
      <div class="footer__col footer__col--brand">
        <a href="#home" class="footer__logo" aria-label="EliteElectronics Home">
          <img src="../images/logo.svg" alt="EliteElectronics" class="footer__logo-img" width="140" height="35">
        </a>
        <p class="footer__description">Your trusted destination for premium electronics. We curate the latest technology to bring you the best in innovation, quality, and value.</p>
        <div class="footer__contact">
          <p><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> 123 Tech Street, Silicon Valley, CA</p>
          <p><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg> +1 (555) 123-4567</p>
          <p><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg> support@eliteelectronics.com</p>
        </div>
      </div>
    `;
  }

  _renderQuickLinks() {
    return `
      <div class="footer__col">
        <h3 class="footer__heading">Quick Links</h3>
        <ul class="footer__links">
          <li><a href="#home" class="footer__link">Home</a></li>
          <li><a href="#products" class="footer__link">All Products</a></li>
          <li><a href="#products?filter=sale" class="footer__link">Special Offers</a></li>
          <li><a href="#new-arrivals" class="footer__link">New Arrivals</a></li>
          <li><a href="#best-sellers" class="footer__link">Best Sellers</a></li>
          <li><a href="#compare" class="footer__link">Compare Products</a></li>
        </ul>
      </div>
    `;
  }

  _renderCustomerService() {
    return `
      <div class="footer__col">
        <h3 class="footer__heading">Customer Service</h3>
        <ul class="footer__links">
          <li><a href="#help" class="footer__link">Help Center</a></li>
          <li><a href="#shipping" class="footer__link">Shipping Information</a></li>
          <li><a href="#returns" class="footer__link">Returns & Exchanges</a></li>
          <li><a href="#warranty" class="footer__link">Warranty</a></li>
          <li><a href="#faq" class="footer__link">FAQ</a></li>
          <li><a href="#contact" class="footer__link">Contact Us</a></li>
        </ul>
      </div>
    `;
  }

  _renderSocialLinks() {
    return `
      <div class="footer__col">
        <h3 class="footer__heading">Connect With Us</h3>
        <div class="footer__social">
          <a href="#" class="footer__social-link" aria-label="Facebook">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3V2z"></path></svg>
          </a>
          <a href="#" class="footer__social-link" aria-label="Twitter">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
          </a>
          <a href="#" class="footer__social-link" aria-label="Instagram">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
          </a>
          <a href="#" class="footer__social-link" aria-label="YouTube">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"></path><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon></svg>
          </a>
          <a href="#" class="footer__social-link" aria-label="LinkedIn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
          </a>
        </div>
        <div class="footer__payments">
          <h4 class="footer__payments-title">We Accept</h4>
          <div class="footer__payment-icons">
            <svg width="38" height="24" viewBox="0 0 38 24" aria-label="Visa"><rect width="38" height="24" rx="4" fill="#1A1F71"/><path d="M15.5 8.5L12 15.5H9l-1.5-5.6c-.1-.3-.2-.5-.4-.6-.5-.3-1-.5-1.6-.6v-.2h4.5c.4 0 .7.3.8.6l.8 3.8 1.8-4.4h3.6zM21 15.5h-3l2-7h3l-2 7zm2.5-9.7c.4 0 .7.3.7.7s-.3.8-.7.8-.7-.4-.7-.8.3-.7.7-.7zM24 15.5h-2.8l2-7H24l-2 7z" fill="white"/></svg>
            <svg width="38" height="24" viewBox="0 0 38 24" aria-label="Mastercard"><rect width="38" height="24" rx="4" fill="#f5f5f5"/><circle cx="15" cy="12" r="7" fill="#EB001B"/><circle cx="23" cy="12" r="7" fill="#F79E1B" opacity=".8"/></svg>
            <svg width="38" height="24" viewBox="0 0 38 24" aria-label="Amex"><rect width="38" height="24" rx="4" fill="#2E6DB4"/><path d="M10 12l-5-1.5L10 9v3zm12-1.5l5-1.5-5-1.5v3z" fill="white"/></svg>
            <svg width="38" height="24" viewBox="0 0 38 24" aria-label="PayPal"><rect width="38" height="24" rx="4" fill="#003087"/><path d="M13.5 8.5l-2 7h2l.5-2.5h1.5c1.5 0 2.8-1 3.2-2.5H17l.5-2H13.5z" fill="white"/></svg>
          </div>
        </div>
      </div>
    `;
  }

  _renderBottomBar() {
    return `
      <div class="footer__bottom">
        <div class="container">
          <div class="footer__bottom-inner">
            <p class="footer__copyright">&copy; ${new Date().getFullYear()} EliteElectronics. All rights reserved.</p>
            <div class="footer__legal">
              <a href="#privacy" class="footer__legal-link">Privacy Policy</a>
              <a href="#terms" class="footer__legal-link">Terms of Service</a>
              <a href="#cookies" class="footer__legal-link">Cookie Policy</a>
              <a href="#accessibility" class="footer__legal-link">Accessibility</a>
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

    this._container = container;
    container.innerHTML = this.render();
    this._element = container.querySelector('.footer');
    this._attachEvents();
  }

  _attachEvents() {
    const form = this._element?.querySelector('[data-newsletter-form]');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('.newsletter__input');
        const email = input?.value.trim();
        if (email) {
          window.dispatchEvent(new CustomEvent('newsletter:subscribe', { detail: { email } }));
          input.value = '';
          const btn = form.querySelector('.newsletter__btn');
          if (btn) {
            const originalText = btn.textContent;
            btn.textContent = 'Subscribed!';
            btn.disabled = true;
            setTimeout(() => {
              btn.textContent = originalText;
              btn.disabled = false;
            }, 2000);
          }
        }
      });
    }
  }

  destroy() {
    if (this._container) this._container.innerHTML = '';
    this._element = null;
    this._container = null;
  }
}

export default Footer;
