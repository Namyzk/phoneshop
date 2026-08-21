/**
 * PhoneShop Product Catalog Rendering, Filtering & Sorting Engine
 */

const ProductsEngine = {
  currentFilters: {
    brands: [],
    priceMin: 0,
    priceMax: 50000000,
    ram: [],
    rom: [],
    camera: [],
    battery: [],
    search: '',
    sort: 'default'
  },
  currentPage: 1,
  pageSize: 12,
  viewMode: 'grid', // 'grid' or 'list'

  init() {
    // Read URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const brandParam = urlParams.get('brand');
    const sortParam = urlParams.get('sort');
    const searchParam = urlParams.get('search');

    if (brandParam) {
      this.currentFilters.brands = [brandParam];
      const cb = document.querySelector(`[data-filter="brand"][value="${brandParam}"]`);
      if (cb) cb.checked = true;
    }
    if (sortParam) {
      this.currentFilters.sort = sortParam;
      const sortSelect = document.getElementById('sortProductsSelect');
      if (sortSelect) sortSelect.value = sortParam;
    }
    if (searchParam) {
      this.currentFilters.search = searchParam;
    }

    this.bindFilterListeners();
    this.bindSortAndLayoutListeners();
    this.bindQuickPillListeners();
    this.syncPillsUI();
    this.renderProducts();
  },

  syncPillsUI() {
    const pills = document.querySelectorAll('.brand-pill');
    if (!pills.length) return;

    pills.forEach(p => p.classList.remove('active'));
    if (this.currentFilters.brands.length === 1) {
      const activePill = document.querySelector(`.brand-pill[data-brand="${this.currentFilters.brands[0]}"]`);
      if (activePill) {
        activePill.classList.add('active');
        return;
      }
    }
    const allPill = document.querySelector('.brand-pill[data-brand="all"]');
    if (allPill) allPill.classList.add('active');
  },

  bindQuickPillListeners() {
    document.querySelectorAll('.brand-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const brand = pill.getAttribute('data-brand');
        if (brand === 'all') {
          this.currentFilters.brands = [];
          document.querySelectorAll('[data-filter="brand"]').forEach(cb => cb.checked = false);
        } else {
          this.currentFilters.brands = [brand];
          document.querySelectorAll('[data-filter="brand"]').forEach(cb => {
            cb.checked = (cb.value === brand);
          });
        }
        this.syncPillsUI();
        this.renderProducts();
      });
    });
  },

  renderProductCardHTML(p) {
    const isWishlist = AppStore.wishlist.includes(p.id);
    const isCompare = AppStore.compare.includes(p.id);

    // Format sold count like 11,3k or 287
    let soldText = '165';
    if (p.sold) {
      soldText = p.sold >= 1000 ? (p.sold / 1000).toFixed(1).replace('.', ',') + 'k' : p.sold;
    }

    // Format spec chip text
    let spec1 = p.ram ? p.ram : 'Full HD+';
    let spec2 = p.rom ? p.rom : '6.7"';

    return `
      <article class="product-card animate-fade-in-up" data-id="${p.id}">
        <div class="card-top-tag">Trả chậm 0% trả trước 0đ</div>

        <div class="card-quick-actions">
          <button class="icon-btn-circle ${isWishlist ? 'active' : ''}" data-action="toggle-wishlist" data-id="${p.id}" title="Yêu thích">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.72-8.72 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <button class="icon-btn-circle ${isCompare ? 'active' : ''}" data-action="toggle-compare" data-id="${p.id}" title="So sánh">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="16 3 21 3 21 8"></polyline>
              <line x1="4" y1="20" x2="21" y2="3"></line>
              <polyline points="8 21 3 21 3 16"></polyline>
              <line x1="20" y1="4" x2="3" y2="21"></line>
            </svg>
          </button>
        </div>

        <a href="/product-detail.html?id=${p.id}" class="card-image-wrapper">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </a>

        <a href="/product-detail.html?id=${p.id}" style="text-decoration: none; color: inherit;">
          <h3 class="product-title">${p.name}</h3>
        </a>

        <div class="product-specs-chips">
          <span class="spec-chip">${spec1}</span>
          <span class="spec-chip">${spec2}</span>
        </div>

        <div class="product-price-row">
          <span class="price-current">${AppStore.formatCurrency(p.price)}</span>
          <div class="price-old-row">
            ${p.oldPrice ? `<span class="price-old">${AppStore.formatCurrency(p.oldPrice)}</span>` : ''}
            ${p.discount ? `<span class="discount-rate">-${p.discount}%</span>` : ''}
          </div>
        </div>

        <div class="product-gift-tag">Quà 50.000đ</div>

        <div class="product-card-footer">
          <div class="product-rating-sold">
            <span class="rating-star">★ ${p.rating || '4.9'}</span>
            <span class="dot-divider">•</span>
            <span class="sold-count">Đã bán ${soldText}</span>
          </div>
          <button class="btn-add-cart-mini" data-action="add-cart" data-id="${p.id}" title="Thêm vào giỏ">+ Giỏ</button>
        </div>
      </article>
    `;
  },

  filterProducts() {
    let list = [...AppStore.products];

    // Filter by Search
    if (this.currentFilters.search) {
      const q = this.currentFilters.search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }

    // Filter by Brand
    if (this.currentFilters.brands.length > 0) {
      list = list.filter(p => this.currentFilters.brands.includes(p.brand));
    }

    // Filter by Price
    list = list.filter(p => p.price >= this.currentFilters.priceMin && p.price <= this.currentFilters.priceMax);

    // Filter by RAM
    if (this.currentFilters.ram.length > 0) {
      list = list.filter(p => this.currentFilters.ram.some(r => p.ram && p.ram.includes(r)));
    }

    // Filter by ROM
    if (this.currentFilters.rom.length > 0) {
      list = list.filter(p => this.currentFilters.rom.some(r => p.rom && p.rom.includes(r)));
    }

    // Sort
    switch (this.currentFilters.sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'best-selling':
        list.sort((a, b) => b.sold - a.sold);
        break;
      default:
        // Default order
        break;
    }

    return list;
  },

  renderProducts() {
    const containerEl = document.getElementById('productsCatalogContainer');
    const resultCountEl = document.getElementById('catalogResultCount');
    if (!containerEl) return;

    const filtered = this.filterProducts();

    if (resultCountEl) {
      resultCountEl.textContent = `Hiển thị ${filtered.length} sản phẩm`;
    }

    if (filtered.length === 0) {
      containerEl.innerHTML = `
        <div style="text-align: center; padding: 3rem; background: #fff; border-radius: 10px; border: 1px solid #e2e8f0;">
          <p style="font-size: 1.125rem; font-weight: 700; color: var(--text-muted);">Không tìm thấy sản phẩm phù hợp</p>
          <button class="btn btn-primary btn-sm" onclick="ProductsEngine.resetAllFilters()" style="margin-top: 1rem;">Xóa bộ lọc</button>
        </div>
      `;
      this.renderPagination(1);
      return;
    }

    // Check if default categorized view (when sort is default, no search query, no ram/rom checkboxes, and no brand or "all" brand active)
    const isDefaultGroupedView = (
      this.currentFilters.sort === 'default' &&
      !this.currentFilters.search &&
      this.currentFilters.brands.length === 0 &&
      this.currentFilters.ram.length === 0 &&
      this.currentFilters.rom.length === 0
    );

    if (isDefaultGroupedView) {
      // Divide into brand & special sections matching index.html
      const hotItems = filtered.filter(p => p.isHot);
      const appleItems = filtered.filter(p => p.brand === 'Apple');
      const samsungItems = filtered.filter(p => p.brand === 'Samsung');
      const xiaomiItems = filtered.filter(p => p.brand === 'Xiaomi' || p.brand === 'Poco');
      const otherItems = filtered.filter(p => !['Apple', 'Samsung', 'Xiaomi', 'Poco'].includes(p.brand));

      const sections = [
        { title: '🔥 Điện Thoại Bán Chạy Nhất', items: hotItems },
        { title: ' Điện Thoại Apple iPhone', items: appleItems },
        { title: '📱 Điện Thoại Samsung Galaxy', items: samsungItems },
        { title: '🚀 Điện Thoại Xiaomi & Flagship', items: xiaomiItems },
        { title: '⚡ Điện Thoại OPPO, Vivo, ASUS, Realme', items: otherItems }
      ];

      const gridClass = this.viewMode === 'grid' ? 'products-grid-4' : 'products-list-view';

      containerEl.innerHTML = sections
        .filter(sec => sec.items.length > 0)
        .map(sec => `
          <section class="brand-section-divider">
            <div class="brand-section-header">
              <h2>${sec.title}</h2>
              <span class="count-tag">(${sec.items.length} sản phẩm)</span>
            </div>
            <div class="${gridClass}">
              ${sec.items.map(p => this.renderProductCardHTML(p)).join('')}
            </div>
          </section>
        `).join('');

      this.renderPagination(1);
    } else {
      // Standard paginated view
      const totalPages = Math.ceil(filtered.length / this.pageSize) || 1;
      if (this.currentPage > totalPages) this.currentPage = 1;

      const startIndex = (this.currentPage - 1) * this.pageSize;
      const pageItems = filtered.slice(startIndex, startIndex + this.pageSize);

      const gridClass = this.viewMode === 'grid' ? 'products-grid-4' : 'products-list-view';

      containerEl.innerHTML = `
        <div class="${gridClass}">
          ${pageItems.map(p => this.renderProductCardHTML(p)).join('')}
        </div>
      `;

      this.renderPagination(totalPages);
    }
  },

  renderPagination(totalPages) {
    const pagEl = document.getElementById('catalogPagination');
    if (!pagEl) return;

    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }

    let html = '';
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-link ${i === this.currentPage ? 'active' : ''}" onclick="ProductsEngine.goToPage(${i})">${i}</button>`;
    }
    pagEl.innerHTML = html;
  },

  goToPage(page) {
    this.currentPage = page;
    this.renderProducts();
    window.scrollTo({ top: 300, behavior: 'smooth' });
  },

  bindFilterListeners() {
    // Checkboxes
    document.querySelectorAll('[data-filter="brand"]').forEach(cb => {
      cb.addEventListener('change', () => {
        const checked = Array.from(document.querySelectorAll('[data-filter="brand"]:checked')).map(el => el.value);
        this.currentFilters.brands = checked;
        this.syncPillsUI();
        this.renderProducts();
      });
    });

    document.querySelectorAll('[data-filter="ram"]').forEach(cb => {
      cb.addEventListener('change', () => {
        const checked = Array.from(document.querySelectorAll('[data-filter="ram"]:checked')).map(el => el.value);
        this.currentFilters.ram = checked;
        this.renderProducts();
      });
    });

    document.querySelectorAll('[data-filter="rom"]').forEach(cb => {
      cb.addEventListener('change', () => {
        const checked = Array.from(document.querySelectorAll('[data-filter="rom"]:checked')).map(el => el.value);
        this.currentFilters.rom = checked;
        this.renderProducts();
      });
    });

    // Price input
    const minInput = document.getElementById('filterPriceMin');
    const maxInput = document.getElementById('filterPriceMax');
    if (minInput && maxInput) {
      const handlePriceChange = () => {
        this.currentFilters.priceMin = Number(minInput.value) || 0;
        this.currentFilters.priceMax = Number(maxInput.value) || 50000000;
        this.renderProducts();
      };
      minInput.addEventListener('change', handlePriceChange);
      maxInput.addEventListener('change', handlePriceChange);
    }
  },

  bindSortAndLayoutListeners() {
    const sortSelect = document.getElementById('sortProductsSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentFilters.sort = e.target.value;
        this.renderProducts();
      });
    }

    const gridBtn = document.getElementById('viewGridBtn');
    const listBtn = document.getElementById('viewListBtn');
    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        this.viewMode = 'grid';
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
        this.renderProducts();
      });

      listBtn.addEventListener('click', () => {
        this.viewMode = 'list';
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
        this.renderProducts();
      });
    }
  },

  resetAllFilters() {
    this.currentFilters = {
      brands: [],
      priceMin: 0,
      priceMax: 50000000,
      ram: [],
      rom: [],
      camera: [],
      battery: [],
      search: '',
      sort: 'default'
    };
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    const sortSelect = document.getElementById('sortProductsSelect');
    if (sortSelect) sortSelect.value = 'default';
    this.syncPillsUI();
    this.renderProducts();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (AppStore.products && AppStore.products.length > 0) {
    ProductsEngine.init();
  } else {
    document.addEventListener('appStoreInit', () => {
      ProductsEngine.init();
    });
  }
});
