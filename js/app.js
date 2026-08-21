/**
 * PhoneShop App Core Store & State Engine - Vanilla ES6+ JS
 */

const AppStore = {
  // LocalStorage Keys
  KEYS: {
    CART: 'phoneshop_cart_v1',
    WISHLIST: 'phoneshop_wishlist_v1',
    COMPARE: 'phoneshop_compare_v1',
    AUTH: 'phoneshop_user_v1',
    ORDERS: 'phoneshop_orders_v1',
    PRODUCTS: 'phoneshop_products_v1',
    NEWS: 'phoneshop_news_v1'
  },

  // State
  products: [],
  cart: [],
  wishlist: [],
  compare: [],
  user: null,
  orders: [],

  async init() {
    this.loadLocalStorage();
    await this.fetchProducts();
    this.updateHeaderBadges();
    this.bindGlobalEvents();
    document.dispatchEvent(new CustomEvent('appStoreInit'));
  },

  loadLocalStorage() {
    try {
      this.cart = JSON.parse(localStorage.getItem(this.KEYS.CART)) || [];
      this.wishlist = JSON.parse(localStorage.getItem(this.KEYS.WISHLIST)) || [];
      this.compare = JSON.parse(localStorage.getItem(this.KEYS.COMPARE)) || [];
      this.user = JSON.parse(localStorage.getItem(this.KEYS.AUTH)) || null;
      this.orders = JSON.parse(localStorage.getItem(this.KEYS.ORDERS)) || [];
    } catch (e) {
      console.error('Error reading localStorage', e);
    }
  },

  saveLocalStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Error writing localStorage', e);
    }
  },

  async fetchProducts() {
    try {
      const stored = localStorage.getItem(this.KEYS.PRODUCTS);
      if (stored) {
        this.products = JSON.parse(stored);
      } else {
        const res = await fetch('/data/products.json');
        if (res.ok) {
          this.products = await res.json();
          this.saveLocalStorage(this.KEYS.PRODUCTS, this.products);
        }
      }
    } catch (err) {
      console.error('Failed to load products data', err);
    }
  },

  // Currency Formatter for VND
  formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  },

  // Header Counters Update
  updateHeaderBadges() {
    const cartCountEl = document.getElementById('cartBadgeCount');
    const wishlistCountEl = document.getElementById('wishlistBadgeCount');
    const compareCountEl = document.getElementById('compareBadgeCount');
    const userAvatarEl = document.getElementById('userNavAvatar');
    const userNameEl = document.getElementById('userNavName');

    if (cartCountEl) {
      const totalQty = this.cart.reduce((sum, item) => sum + item.quantity, 0);
      cartCountEl.textContent = totalQty;
      cartCountEl.style.display = totalQty > 0 ? 'inline-block' : 'none';
    }

    if (wishlistCountEl) {
      wishlistCountEl.textContent = this.wishlist.length;
      wishlistCountEl.style.display = this.wishlist.length > 0 ? 'inline-block' : 'none';
    }

    if (compareCountEl) {
      compareCountEl.textContent = this.compare.length;
      compareCountEl.style.display = this.compare.length > 0 ? 'inline-block' : 'none';
    }

    if (this.user && userAvatarEl && userNameEl) {
      userAvatarEl.src = this.user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';
      userNameEl.textContent = this.user.name || 'Tài khoản';
    }
  },

  // Toast Notification System
  showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        ${type === 'success' ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>' : '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'}
      </svg>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3500);
  },

  // Cart Actions
  addToCart(productId, quantity = 1, selectedColor = null, selectedMemory = null) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const existingIndex = this.cart.findIndex(item => item.id === productId && item.color === selectedColor);
    if (existingIndex > -1) {
      this.cart[existingIndex].quantity += quantity;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.image,
        brand: product.brand,
        color: selectedColor || (product.colors ? product.colors[0] : ''),
        memory: selectedMemory || product.rom,
        quantity: quantity
      });
    }

    this.saveLocalStorage(this.KEYS.CART, this.cart);
    this.updateHeaderBadges();
    this.showToast(`Đã thêm ${product.name} vào giỏ hàng!`);
  },

  toggleWishlist(productId) {
    const index = this.wishlist.indexOf(productId);
    if (index > -1) {
      this.wishlist.splice(index, 1);
      this.showToast('Đã xóa khỏi danh sách yêu thích', 'error');
    } else {
      this.wishlist.push(productId);
      this.showToast('Đã thêm vào danh sách yêu thích!');
    }
    this.saveLocalStorage(this.KEYS.WISHLIST, this.wishlist);
    this.updateHeaderBadges();
  },

  toggleCompare(productId) {
    const index = this.compare.indexOf(productId);
    if (index > -1) {
      this.compare.splice(index, 1);
      this.showToast('Đã xóa khỏi so sánh', 'error');
    } else {
      if (this.compare.length >= 3) {
        this.showToast('Chỉ có thể so sánh tối đa 3 sản phẩm', 'error');
        return;
      }
      this.compare.push(productId);
      this.showToast('Đã thêm vào danh sách so sánh!');
    }
    this.saveLocalStorage(this.KEYS.COMPARE, this.compare);
    this.updateHeaderBadges();
  },

  bindGlobalEvents() {
    // Event delegation for Add To Cart, Wishlist, Compare buttons
    document.addEventListener('click', (e) => {
      const addCartBtn = e.target.closest('[data-action="add-cart"]');
      if (addCartBtn) {
        e.preventDefault();
        const id = addCartBtn.dataset.id;
        this.addToCart(id);
      }

      const wishlistBtn = e.target.closest('[data-action="toggle-wishlist"]');
      if (wishlistBtn) {
        e.preventDefault();
        const id = wishlistBtn.dataset.id;
        this.toggleWishlist(id);
        wishlistBtn.classList.toggle('active');
      }

      const compareBtn = e.target.closest('[data-action="toggle-compare"]');
      if (compareBtn) {
        e.preventDefault();
        const id = compareBtn.dataset.id;
        this.toggleCompare(id);
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AppStore.init();
});
