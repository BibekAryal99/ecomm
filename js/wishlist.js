import { storage } from './storage.js';

export class Wishlist {
  constructor() {
    this.items = storage.getWishlist();
  }

  toggle(product) {
    const exists = this.items.find(i => i.id === product.id);
    if (exists) {
      this.items = this.items.filter(i => i.id !== product.id);
      this.save();
      this.showToast(`Removed "${product.title}" from wishlist`, 'info');
      return false;
    }
    this.items.push({ id: product.id, title: product.title, price: product.price, image: product.image });
    this.save();
    this.showToast(`Added "${product.title}" to wishlist`, 'success');
    return true;
  }

  has(productId) {
    return this.items.some(i => i.id === productId);
  }

  remove(productId) {
    this.items = this.items.filter(i => i.id !== productId);
    this.save();
  }

  getCount() {
    return this.items.length;
  }

  save() {
    storage.setWishlist(this.items);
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
