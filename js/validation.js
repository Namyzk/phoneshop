/**
 * Form Input Validation Utility Functions
 */

const FormValidator = {
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  },

  isValidPhone(phone) {
    const re = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    return re.test(phone);
  },

  showInputError(inputEl, message) {
    inputEl.style.borderColor = 'var(--danger)';
    let errorEl = inputEl.nextElementSibling;
    if (!errorEl || !errorEl.classList.contains('input-error-msg')) {
      errorEl = document.createElement('span');
      errorEl.className = 'input-error-msg';
      errorEl.style.color = 'var(--danger)';
      errorEl.style.fontSize = '0.75rem';
      errorEl.style.marginTop = '0.25rem';
      inputEl.parentNode.insertBefore(errorEl, inputEl.nextSibling);
    }
    errorEl.textContent = message;
  },

  clearInputError(inputEl) {
    inputEl.style.borderColor = 'var(--border-color)';
    const errorEl = inputEl.nextElementSibling;
    if (errorEl && errorEl.classList.contains('input-error-msg')) {
      errorEl.remove();
    }
  }
};
