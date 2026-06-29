import { store } from '../state/Store.js';
import { formatPrice } from '../utils/index.js';
import { CHECKOUT_STEPS, SHIPPING_METHODS, PAYMENT_METHODS } from '../utils/constants.js';
import { storage } from '../storage/index.js';

export class CheckoutPage {
  _container;
  _element;
  _currentStep;
  _formData;
  _errors;

  constructor() {
    this._container = null;
    this._element = null;
    this._currentStep = 1;
    this._formData = {
      email: '', firstName: '', lastName: '', phone: '',
      address: '', city: '', state: '', zip: '', country: 'US',
      shippingMethod: 'standard',
      paymentMethod: 'credit-card',
      cardNumber: '', cardName: '', cardExpiry: '', cardCvv: '',
      billingSameAsShipping: true,
      notes: '',
    };
    this._errors = {};
  }

  render() {
    const cart = store.getState('cart');
    if (!cart.items || cart.items.length === 0) {
      return `
        <div class="checkout-page">
          <div class="container" style="text-align:center;padding:4rem 1rem">
            <h1>Your cart is empty</h1>
            <p style="margin:1rem 0">Add some products before checking out.</p>
            <a href="#products" class="btn btn-primary btn-lg">Continue Shopping</a>
          </div>
        </div>
      `;
    }

    return `
      <div class="checkout-page">
        <div class="container">
          <div class="checkout-page__header">
            <h1 class="checkout-page__title">Checkout</h1>
          </div>
          ${this._renderProgressBar()}
          <div class="checkout-page__layout">
            <div class="checkout-page__form">
              ${this._renderCurrentStep()}
            </div>
            <div class="checkout-page__summary">
              ${this._renderOrderSummary(cart)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderProgressBar() {
    return `
      <div class="checkout-progress" role="progressbar" aria-valuenow="${this._currentStep}" aria-valuemin="1" aria-valuemax="6">
        <ol class="checkout-progress__steps">
          ${CHECKOUT_STEPS.map((label, i) => {
            const step = i + 1;
            const isComplete = step < this._currentStep;
            const isCurrent = step === this._currentStep;
            return `
              <li class="checkout-progress__step ${isComplete ? 'checkout-progress__step--complete' : ''} ${isCurrent ? 'checkout-progress__step--active' : ''}">
                <button class="checkout-progress__marker" data-go-step="${step}" ${step >= this._currentStep ? 'disabled' : ''}>
                  ${isComplete ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>` : step}
                </button>
                <span class="checkout-progress__label">${label}</span>
              </li>
            `;
          }).join('')}
        </ol>
      </div>
    `;
  }

  _renderCurrentStep() {
    switch (this._currentStep) {
      case 1: return this._renderStep1Info();
      case 2: return this._renderStep2Shipping();
      case 3: return this._renderStep3Delivery();
      case 4: return this._renderStep4Payment();
      case 5: return this._renderStep5Review();
      case 6: return this._renderStep6Confirmation();
      default: return '';
    }
  }

  _renderStep1Info() {
    const d = this._formData;
    return `
      <div class="checkout-step">
        <h2 class="checkout-step__title">Personal Information</h2>
        <p class="checkout-step__desc">Enter your contact details</p>
        <div class="checkout-form">
          <div class="form-group">
            <label for="checkout-email" class="form-label">Email Address *</label>
            <input type="email" id="checkout-email" class="form-input ${this._errors.email ? 'form-input--error' : ''}" value="${d.email}" data-field="email" required autocomplete="email">
            ${this._errors.email ? `<span class="form-error">${this._errors.email}</span>` : ''}
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="checkout-first" class="form-label">First Name *</label>
              <input type="text" id="checkout-first" class="form-input ${this._errors.firstName ? 'form-input--error' : ''}" value="${d.firstName}" data-field="firstName" required autocomplete="given-name">
              ${this._errors.firstName ? `<span class="form-error">${this._errors.firstName}</span>` : ''}
            </div>
            <div class="form-group">
              <label for="checkout-last" class="form-label">Last Name *</label>
              <input type="text" id="checkout-last" class="form-input ${this._errors.lastName ? 'form-input--error' : ''}" value="${d.lastName}" data-field="lastName" required autocomplete="family-name">
              ${this._errors.lastName ? `<span class="form-error">${this._errors.lastName}</span>` : ''}
            </div>
          </div>
          <div class="form-group">
            <label for="checkout-phone" class="form-label">Phone Number</label>
            <input type="tel" id="checkout-phone" class="form-input" value="${d.phone}" data-field="phone" autocomplete="tel">
          </div>
          <div class="checkout-step__actions">
            <button class="btn btn-primary btn-lg" data-next-step>Continue to Shipping</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderStep2Shipping() {
    const d = this._formData;
    return `
      <div class="checkout-step">
        <h2 class="checkout-step__title">Shipping Address</h2>
        <p class="checkout-step__desc">Where should we deliver your order?</p>
        <div class="checkout-form">
          <div class="form-group">
            <label for="checkout-address" class="form-label">Street Address *</label>
            <input type="text" id="checkout-address" class="form-input ${this._errors.address ? 'form-input--error' : ''}" value="${d.address}" data-field="address" required autocomplete="street-address">
            ${this._errors.address ? `<span class="form-error">${this._errors.address}</span>` : ''}
          </div>
          <div class="form-row form-row--3">
            <div class="form-group">
              <label for="checkout-city" class="form-label">City *</label>
              <input type="text" id="checkout-city" class="form-input ${this._errors.city ? 'form-input--error' : ''}" value="${d.city}" data-field="city" required autocomplete="address-level2">
              ${this._errors.city ? `<span class="form-error">${this._errors.city}</span>` : ''}
            </div>
            <div class="form-group">
              <label for="checkout-state" class="form-label">State *</label>
              <input type="text" id="checkout-state" class="form-input ${this._errors.state ? 'form-input--error' : ''}" value="${d.state}" data-field="state" autocomplete="address-level1">
              ${this._errors.state ? `<span class="form-error">${this._errors.state}</span>` : ''}
            </div>
            <div class="form-group">
              <label for="checkout-zip" class="form-label">ZIP Code *</label>
              <input type="text" id="checkout-zip" class="form-input ${this._errors.zip ? 'form-input--error' : ''}" value="${d.zip}" data-field="zip" required autocomplete="postal-code">
              ${this._errors.zip ? `<span class="form-error">${this._errors.zip}</span>` : ''}
            </div>
          </div>
          <div class="form-group">
            <label for="checkout-country" class="form-label">Country</label>
            <select id="checkout-country" class="form-select" data-field="country">
              <option value="US" ${d.country === 'US' ? 'selected' : ''}>United States</option>
              <option value="CA" ${d.country === 'CA' ? 'selected' : ''}>Canada</option>
              <option value="UK" ${d.country === 'UK' ? 'selected' : ''}>United Kingdom</option>
            </select>
          </div>
          <div class="checkout-step__actions">
            <button class="btn btn-outline" data-prev-step>Back</button>
            <button class="btn btn-primary btn-lg" data-next-step>Continue to Delivery</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderStep3Delivery() {
    return `
      <div class="checkout-step">
        <h2 class="checkout-step__title">Delivery Method</h2>
        <p class="checkout-step__desc">Choose your preferred shipping option</p>
        <div class="checkout-form">
          <div class="shipping-methods">
            ${SHIPPING_METHODS.map(m => {
              const cart = store.getState('cart');
              const qualifies = !m.minOrder || cart.total >= m.minOrder;
              return `
                <label class="shipping-method ${!qualifies ? 'shipping-method--disabled' : ''}">
                  <input type="radio" name="shipping" value="${m.id}" ${this._formData.shippingMethod === m.id ? 'checked' : ''} ${!qualifies ? 'disabled' : ''} data-field="shippingMethod">
                  <div class="shipping-method__content">
                    <span class="shipping-method__name">${m.name}</span>
                    <span class="shipping-method__days">${m.days}</span>
                  </div>
                  <span class="shipping-method__price">${m.price === 0 ? 'Free' : formatPrice(m.price)}</span>
                </label>
              `;
            }).join('')}
          </div>
          <div class="form-group">
            <label for="checkout-notes" class="form-label">Order Notes (Optional)</label>
            <textarea id="checkout-notes" class="form-input form-textarea" rows="3" placeholder="Special instructions for delivery" data-field="notes">${this._formData.notes}</textarea>
          </div>
          <div class="checkout-step__actions">
            <button class="btn btn-outline" data-prev-step>Back</button>
            <button class="btn btn-primary btn-lg" data-next-step>Continue to Payment</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderStep4Payment() {
    const d = this._formData;
    return `
      <div class="checkout-step">
        <h2 class="checkout-step__title">Payment Method</h2>
        <p class="checkout-step__desc">Select your payment method</p>
        <div class="checkout-form">
          <div class="payment-methods">
            ${PAYMENT_METHODS.map(m => `
              <label class="payment-method">
                <input type="radio" name="payment" value="${m.id}" ${d.paymentMethod === m.id ? 'checked' : ''} data-field="paymentMethod">
                <div class="payment-method__content">
                  <span class="payment-method__icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                      <line x1="1" y1="10" x2="23" y2="10"></line>
                    </svg>
                  </span>
                  <span class="payment-method__name">${m.name}</span>
                </div>
              </label>
            `).join('')}
          </div>
          <div class="payment-details" id="payment-details" ${d.paymentMethod !== 'credit-card' ? 'hidden' : ''}>
            <div class="form-group">
              <label for="checkout-card-number" class="form-label">Card Number *</label>
              <input type="text" id="checkout-card-number" class="form-input" placeholder="1234 5678 9012 3456" value="${d.cardNumber}" data-field="cardNumber" inputmode="numeric" autocomplete="cc-number">
            </div>
            <div class="form-group">
              <label for="checkout-card-name" class="form-label">Cardholder Name *</label>
              <input type="text" id="checkout-card-name" class="form-input" placeholder="John Doe" value="${d.cardName}" data-field="cardName" autocomplete="cc-name">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="checkout-card-expiry" class="form-label">Expiry Date *</label>
                <input type="text" id="checkout-card-expiry" class="form-input" placeholder="MM/YY" value="${d.cardExpiry}" data-field="cardExpiry" autocomplete="cc-exp">
              </div>
              <div class="form-group">
                <label for="checkout-card-cvv" class="form-label">CVV *</label>
                <input type="text" id="checkout-card-cvv" class="form-input" placeholder="123" value="${d.cardCvv}" data-field="cardCvv" autocomplete="cc-csc">
              </div>
            </div>
          </div>
          <div class="checkout-step__actions">
            <button class="btn btn-outline" data-prev-step>Back</button>
            <button class="btn btn-primary btn-lg" data-next-step>Review Order</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderStep5Review() {
    const cart = store.getState('cart');
    const d = this._formData;
    const shipping = SHIPPING_METHODS.find(m => m.id === d.shippingMethod) || SHIPPING_METHODS[0];
    const shippingCost = cart.total >= (shipping.minOrder || Infinity) ? 0 : shipping.price;
    const total = cart.total + shippingCost;

    return `
      <div class="checkout-step">
        <h2 class="checkout-step__title">Review Your Order</h2>
        <p class="checkout-step__desc">Please verify your information before placing the order</p>
        <div class="checkout-review">
          <div class="checkout-review__section">
            <h3>Contact Information</h3>
            <p>${d.email}</p>
            <p>${d.firstName} ${d.lastName} ${d.phone ? `— ${d.phone}` : ''}</p>
          </div>
          <div class="checkout-review__section">
            <h3>Shipping Address</h3>
            <p>${d.address}${d.address ? ',' : ''} ${d.city}${d.city ? ',' : ''} ${d.state} ${d.zip}</p>
          </div>
          <div class="checkout-review__section">
            <h3>Delivery Method</h3>
            <p>${shipping.name} — ${shipping.days} ${shippingCost === 0 ? '(Free)' : formatPrice(shippingCost)}</p>
          </div>
          <div class="checkout-review__section">
            <h3>Payment Method</h3>
            <p>${PAYMENT_METHODS.find(m => m.id === d.paymentMethod)?.name || d.paymentMethod}</p>
            ${d.cardNumber ? `<p>Card ending in ${d.cardNumber.slice(-4)}</p>` : ''}
          </div>
          <div class="checkout-review__section">
            <h3>Items (${cart.count})</h3>
            ${cart.items.map(item => `
              <div class="checkout-review__item">
                <span>${item.name} × ${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="checkout-step__actions">
          <button class="btn btn-outline" data-prev-step>Back</button>
          <button class="btn btn-primary btn-lg btn-block" data-place-order>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Place Order — ${formatPrice(total)}
          </button>
        </div>
      </div>
    `;
  }

  _renderStep6Confirmation() {
    return `
      <div class="checkout-step checkout-step--confirmation" style="text-align:center;padding:3rem 0">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="1">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <h2 class="checkout-step__title">Order Confirmed!</h2>
        <p class="checkout-step__desc">Thank you for your purchase. Your order has been placed successfully.</p>
        <div class="checkout-confirmation__details">
          <p>Order #: <strong>EL-${String(Date.now()).slice(-8)}</strong></p>
          <p>A confirmation email has been sent to <strong>${this._formData.email}</strong></p>
        </div>
        <div class="checkout-confirmation__actions" style="margin-top:2rem">
          <a href="#account/orders" class="btn btn-primary btn-lg">View Order</a>
          <a href="#home" class="btn btn-outline btn-lg">Continue Shopping</a>
        </div>
      </div>
    `;
  }

  _renderOrderSummary(cart) {
    const shipping = SHIPPING_METHODS.find(m => m.id === this._formData.shippingMethod) || SHIPPING_METHODS[0];
    const shippingCost = cart.total >= (shipping.minOrder || Infinity) ? 0 : shipping.price;

    return `
      <div class="order-summary">
        <h3 class="order-summary__title">Order Summary</h3>
        <div class="order-summary__items">
          ${cart.items.slice(0, 3).map(item => `
            <div class="order-summary__item">
              <img src="${item.image}" alt="${item.name}" class="order-summary__item-image">
              <div class="order-summary__item-details">
                <span class="order-summary__item-name">${item.name}</span>
                <span class="order-summary__item-qty">Qty: ${item.quantity}</span>
              </div>
              <span class="order-summary__item-price">${formatPrice(item.price * item.quantity)}</span>
            </div>
          `).join('')}
          ${cart.items.length > 3 ? `<p class="order-summary__more">+${cart.items.length - 3} more items</p>` : ''}
        </div>
        <div class="order-summary__totals">
          <div class="order-summary__row">
            <span>Subtotal</span>
            <span>${formatPrice(cart.total)}</span>
          </div>
          <div class="order-summary__row">
            <span>Shipping</span>
            <span>${shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
          </div>
          <div class="order-summary__row order-summary__row--total">
            <span>Total</span>
            <span>${formatPrice(cart.total + shippingCost)}</span>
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

    this._formData = { ...this._formData, ...storage.getCheckoutForm() };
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
    this._element?.querySelector('[data-next-step]')?.addEventListener('click', () => this._handleNextStep());
    this._element?.querySelector('[data-prev-step]')?.addEventListener('click', () => this._handlePrevStep());
    this._element?.querySelector('[data-place-order]')?.addEventListener('click', () => this._handlePlaceOrder());

    this._element?.querySelectorAll('[data-go-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const step = parseInt(btn.dataset.goStep, 10);
        if (step < this._currentStep) {
          this._navigateToStep(step);
        }
      });
    });

    this._element?.querySelectorAll('[data-field]').forEach(el => {
      el.addEventListener('change', () => this._autoSaveFormData());
      el.addEventListener('input', () => this._autoSaveFormData());
    });

    this._element?.querySelectorAll('input[name="payment"]').forEach(el => {
      el.addEventListener('change', (e) => {
        const details = this._element?.querySelector('#payment-details');
        if (details) details.hidden = e.target.value !== 'credit-card';
      });
    });
  }

  _collectFormData() {
    const fields = [
      'email', 'firstName', 'lastName', 'phone',
      'address', 'city', 'state', 'zip', 'country',
      'shippingMethod', 'paymentMethod', 'cardNumber', 'cardName', 'cardExpiry', 'cardCvv',
      'notes',
    ];

    fields.forEach(field => {
      const el = this._element?.querySelector(`[data-field="${field}"]`);
      if (el) {
        this._formData[field] = el.value || '';
      }
    });
  }

  _handleNextStep() {
    this._collectFormData();
    if (this._validateStep(this._currentStep)) {
      this._navigateToStep(this._currentStep + 1);
    }
  }

  _handlePrevStep() {
    this._collectFormData();
    this._navigateToStep(this._currentStep - 1);
  }

  _navigateToStep(step) {
    if (step < 1 || step > 6) return;
    this._currentStep = step;
    this._errors = {};
    this._autoSaveFormData();
    if (this._container) {
      this._container.innerHTML = this.render();
      this._element = this._container.firstElementChild;
      this._attachEvents();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  _validateStep(step) {
    this._errors = {};

    switch (step) {
      case 1: {
        if (!this._formData.email) this._errors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(this._formData.email)) this._errors.email = 'Invalid email format';
        if (!this._formData.firstName) this._errors.firstName = 'First name is required';
        if (!this._formData.lastName) this._errors.lastName = 'Last name is required';
        break;
      }
      case 2: {
        if (!this._formData.address) this._errors.address = 'Address is required';
        if (!this._formData.city) this._errors.city = 'City is required';
        if (!this._formData.zip) this._errors.zip = 'ZIP code is required';
        break;
      }
      case 3: {
        break;
      }
      case 4: {
        break;
      }
    }

    if (Object.keys(this._errors).length > 0) {
      this._showStepErrors(this._errors);
      return false;
    }

    return true;
  }

  _showStepErrors(errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const el = this._element?.querySelector(`[data-field="${field}"]`);
      if (el) {
        el.classList.add('form-input--error');
        const errorEl = el.parentElement.querySelector('.form-error');
        if (errorEl) errorEl.textContent = message;
      }
    });

    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Please fix the errors and try again', type: 'error' } }));
  }

  _handlePlaceOrder() {
    const cart = store.getState('cart');
    if (!cart.items || cart.items.length === 0) return;

    const orderBtn = this._element?.querySelector('[data-place-order]');
    if (orderBtn) {
      orderBtn.disabled = true;
      orderBtn.innerHTML = '<div class="loading-spinner loading-spinner--sm"></div> Processing...';
    }

    setTimeout(() => {
      const shipping = SHIPPING_METHODS.find(m => m.id === this._formData.shippingMethod) || SHIPPING_METHODS[0];
      const shippingCost = cart.total >= (shipping.minOrder || Infinity) ? 0 : shipping.price;
      const total = cart.total + shippingCost;

      const order = {
        id: `EL-${String(Date.now()).slice(-8)}`,
        items: [...cart.items],
        total,
        subtotal: cart.total,
        shipping: shippingCost,
        shippingMethod: this._formData.shippingMethod,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        customer: { email: this._formData.email, name: `${this._formData.firstName} ${this._formData.lastName}` },
        address: `${this._formData.address}, ${this._formData.city}, ${this._formData.state} ${this._formData.zip}`,
      };

      store.setState('lastOrder', order);
      store.dispatch({ type: 'CART_CLEAR' });
      storage.clearCheckoutForm();

      this._currentStep = 6;
      this._container.innerHTML = this.render();
      this._element = this._container.firstElementChild;
      this._attachEvents();
      window.scrollTo({ top: 0, behavior: 'smooth' });

      window.dispatchEvent(new CustomEvent('toast:show', { detail: { message: 'Order placed successfully!', type: 'success', duration: 5000 } }));
    }, 1500);
  }

  _autoSaveFormData() {
    this._collectFormData();
    storage.setCheckoutForm(this._formData);
  }
}

export default CheckoutPage;
