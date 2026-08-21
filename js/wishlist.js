/**
 * Wishlist Page Controller
 */

const WishlistController = {
  init() {
    this.renderWishlist();
  },

  renderWishlist() {
    const gridEl = document.getElementById('wishlistGrid');
    const emptyEl = document.getElementById('wishlistEmpty');

    if (!gridEl) return;

    const wishlistProducts = AppStore.products.filter(p => AppStore.wishlist.includes(p.id));

    if (wishlistProducts.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      gridEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    gridEl.style.display = 'grid';

    gridEl.innerHTML = wishlistProducts.map(p => `
      <article class="product-card">
        <button class="icon-btn-circle" onclick="WishlistController.remove('${p.id}')" style="position: absolute; top: 0.75rem; right: 0.75rem; z-index: 10;" title="Xóa">
          ✕
        </button>
        <a href="/product-detail.html?id=${p.id}" class="card-image-wrapper">
          <img src="${p.image}" alt="${p.name}" />
        </a>
        <h3 class="product-title">${p.name}</h3>
        <div class="product-price-row">
          <span class="price-current">${AppStore.formatCurrency(p.price)}</span>
        </div>
        <button class="btn btn-primary btn-sm" onclick="AppStore.addToCart('${p.id}')" style="margin-top: 1rem;">
          Thêm vào giỏ
        </button>
      </article>
    `).join('');
  },

  remove(id) {
    AppStore.toggleWishlist(id);
    this.renderWishlist();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (AppStore.products && AppStore.products.length > 0) {
    WishlistController.init();
  } else {
    document.addEventListener('appStoreInit', () => {
      WishlistController.init();
    });
  }
});
