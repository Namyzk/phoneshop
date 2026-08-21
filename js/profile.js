/**
 * Profile & Order History Controller
 */

const ProfileController = {
  init() {
    this.checkAuth();
    this.renderUserInfo();
    this.renderOrderHistory();
    this.bindEvents();
  },

  checkAuth() {
    if (!AppStore.user) {
      // If not logged in, prompt or mock auto-login for demo
      AppStore.user = {
        name: 'Nguyễn Văn An',
        email: 'nguyenvanan@gmail.com',
        phone: '0912345678',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
        address: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh'
      };
      AppStore.saveLocalStorage(AppStore.KEYS.AUTH, AppStore.user);
    }
  },

  renderUserInfo() {
    const nameEl = document.getElementById('profileUserName');
    const emailEl = document.getElementById('profileUserEmail');
    const avatarEl = document.getElementById('profileUserAvatar');
    const formName = document.getElementById('editName');
    const formPhone = document.getElementById('editPhone');
    const formAddress = document.getElementById('editAddress');

    if (AppStore.user) {
      if (nameEl) nameEl.textContent = AppStore.user.name;
      if (emailEl) emailEl.textContent = AppStore.user.email;
      if (avatarEl && AppStore.user.avatar) avatarEl.src = AppStore.user.avatar;
      if (formName) formName.value = AppStore.user.name || '';
      if (formPhone) formPhone.value = AppStore.user.phone || '';
      if (formAddress) formAddress.value = AppStore.user.address || '';
    }
  },

  renderOrderHistory() {
    const listEl = document.getElementById('ordersHistoryList');
    if (!listEl) return;

    if (AppStore.orders.length === 0) {
      listEl.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>Bạn chưa có đơn hàng nào.</p>
          <a href="/products.html" class="btn btn-primary btn-sm" style="margin-top: 1rem;">Mua sắm ngay</a>
        </div>
      `;
      return;
    }

    listEl.innerHTML = AppStore.orders.map(order => {
      let statusClass = 'status-pending';
      let statusText = 'Đang xử lý';

      if (order.status === 'completed') {
        statusClass = 'status-completed';
        statusText = 'Hoàn thành';
      } else if (order.status === 'shipping') {
        statusClass = 'status-shipping';
        statusText = 'Đang giao hàng';
      }

      return `
        <article class="order-card-item">
          <div class="order-card-header">
            <div>
              <strong>Mã đơn: ${order.id}</strong> | <time datetime="${order.date}">${new Date(order.date).toLocaleDateString('vi-VN')}</time>
            </div>
            <span class="order-status-pill ${statusClass}">${statusText}</span>
          </div>
          <div class="order-card-body">
            ${order.items.map(item => `
              <div class="order-item-row">
                <img src="${item.image}" alt="${item.name}" />
                <div style="flex: 1;">
                  <div style="font-weight: 700;">${item.name}</div>
                  <div style="font-size: 0.8125rem; color: var(--text-muted);">SL: ${item.quantity} | ${item.color || 'Mặc định'}</div>
                </div>
                <div style="font-weight: 700; color: var(--primary);">${AppStore.formatCurrency(item.price * item.quantity)}</div>
              </div>
            `).join('')}
            <div style="margin-top: 1rem; padding-top: 0.75rem; border-top: 1px dashed var(--border-color); display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.875rem; color: var(--text-muted);">Phương thức: ${order.paymentMethod}</span>
              <span style="font-size: 1.125rem; font-weight: 900; color: var(--primary);">Tổng tiền: ${AppStore.formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  },

  bindEvents() {
    const editForm = document.getElementById('profileEditForm');
    if (editForm) {
      editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        AppStore.user.name = document.getElementById('editName').value;
        AppStore.user.phone = document.getElementById('editPhone').value;
        AppStore.user.address = document.getElementById('editAddress').value;

        AppStore.saveLocalStorage(AppStore.KEYS.AUTH, AppStore.user);
        AppStore.updateHeaderBadges();
        this.renderUserInfo();
        AppStore.showToast('Cập nhật thông tin hồ sơ thành công!');
      });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        AppStore.user = null;
        localStorage.removeItem(AppStore.KEYS.AUTH);
        AppStore.updateHeaderBadges();
        AppStore.showToast('Đã đăng xuất tài khoản');
        setTimeout(() => {
          window.location.href = '/index.html';
        }, 1000);
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ProfileController.init();
});
