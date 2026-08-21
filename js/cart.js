/**
 * PhoneShop Cart Management - Shopping Cart Page Controller
 */

const CartController = {
  couponDiscount: 0,
  activeCouponCode: '',

  COUPONS: {
    'PHONESHOP10': 0.10, // 10% off
    'FLASH500': 500000,  // 500k off
    'VIP2026': 0.15     // 15% off
  },

  init() {
    this.renderCart();
    this.bindEvents();
  },

  renderCart() {
    const tableBody = document.getElementById('cartTableBody');
    const summarySubtotal = document.getElementById('cartSubtotal');
    const summaryDiscount = document.getElementById('cartDiscount');
    const summaryTotal = document.getElementById('cartGrandTotal');
    const emptyState = document.getElementById('cartEmptyState');
    const cartContainer = document.getElementById('cartMainContent');

    if (!tableBody) return;

    if (AppStore.cart.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      if (cartContainer) cartContainer.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (cartContainer) cartContainer.style.display = 'grid';

    let subtotal = 0;

    tableBody.innerHTML = AppStore.cart.map((item, idx) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      return `
        <tr>
          <td>
            <div class="cart-product-item">
              <img src="${item.image}" alt="${item.name}" />
              <div>
                <a href="/product-detail.html?id=${item.id}" class="cart-item-title">${item.name}</a>
                <div class="cart-item-meta">Màu: ${item.color || 'Mặc định'} | Dung lượng: ${item.memory || ''}</div>
              </div>
            </div>
          </td>
          <td>
            <span style="font-weight: 700;">${AppStore.formatCurrency(item.price)}</span>
          </td>
          <td>
            <div class="quantity-control">
              <button class="qty-btn" onclick="CartController.updateQuantity(${idx}, -1)">-</button>
              <input type="number" class="qty-input" value="${item.quantity}" readonly />
              <button class="qty-btn" onclick="CartController.updateQuantity(${idx}, 1)">+</button>
            </div>
          </td>
          <td>
            <span class="item-total-price">${AppStore.formatCurrency(itemTotal)}</span>
          </td>
          <td>
            <button class="delete-item-btn" onclick="CartController.removeItem(${idx})" title="Xóa">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Calculate discount
    let discountAmount = 0;
    if (typeof this.couponDiscount === 'number' && this.couponDiscount < 1) {
      discountAmount = subtotal * this.couponDiscount;
    } else if (typeof this.couponDiscount === 'number') {
      discountAmount = this.couponDiscount;
    }

    const finalTotal = Math.max(0, subtotal - discountAmount);

    if (summarySubtotal) summarySubtotal.textContent = AppStore.formatCurrency(subtotal);
    if (summaryDiscount) summaryDiscount.textContent = `-${AppStore.formatCurrency(discountAmount)}`;
    if (summaryTotal) summaryTotal.textContent = AppStore.formatCurrency(finalTotal);
  },

  updateQuantity(index, delta) {
    if (AppStore.cart[index]) {
      AppStore.cart[index].quantity += delta;
      if (AppStore.cart[index].quantity <= 0) {
        AppStore.cart.splice(index, 1);
      }
      AppStore.saveLocalStorage(AppStore.KEYS.CART, AppStore.cart);
      AppStore.updateHeaderBadges();
      this.renderCart();
    }
  },

  removeItem(index) {
    AppStore.cart.splice(index, 1);
    AppStore.saveLocalStorage(AppStore.KEYS.CART, AppStore.cart);
    AppStore.updateHeaderBadges();
    this.renderCart();
    AppStore.showToast('Đã xóa sản phẩm khỏi giỏ hàng');
  },

  applyCoupon() {
    const input = document.getElementById('couponInput');
    if (!input) return;

    const code = input.value.trim().toUpperCase();
    if (this.COUPONS[code]) {
      this.couponDiscount = this.COUPONS[code];
      this.activeCouponCode = code;
      AppStore.showToast(`Áp dụng mã ${code} thành công!`);
      this.renderCart();
    } else {
      AppStore.showToast('Mã giảm giá không hợp lệ hoặc đã hết hạn', 'error');
    }
  },

  bindEvents() {
    const applyBtn = document.getElementById('applyCouponBtn');
    if (applyBtn) {
      applyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.applyCoupon();
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  CartController.init();
});
