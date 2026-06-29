import { storage } from './storage.js';

export class Cart {
  constructor() {
    this.items = storage.getCart();
  }

  add(product, quantity = 1) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ ...product, quantity });
    }
    this.save();
    this.updateBadge();
    this.showToast(`Added "${product.title}" to cart`);
  }

  remove(productId) {
    this.items = this.items.filter(i => i.id !== productId);
    this.save();
    this.updateBadge();
  }

  updateQuantity(productId, qty) {
    const item = this.items.find(i => i.id === productId);
    if (item) {
      item.quantity = Math.max(1, qty);
      this.save();
      this.updateBadge();
    }
  }

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  getCount() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  clear() {
    this.items = [];
    this.save();
    this.updateBadge();
  }

  save() {
    storage.setCart(this.items);
  }

  updateBadge() {
    document.querySelectorAll('.cart-badge').forEach(b => {
      b.textContent = this.getCount();
      b.style.display = this.getCount() > 0 ? '' : 'none';
    });
  }

  showToast(msg, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3000);
  }
}
