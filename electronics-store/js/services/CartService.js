import { storageManager } from '../storage/index.js';
import { FREE_SHIPPING_THRESHOLD, TAX_RATE, CURRENCY_SYMBOL } from '../utils/constants.js';

const VALID_COUPONS = {
  SAVE10: { type: 'percentage', value: 10, description: '10% off' },
  SAVE20: { type: 'percentage', value: 20, description: '20% off' },
  FREESHIP: { type: 'freeshipping', value: 0, description: 'Free shipping' },
  FLAT50: { type: 'flat', value: 50, description: '$50 off' },
};

export class CartService {
  #stateManager;
  #storageManager;
  #coupon;

  constructor(stateManager, storage = storageManager) {
    this.#stateManager = stateManager;
    this.#storageManager = storage;
    this.#coupon = null;
    this.#loadFromStorage();
  }

  #loadFromStorage() {
    const saved = this.#storageManager.getCart();
    if (saved.length > 0) {
      this.#stateManager.setState({ cart: saved });
    }
  }

  #persist() {
    const items = this.#stateManager.getState('cart');
    this.#storageManager.setCart(items);
  }

  #calculateFreeShipping() {
    const subtotal = this.getSubtotal();
    return subtotal >= FREE_SHIPPING_THRESHOLD;
  }

  addItem(product, quantity = 1) {
    const cart = [...this.#stateManager.getState('cart')];
    const existing = cart.findIndex(item => item.productId === product.id);

    if (existing >= 0) {
      cart[existing] = {
        ...cart[existing],
        quantity: cart[existing].quantity + quantity,
      };
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity,
        addedAt: new Date().toISOString(),
      });
    }

    this.#stateManager.setState({ cart });
    this.#persist();
    return cart;
  }

  removeItem(productId) {
    const cart = this.#stateManager.getState('cart').filter(
      item => item.productId !== productId
    );
    this.#stateManager.setState({ cart });
    this.#persist();
    return cart;
  }

  updateQuantity(productId, quantity) {
    if (quantity < 1) return this.removeItem(productId);
    const cart = this.#stateManager.getState('cart').map(item =>
      item.productId === productId ? { ...item, quantity } : item
    );
    this.#stateManager.setState({ cart });
    this.#persist();
    return cart;
  }

  getItems() {
    return this.#stateManager.getState('cart');
  }

  getItemCount() {
    return this.#stateManager.getState('cart').reduce(
      (sum, item) => sum + item.quantity, 0
    );
  }

  getSubtotal() {
    return this.#stateManager.getState('cart').reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );
  }

  getTax() {
    return this.getSubtotal() * TAX_RATE;
  }

  getShipping() {
    if (this.#coupon?.type === 'freeshipping') return 0;
    return this.#calculateFreeShipping() ? 0 : 9.99;
  }

  getCouponDiscount() {
    if (!this.#coupon) return 0;
    const subtotal = this.getSubtotal();
    switch (this.#coupon.type) {
      case 'percentage':
        return subtotal * (this.#coupon.value / 100);
      case 'flat':
        return Math.min(this.#coupon.value, subtotal);
      case 'freeshipping':
        return this.getShipping();
      default:
        return 0;
    }
  }

  getTotal() {
    const subtotal = this.getSubtotal();
    const discount = this.getCouponDiscount();
    const tax = this.getTax();
    const shipping = this.getShipping();
    return Math.max(0, subtotal + tax + shipping - discount);
  }

  clearCart() {
    this.#stateManager.setState({ cart: [] });
    this.#coupon = null;
    this.#persist();
  }

  applyCoupon(code) {
    const normalized = (code || '').toUpperCase().trim();
    const coupon = VALID_COUPONS[normalized];
    if (!coupon) {
      return { success: false, message: 'Invalid coupon code' };
    }
    this.#coupon = { code: normalized, ...coupon };
    return { success: true, message: `Coupon applied: ${coupon.description}`, discount: this.getCouponDiscount() };
  }

  removeCoupon() {
    this.#coupon = null;
    return { success: true, message: 'Coupon removed' };
  }

  getAppliedCoupon() {
    return this.#coupon ? { code: this.#coupon.code, description: this.#coupon.description } : null;
  }

  saveForLater(productId) {
    const cart = this.#stateManager.getState('cart');
    const item = cart.find(i => i.productId === productId);
    if (!item) return;
    const saved = this.#storageManager.get('savedForLater', []);
    saved.push(item);
    this.#storageManager.set('savedForLater', saved);
    return this.removeItem(productId);
  }

  moveToWishlist(productId) {
    const cart = this.#stateManager.getState('cart');
    const item = cart.find(i => i.productId === productId);
    if (!item) return;
    const wishlist = this.#stateManager.getState('wishlist');
    if (!wishlist.some(w => w.id === item.productId)) {
      wishlist.push({
        id: item.productId,
        name: item.name,
        price: item.price,
        image: item.image,
      });
      this.#stateManager.setState({ wishlist });
    }
    return this.removeItem(productId);
  }
}
