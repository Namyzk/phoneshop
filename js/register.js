/**
 * Register Account Controller
 */

const RegisterController = {
  init() {
    const form = document.getElementById('registerForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleRegister();
      });
    }
  },

  handleRegister() {
    const name = document.getElementById('regName')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim();
    const phone = document.getElementById('regPhone')?.value.trim();
    const password = document.getElementById('regPassword')?.value;
    const confirmPassword = document.getElementById('regConfirmPassword')?.value;

    if (!name || !email || !phone || !password) {
      AppStore.showToast('Vui lòng điền đầy đủ tất cả thông tin', 'error');
      return;
    }

    if (password !== confirmPassword) {
      AppStore.showToast('Mật khẩu xác nhận không trùng khớp', 'error');
      return;
    }

    const userData = {
      name: name,
      email: email,
      phone: phone,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      address: 'Chưa cập nhật địa chỉ'
    };

    AppStore.user = userData;
    AppStore.saveLocalStorage(AppStore.KEYS.AUTH, userData);
    AppStore.updateHeaderBadges();

    AppStore.showToast('Đăng ký tài khoản thành công!');
    setTimeout(() => {
      window.location.href = '/profile.html';
    }, 1200);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  RegisterController.init();
});
