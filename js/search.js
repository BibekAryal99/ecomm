import { storage } from './storage.js';

let products = [];
let searchTimeout = null;

export function initSearch(allProducts) {
  products = allProducts;
  const overlay = document.getElementById('searchOverlay');
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  const history = document.getElementById('searchHistory');
  const triggers = document.querySelectorAll('[data-search-toggle]');

  if (!overlay) return;

  triggers.forEach(el => {
    el.addEventListener('click', () => {
      overlay.classList.add('open');
      setTimeout(() => input?.focus(), 200);
      renderHistory();
    });
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay?.classList.remove('open');
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      overlay?.classList.toggle('open');
      if (overlay?.classList.contains('open')) setTimeout(() => input?.focus(), 200);
    }
  });

  if (input) {
    input.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const q = input.value.trim();
        if (q.length < 2) {
          results.innerHTML = '';
          renderHistory();
          return;
        }
        performSearch(q, results);
      }, 300);
    });
  }
}

function performSearch(query, container) {
  const q = query.toLowerCase();
  const matches = products.filter(p =>
    p.title.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  ).slice(0, 8);

  if (!matches.length) {
    container.innerHTML = `<div class="empty-state" style="padding:32px"><p>No results for "${query}"</p></div>`;
    return;
  }

  container.innerHTML = matches.map(p => `
    <a href="product.html?id=${p.id}" class="search-result-item" onclick="document.getElementById('searchOverlay')?.classList.remove('open')">
      <img class="search-result-img" src="${p.image}" alt="${p.title}" loading="lazy">
      <div class="search-result-info">
        <div class="search-result-title">${p.title}</div>
        <div class="search-result-price">$${p.price.toFixed(2)}</div>
      </div>
    </a>
  `).join('');

  saveSearch(query);
}

function renderHistory() {
  const container = document.getElementById('searchHistory');
  const results = document.getElementById('searchResults');
  if (!container) return;
  if (results) results.innerHTML = '';

  const history = storage.getSearchHistory();
  if (!history.length) {
    container.innerHTML = '<div class="search-history-item" style="color:var(--text-tertiary);cursor:default">No recent searches</div>';
    return;
  }

  container.innerHTML = history.map(h => `
    <span class="search-history-item" data-search-term="${h}">${h}</span>
  `).join('');

  container.querySelectorAll('[data-search-term]').forEach(el => {
    el.addEventListener('click', () => {
      const input = document.getElementById('searchInput');
      if (input) {
        input.value = el.dataset.searchTerm;
        input.dispatchEvent(new Event('input'));
      }
    });
  });
}

function saveSearch(query) {
  const history = storage.getSearchHistory();
  const filtered = history.filter(h => h !== query);
  filtered.unshift(query);
  storage.setSearchHistory(filtered.slice(0, 5));
}
