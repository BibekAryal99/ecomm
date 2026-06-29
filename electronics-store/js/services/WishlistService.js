import { storageManager } from '../storage/index.js';

export class WishlistService {
  #stateManager;
  #storageManager;

  constructor(stateManager, storage = storageManager) {
    this.#stateManager = stateManager;
    this.#storageManager = storage;
    this.#loadFromStorage();
  }

  #loadFromStorage() {
    const saved = this.#storageManager.getWishlist();
    if (saved.length > 0) {
      this.#stateManager.setState({ wishlist: saved });
    }
  }

  #persist() {
    const items = this.#stateManager.getState('wishlist');
    this.#storageManager.setWishlist(items);
  }

  addItem(product) {
    const wishlist = [...this.#stateManager.getState('wishlist')];
    if (wishlist.some(item => item.id === product.id)) {
      return wishlist;
    }
    wishlist.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      rating: product.rating,
      addedAt: new Date().toISOString(),
    });
    this.#stateManager.setState({ wishlist });
    this.#persist();
    return wishlist;
  }

  removeItem(productId) {
    const wishlist = this.#stateManager.getState('wishlist').filter(
      item => item.id !== productId
    );
    this.#stateManager.setState({ wishlist });
    this.#persist();
    return wishlist;
  }

  isInWishlist(productId) {
    return this.#stateManager.getState('wishlist').some(
      item => item.id === productId
    );
  }

  getItems() {
    return this.#stateManager.getState('wishlist');
  }

  getCount() {
    return this.#stateManager.getState('wishlist').length;
  }

  moveToCart(productId) {
    const wishlist = this.#stateManager.getState('wishlist');
    const item = wishlist.find(i => i.id === productId);
    if (!item) return;
    const cart = [...this.#stateManager.getState('cart')];
    const existing = cart.findIndex(i => i.productId === item.id);
    if (existing >= 0) {
      cart[existing].quantity += 1;
    } else {
      cart.push({
        productId: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
        addedAt: new Date().toISOString(),
      });
    }
    this.#stateManager.setState({ cart });
    return this.removeItem(productId);
  }

  clearWishlist() {
    this.#stateManager.setState({ wishlist: [] });
    this.#persist();
  }

  shareWishlist() {
    const items = this.getItems();
    if (items.length === 0) return null;

    const text = items
      .map((item, index) => `${index + 1}. ${item.name} - $${item.price.toFixed(2)}`)
      .join('\n');

    const shareData = {
      title: 'My EliteElectronics Wishlist',
      text: `Check out my wishlist from EliteElectronics!\n\n${text}`,
    };

    if (navigator.share) {
      return shareData;
    }

    const url = `${window.location.origin}/wishlist?shared=${encodeURIComponent(JSON.stringify(items.map(i => i.id)))}`;
    return { ...shareData, url };
  }
}
