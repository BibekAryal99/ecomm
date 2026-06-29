const API_BASE = 'https://fakestoreapi.com';
const CACHE_KEY = 'es_products_cache';
const CACHE_DURATION = 10 * 60 * 1000;

async function fetchWithRetry(url, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data;
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, delay * (i + 1)));
    }
  }
}

function getCachedProducts() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return data;
  } catch { return null; }
}

function setCachedProducts(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch { /* ignore quota */ }
}

export async function fetchAllProducts() {
  const cached = getCachedProducts();
  if (cached) return cached;

  const data = await fetchWithRetry(`${API_BASE}/products`);
  setCachedProducts(data);
  return data;
}

export async function fetchSingleProduct(id) {
  const cached = getCachedProducts();
  if (cached) {
    const found = cached.find(p => p.id === Number(id));
    if (found) return found;
  }
  return fetchWithRetry(`${API_BASE}/products/${id}`);
}

export function getElectronics(products) {
  return products.filter(p => p.category === 'electronics');
}

export function getCategories(products) {
  return [...new Set(products.map(p => p.category))];
}

export function getProductById(products, id) {
  return products.find(p => p.id === Number(id));
}

export function getRelatedProducts(products, category, excludeId, limit = 4) {
  return products.filter(p => p.category === category && p.id !== excludeId).slice(0, limit);
}
