import { createRouter, getRouter } from './router/Router.js';
import { store } from './state/Store.js';
import { storage } from './storage/index.js';
import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';
import { Toast } from './components/Toast.js';
import { CartDrawer } from './components/CartDrawer.js';
import { Modal } from './components/Modal.js';
import { SearchOverlay } from './components/SearchOverlay.js';
import { QuickView } from './components/QuickView.js';
import { ThemeToggle } from './components/ThemeToggle.js';
import { HomePage } from './pages/HomePage.js';
import { ProductsPage } from './pages/ProductsPage.js';
import { ProductDetailPage } from './pages/ProductDetailPage.js';
import { CartPage } from './pages/CartPage.js';
import { CheckoutPage } from './pages/CheckoutPage.js';
import { WishlistPage } from './pages/WishlistPage.js';
import { AccountPage } from './pages/AccountPage.js';
import { ComparePage } from './pages/ComparePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

const header = new Header();
const footer = new Footer();
const toast = new Toast();
const cartDrawer = new CartDrawer();
const modal = new Modal();
const searchOverlay = new SearchOverlay();
const quickView = new QuickView();
const themeToggle = new ThemeToggle();

let currentPage = null;

function getPageInstance(pageName) {
  switch (pageName) {
    case 'home': return new HomePage();
    case 'products': return new ProductsPage();
    case 'product': return new ProductDetailPage();
    case 'cart': return new CartPage();
    case 'checkout': return new CheckoutPage();
    case 'wishlist': return new WishlistPage();
    case 'account': return new AccountPage();
    case 'compare': return new ComparePage();
    default: return null;
  }
}

function initRouter() {
  const router = createRouter([
    { path: 'home', handler: handleHome },
    { path: 'products', handler: handleProducts },
    { path: 'product/:id', handler: handleProductDetail },
    { path: 'cart', handler: handleCart },
    { path: 'checkout', handler: handleCheckout },
    { path: 'wishlist', handler: handleWishlist },
    { path: 'account/:section', handler: handleAccount },
    { path: 'compare', handler: handleCompare },
    { path: 'search/:query', handler: handleSearch },
    { path: 'orders', handler: handleOrders },
    { path: 'order/:id', handler: handleOrderDetail },
    { path: '404', handler: handleNotFound },
  ], '#main-content');

  router.setAfterTransition(({ to }) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackPageView(to);
  });

  router.start();
}

function destroyCurrentPage() {
  if (currentPage && typeof currentPage.destroy === 'function') {
    currentPage.destroy();
  }
  currentPage = null;
}

async function renderPage(pageInstance) {
  destroyCurrentPage();
  currentPage = pageInstance;
  const outlet = document.querySelector('#main-content');
  if (!outlet) return;

  if (typeof pageInstance.load === 'function') {
    outlet.innerHTML = '<div class="page-loading"><div class="loading-spinner"></div></div>';
  }

  if (typeof pageInstance.mount === 'function') {
    pageInstance.mount(outlet);
  } else if (typeof pageInstance.render === 'function') {
    outlet.innerHTML = pageInstance.render();
  }
}

async function handleHome() {
  const page = new HomePage();
  try {
    await page.load();
  } catch (e) {
    console.error('Home load error:', e);
  }
  renderPage(page);
}

async function handleProducts(params, data) {
  const page = new ProductsPage();
  try {
    await page.load(data || {});
  } catch (e) {
    console.error('Products load error:', e);
  }
  renderPage(page);
}

async function handleProductDetail(params) {
  const page = new ProductDetailPage();
  const id = parseInt(params.id, 10);
  if (isNaN(id)) {
    handleNotFound({ path: `product/${params.id}` });
    return;
  }
  try {
    await page.load(id);
  } catch (e) {
    const outlet = document.querySelector('#main-content');
    if (outlet) {
      outlet.innerHTML = `<div class="error-page">
        <div class="error-content">
          <h1>Product Not Found</h1>
          <p>${e.message || 'Could not load product'}</p>
          <a href="#products" class="btn btn-primary">Browse Products</a>
        </div>
      </div>`;
    }
    return;
  }
  renderPage(page);
}

function handleCart() {
  const page = new CartPage();
  renderPage(page);
}

function handleCheckout() {
  const cart = store.getState('cart');
  if (!cart.items || cart.items.length === 0) {
    window.location.hash = '#cart';
    return;
  }
  const page = new CheckoutPage();
  renderPage(page);
}

function handleWishlist() {
  const page = new WishlistPage();
  renderPage(page);
}

function handleAccount(params) {
  const section = params?.section || 'login';
  const page = new AccountPage();
  page._section = section;
  renderPage(page);
}

function handleCompare() {
  const page = new ComparePage();
  renderPage(page);
}

function handleSearch(params) {
  const query = params.query || '';
  if (query) storage.addRecentSearch(decodeURIComponent(query));

  const router = getRouter();
  router.navigate('products', { search: decodeURIComponent(query) });
}

function handleOrders() {
  const user = store.getState('user');
  if (!user) {
    window.location.hash = '#account/login';
    return;
  }
  const page = new AccountPage();
  page._section = 'orders';
  renderPage(page);
}

function handleOrderDetail(params) {
  const user = store.getState('user');
  if (!user) {
    window.location.hash = '#account/login';
    return;
  }
  const page = new AccountPage();
  page._section = 'order-detail';
  page._orderId = params.id;
  renderPage(page);
}

function handleNotFound(params) {
  const page = new NotFoundPage();
  if (typeof page.mount === 'function') {
    const outlet = document.querySelector('#main-content');
    if (outlet) page.mount(outlet);
  } else {
    renderPage(page);
  }
}

function trackPageView(path) {
  if (typeof window.gtag === 'function') {
    window.gtag('config', 'G-XXXXXXXXXX', { page_path: path });
  }
}

function initTheme() {
  const savedTheme = storage.getTheme();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme === 'system' ? (prefersDark ? 'dark' : 'light') : (savedTheme || 'light');

  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');

  store.setState('theme', theme);
}

function mountSharedComponents() {
  header.mount('#site-header');
  footer.mount('#site-footer');
  cartDrawer.mount('#cart-drawer');
  searchOverlay.mount('#search-overlay');
  themeToggle.mount(document.querySelector('.header__actions'));

  if (document.querySelector('#announcement-bar')) {
    const ab = document.querySelector('#announcement-bar');
    const state = store.getState();
    if (state.announcement) {
      ab.innerHTML = `<div class="announcement-bar"><div class="container"><p>${state.announcement}</p></div></div>`;
    }
  }
}

function initGlobalEventListeners() {
  document.addEventListener('cart:toggle', () => {
    cartDrawer.toggle();
  });

  document.addEventListener('cart:updated', () => {
    const cart = store.getState('cart');
    cartDrawer.update();
  });

  document.addEventListener('toast:show', (e) => {
    const { message, type = 'info', duration } = e.detail || {};
    if (message) toast.show(message, type, duration);
  });

  document.addEventListener('quickview:open', (e) => {
    const { product } = e.detail || {};
    if (product) quickView.open(product);
  });

  document.addEventListener('search:query', (e) => {
    const { query } = e.detail || {};
    if (query) {
      storage.addRecentSearch(query);
    }
  });

  document.addEventListener('modal:open', (e) => {
    const { body, header: head, footer: foot, size } = e.detail || {};
    modal.open({ header: head || '', body: body || '', footer: foot || null });
  });

  document.addEventListener('newsletter:subscribe', (e) => {
    const { email } = e.detail || {};
    if (email) {
      toast.show('Thanks for subscribing!', 'success');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
      e.preventDefault();
      searchOverlay.open();
    }

    if (e.key === 'Escape') {
      if (searchOverlay._isOpen) searchOverlay.close();
    }
  });
}

function initPerformanceTracking() {
  if ('performance' in window && 'measure' in window.performance) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = window.performance.timing;
        if (perfData) {
          const loadTime = perfData.loadEventEnd - perfData.navigationStart;
          const domReady = perfData.domContentLoadedEventEnd - perfData.navigationStart;
          if (loadTime > 0) {
            console.debug(`Page load: ${loadTime}ms, DOM ready: ${domReady}ms`);
          }
        }
      }, 0);
    });
  }
}

function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}

function restoreCartFromStorage() {
  const savedCart = storage.getCart();
  if (savedCart && savedCart.items && savedCart.items.length > 0) {
    store.setState('cart', savedCart);
  }
}

function saveCartToStorage() {
  store.subscribe('*', (action, state) => {
    if (action && action.type && action.type.startsWith('CART_')) {
      storage.setCart(state.cart);
    }
  });
}

function initApp() {
  initTheme();
  restoreCartFromStorage();
  saveCartToStorage();
  mountSharedComponents();
  initGlobalEventListeners();
  initRouter();
  initPerformanceTracking();
  initServiceWorker();

  window.__app = {
    store,
    storage,
    toast,
    modal,
    cartDrawer,
    searchOverlay,
    quickView,
    themeToggle,
    header,
    footer,
    getRouter,
    getState: () => store.getState(),
    refresh: () => { window.location.reload(); },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
