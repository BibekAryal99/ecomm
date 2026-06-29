export class CheckoutForm {
  constructor() {
    this.currentStep = 1;
    this.totalSteps = 6;
    this.data = {
      email: '',
      phone: '',
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      country: 'US',
      delivery: 'standard',
    };
  }

  init() {
    this.renderProgress();
    this.showStep(1);
    this.bindValidation();
    this.bindNavigation();
  }

  renderProgress() {
    const container = document.getElementById('checkoutProgress');
    if (!container) return;
    const labels = ['Information', 'Shipping', 'Delivery', 'Payment', 'Review', 'Confirmation'];
    container.innerHTML = labels.map((l, i) => {
      const step = i + 1;
      const cls = step <= this.currentStep ? 'active' : '';
      return `<div class="progress-step ${cls}" data-step="${step}"><span class="step-num">${step}</span><span>${l}</span></div>`;
    }).join('');
  }

  showStep(step) {
    this.currentStep = step;
    document.querySelectorAll('.checkout-step').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(`step-${step}`);
    if (target) target.classList.remove('hidden');
    this.renderProgress();
    if (step === 5) this.renderReview();

    document.querySelector('.checkout-main')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  nextStep() {
    if (!this.validateStep(this.currentStep)) return;
    if (this.currentStep < this.totalSteps) {
      this.showStep(this.currentStep + 1);
    }
  }

  prevStep() {
    if (this.currentStep > 1) this.showStep(this.currentStep - 1);
  }

  validateStep(step) {
    const stepEl = document.getElementById(`step-${step}`);
    if (!stepEl) return true;
    let valid = true;

    stepEl.querySelectorAll('[data-validate]').forEach(el => {
      const err = el.parentElement.querySelector('.error-msg') || (() => {
        const e = document.createElement('span');
        e.className = 'error-msg';
        el.parentElement.appendChild(e);
        return e;
      })();

      if (!el.value.trim()) {
        err.textContent = 'This field is required';
        el.classList.add('error');
        valid = false;
      } else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) {
        err.textContent = 'Invalid email address';
        el.classList.add('error');
        valid = false;
      } else {
        err.textContent = '';
        el.classList.remove('error');
      }
    });

    return valid;
  }

  bindValidation() {
    document.querySelectorAll('[data-validate]').forEach(el => {
      el.addEventListener('blur', () => this.validateField(el));
      el.addEventListener('input', () => {
        el.classList.remove('error');
        const err = el.parentElement.querySelector('.error-msg');
        if (err) err.textContent = '';
      });
    });
  }

  validateField(el) {
    const err = el.parentElement.querySelector('.error-msg');
    if (!el.value.trim()) {
      if (err) err.textContent = 'This field is required';
      el.classList.add('error');
      return false;
    }
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) {
      if (err) err.textContent = 'Invalid email';
      el.classList.add('error');
      return false;
    }
    el.classList.remove('error');
    if (err) err.textContent = '';
    return true;
  }

  bindNavigation() {
    document.querySelectorAll('[data-next-step]').forEach(btn => {
      btn.addEventListener('click', () => this.nextStep());
    });
    document.querySelectorAll('[data-prev-step]').forEach(btn => {
      btn.addEventListener('click', () => this.prevStep());
    });

    document.querySelectorAll('input[name="delivery"]').forEach(el => {
      el.addEventListener('change', () => {
        this.data.delivery = el.value;
        document.querySelectorAll('.delivery-option').forEach(o => o.classList.remove('selected'));
        el.closest('.delivery-option')?.classList.add('selected');
      });
    });
  }

  renderReview() {
    const container = document.getElementById('orderReview');
    if (!container) return;
    container.innerHTML = `
      <div class="form-section"><h3>Contact</h3><p>${this.data.email}</p><p>${this.data.phone}</p></div>
      <div class="form-section"><h3>Ship to</h3><p>${this.data.firstName} ${this.data.lastName}</p><p>${this.data.address}, ${this.data.city}, ${this.data.state} ${this.data.zip}</p></div>
      <div class="form-section"><h3>Delivery</h3><p>${this.data.delivery === 'express' ? 'Express (2-3 days)' : 'Standard (5-7 days)'}</p></div>
      <div class="form-section"><h3>Payment</h3><p>Paid securely via Stripe</p></div>
    `;
  }

  collectFormData() {
    const step1 = document.getElementById('step-1');
    const step2 = document.getElementById('step-2');
    const inputs1 = step1?.querySelectorAll('[data-validate]');
    const inputs2 = step2?.querySelectorAll('[data-validate]');
    if (inputs1) {
      this.data.email = inputs1[0]?.value || '';
      this.data.phone = inputs1[1]?.value || '';
    }
    if (inputs2) {
      this.data.firstName = inputs2[0]?.value || '';
      this.data.lastName = inputs2[1]?.value || '';
      this.data.address = inputs2[2]?.value || '';
      this.data.city = inputs2[3]?.value || '';
      this.data.state = inputs2[4]?.value || '';
      this.data.zip = inputs2[5]?.value || '';
      this.data.country = inputs2[6]?.value || 'US';
    }
  }

  showError(msg) {
    const el = document.getElementById('stripeError');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
  }

  hideError() {
    const el = document.getElementById('stripeError');
    if (el) { el.style.display = 'none'; }
  }

  async redirectToStripe() {
    this.hideError();
    this.collectFormData();

    const email = document.querySelector('#step-1 [data-validate]')?.value?.trim();
    if (!email) { this.showError('Please fill in your email on step 1 first.'); return; }

    const cart = JSON.parse(localStorage.getItem('es_cart') || '[]');
    if (!cart.length) { this.showError('Your cart is empty. Add items before checking out.'); return; }

    const btn = document.getElementById('stripeCheckoutBtn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Connecting to Stripe...';
    }

    try {
      const res = await fetch('/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(i => ({
            title: i.title, price: i.price,
            quantity: i.quantity, image: i.image,
          })),
          customerEmail: this.data.email,
          shippingInfo: { delivery: this.data.delivery },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (!data.url) throw new Error('No checkout URL returned');

      localStorage.setItem('es_pending_order', JSON.stringify({
        items: cart,
        date: new Date().toISOString(),
        subtotal: cart.reduce((s, i) => s + i.price * i.quantity, 0),
        email: this.data.email,
      }));
      window.location.href = data.url;

    } catch (err) {
      console.error('Stripe redirect error:', err);
      this.showError(err.message);
      if (btn) { btn.disabled = false; btn.textContent = 'Pay with Stripe'; }
    }
  }

  handleSuccess() {
    this.currentStep = 6;
    this.showStep(6);

    const pending = JSON.parse(localStorage.getItem('es_pending_order') || 'null');
    if (pending) {
      localStorage.setItem('es_last_order', JSON.stringify(pending));
      localStorage.removeItem('es_pending_order');
    }
    localStorage.removeItem('es_cart');

    const badge = document.querySelector('.cart-badge');
    if (badge) {
      badge.textContent = '0';
      badge.style.display = 'none';
    }
  }

  placeOrder() {
    this.redirectToStripe();
  }
}
