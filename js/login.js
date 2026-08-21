/**
 * Login Authentication Controller
 */

const LoginController = {
  init() {
    const form = document.getElementById('loginForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }
  },

  handleLogin() {
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;

    if (!email || !password) {
      AppStore.showToast('Vui lòng nhập đầy đủ Email và Mật khẩu', 'error');
      return;
    }

    // Mock Login Success
    const userData = {
      name: email.split('@')[0] || 'Khách hàng',
      email: email,
      phone: '0987654321',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      address: '72 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh'
    };

    AppStore.user = userData;
    AppStore.saveLocalStorage(AppStore.KEYS.AUTH, userData);
    AppStore.updateHeaderBadges();

    AppStore.showToast('Đăng nhập thành công!');
    setTimeout(() => {
      window.location.href = '/profile.html';
    }, 1000);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  LoginController.init();
});
