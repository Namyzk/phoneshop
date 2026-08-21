/**
 * Checkout Form & Order Generator Engine
 */

const CheckoutController = {
  selectedPayment: 'cod',

  init() {
    this.renderOrderSummary();
    this.bindEvents();
  },

  renderOrderSummary() {
    const itemsList = document.getElementById('checkoutSummaryItems');
    const totalEl = document.getElementById('checkoutTotalAmount');

    if (!itemsList) return;

    if (AppStore.cart.length === 0) {
      window.location.href = '/cart.html';
      return;
    }

    let subtotal = 0;

    itemsList.innerHTML = AppStore.cart.map(item => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      return `
        <div class="summary-item">
          <img src="${item.image}" alt="${item.name}" />
          <div style="flex: 1;">
            <div style="font-weight: 700; font-size: 0.875rem;">${item.name}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">SL: ${item.quantity} | ${item.color || 'Mặc định'}</div>
          </div>
          <div style="font-weight: 700; color: var(--primary); font-size: 0.875rem;">${AppStore.formatCurrency(itemTotal)}</div>
        </div>
      `;
    }).join('');

    if (totalEl) totalEl.textContent = AppStore.formatCurrency(subtotal);
  },

  bindEvents() {
    const paymentCards = document.querySelectorAll('.payment-method-card');
    const bankQrBox = document.getElementById('bankQrPreview');

    paymentCards.forEach(card => {
      card.addEventListener('click', () => {
        paymentCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        const radio = card.querySelector('input[type="radio"]');
        if (radio) {
          radio.checked = true;
          this.selectedPayment = radio.value;
        }

        if (bankQrBox) {
          bankQrBox.classList.toggle('active', this.selectedPayment === 'bank');
        }
      });
    });

    const form = document.getElementById('checkoutForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.processOrder();
      });
    }
  },

  processOrder() {
    const name = document.getElementById('customerName')?.value.trim();
    const phone = document.getElementById('customerPhone')?.value.trim();
    const address = document.getElementById('customerAddress')?.value.trim();
    const note = document.getElementById('orderNote')?.value.trim();

    if (!name || !phone || !address) {
      AppStore.showToast('Vui lòng điền đầy đủ thông tin giao hàng', 'error');
      return;
    }

    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const totalAmount = AppStore.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const newOrder = {
      id: orderId,
      date: new Date().toISOString(),
      customerName: name,
      customerPhone: phone,
      shippingAddress: address,
      note: note,
      paymentMethod: this.selectedPayment === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản Ngân hàng QR',
      items: [...AppStore.cart],
      totalAmount: totalAmount,
      status: 'pending' // 'pending', 'shipping', 'completed', 'cancelled'
    };

    AppStore.orders.unshift(newOrder);
    AppStore.saveLocalStorage(AppStore.KEYS.ORDERS, AppStore.orders);

    // Clear cart
    AppStore.cart = [];
    AppStore.saveLocalStorage(AppStore.KEYS.CART, AppStore.cart);
    AppStore.updateHeaderBadges();

    AppStore.showToast(`Đặt hàng thành công! Mã đơn hàng: ${orderId}`);

    setTimeout(() => {
      window.location.href = `/orders.html?id=${orderId}`;
    }, 1500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  CheckoutController.init();
});
