/**
 * Realtime Search Bar Popover Engine
 */

const RealtimeSearch = {
  init() {
    const input = document.getElementById('globalSearchInput');
    const popover = document.getElementById('searchResultsPopover');

    if (!input || !popover) return;

    input.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      if (query.length < 2) {
        popover.classList.remove('active');
        return;
      }

      const results = AppStore.products.filter(p => 
        (p.name && p.name.toLowerCase().includes(query)) || 
        (p.brand && p.brand.toLowerCase().includes(query)) ||
        (p.chip && p.chip.toLowerCase().includes(query))
      ).slice(0, 5);

      if (results.length === 0) {
        popover.innerHTML = `<div style="padding: 1rem; text-align: center; color: var(--text-muted);">Không tìm thấy kết quả cho "${query}"</div>`;
      } else {
        popover.innerHTML = results.map(p => `
          <a href="/product-detail.html?id=${p.id}" class="search-result-item">
            <img src="${p.image}" alt="${p.name}" />
            <div class="search-result-info">
              <h4>${p.name}</h4>
              <p>${AppStore.formatCurrency(p.price)}</p>
            </div>
          </a>
        `).join('');
      }

      popover.classList.add('active');
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !popover.contains(e.target)) {
        popover.classList.remove('active');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  RealtimeSearch.init();
});
