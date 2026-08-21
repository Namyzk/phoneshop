/**
 * Admin Panel Management Engine
 */

const AdminEngine = {
  init() {
    this.renderKPIs();
    this.drawChart();
    this.renderProductTable();
    this.renderOrdersTable();
    this.bindEvents();
  },

  renderKPIs() {
    const totalRevenue = AppStore.orders.reduce((sum, o) => sum + o.totalAmount, 154200000);
    const totalOrders = AppStore.orders.length + 42;
    const totalProducts = AppStore.products.length;
    const totalCustomers = 1280;

    const revEl = document.getElementById('adminKPIRevenue');
    const ordEl = document.getElementById('adminKPIOrders');
    const prodEl = document.getElementById('adminKPIProducts');
    const custEl = document.getElementById('adminKPICustomers');

    if (revEl) revEl.textContent = AppStore.formatCurrency(totalRevenue);
    if (ordEl) ordEl.textContent = totalOrders;
    if (prodEl) prodEl.textContent = totalProducts;
    if (custEl) custEl.textContent = totalCustomers;
  },

  drawChart() {
    const canvas = document.getElementById('adminRevenueChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth || 600;
    canvas.height = 260;

    const months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
    const revenueData = [120, 150, 180, 210, 190, 240, 280, 310, 290, 350, 420, 480]; // in millions VND

    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;

    const maxVal = Math.max(...revenueData) * 1.15;
    const barWidth = (chartWidth / months.length) * 0.6;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid Lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
    }

    // Draw Bars
    revenueData.forEach((val, idx) => {
      const x = padding + idx * (chartWidth / months.length) + (chartWidth / months.length - barWidth) / 2;
      const h = (val / maxVal) * chartHeight;
      const y = canvas.height - padding - h;

      const gradient = ctx.createLinearGradient(0, y, 0, canvas.height - padding);
      gradient.addColorStop(0, '#d70018');
      gradient.addColorStop(1, '#ff6b81');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, h, [4, 4, 0, 0]);
      ctx.fill();

      // Month Label
      ctx.fillStyle = '#64748b';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(months[idx], x + barWidth / 2, canvas.height - padding + 18);
    });
  },

  renderProductTable() {
    const tbody = document.getElementById('adminProductsTableBody');
    if (!tbody) return;

    tbody.innerHTML = AppStore.products.map(p => `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" style="width: 42px; height: 42px; object-fit: cover; border-radius: 6px;" /></td>
        <td><strong>${p.name}</strong></td>
        <td><span class="badge badge-new">${p.brand}</span></td>
        <td style="font-weight: 700; color: var(--primary);">${AppStore.formatCurrency(p.price)}</td>
        <td>${p.ram} / ${p.rom}</td>
        <td>${p.sold || 0}</td>
        <td>
          <div class="table-actions">
            <button class="action-icon-btn action-edit" onclick="AdminEngine.editProduct('${p.id}')">Sửa</button>
            <button class="action-icon-btn action-delete" onclick="AdminEngine.deleteProduct('${p.id}')">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  renderOrdersTable() {
    const tbody = document.getElementById('adminOrdersTableBody');
    if (!tbody) return;

    tbody.innerHTML = AppStore.orders.map(o => `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>${o.customerName}<br><small style="color: var(--text-muted);">${o.customerPhone}</small></td>
        <td><time datetime="${o.date}">${new Date(o.date).toLocaleDateString('vi-VN')}</time></td>
        <td style="font-weight: 800; color: var(--primary);">${AppStore.formatCurrency(o.totalAmount)}</td>
        <td>
          <select onchange="AdminEngine.updateOrderStatus('${o.id}', this.value)" style="padding: 0.3rem; border-radius: 4px; border: 1px solid var(--border-color);">
            <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Đang xử lý</option>
            <option value="shipping" ${o.status === 'shipping' ? 'selected' : ''}>Đang giao hàng</option>
            <option value="completed" ${o.status === 'completed' ? 'selected' : ''}>Hoàn thành</option>
          </select>
        </td>
      </tr>
    `).join('');
  },

  updateOrderStatus(orderId, newStatus) {
    const order = AppStore.orders.find(o => o.id === orderId);
    if (order) {
      order.status = newStatus;
      AppStore.saveLocalStorage(AppStore.KEYS.ORDERS, AppStore.orders);
      AppStore.showToast(`Cập nhật trạng thái đơn hàng ${orderId} thành công`);
    }
  },

  deleteProduct(id) {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      AppStore.products = AppStore.products.filter(p => p.id !== id);
      AppStore.saveLocalStorage(AppStore.KEYS.PRODUCTS, AppStore.products);
      this.renderProductTable();
      AppStore.showToast('Đã xóa sản phẩm');
    }
  },

  editProduct(id) {
    const p = AppStore.products.find(item => item.id === id);
    if (!p) return;

    const modal = document.getElementById('productModal');
    if (!modal) return;

    document.getElementById('modalProductId').value = p.id;
    document.getElementById('modalProductName').value = p.name;
    document.getElementById('modalProductBrand').value = p.brand;
    document.getElementById('modalProductPrice').value = p.price;
    document.getElementById('modalProductRAM').value = p.ram;
    document.getElementById('modalProductROM').value = p.rom;
    document.getElementById('modalProductChip').value = p.chip;
    document.getElementById('modalProductImage').value = p.image;

    modal.showModal();
  },

  bindEvents() {
    const addBtn = document.getElementById('addNewProductBtn');
    const modal = document.getElementById('productModal');
    const modalForm = document.getElementById('adminProductModalForm');

    if (addBtn && modal) {
      addBtn.addEventListener('click', () => {
        if (modalForm) modalForm.reset();
        document.getElementById('modalProductId').value = '';
        modal.showModal();
      });
    }

    if (modalForm) {
      modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('modalProductId').value || 'p' + (Date.now());
        const name = document.getElementById('modalProductName').value;
        const brand = document.getElementById('modalProductBrand').value;
        const price = Number(document.getElementById('modalProductPrice').value);
        const ram = document.getElementById('modalProductRAM').value;
        const rom = document.getElementById('modalProductROM').value;
        const chip = document.getElementById('modalProductChip').value;
        const image = document.getElementById('modalProductImage').value || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80';

        const existingIdx = AppStore.products.findIndex(p => p.id === id);
        const newProduct = {
          id, name, brand, price, ram, rom, chip, image,
          battery: '5000 mAh', screen: '6.7 inch AMOLED', camera: '50MP',
          description: 'Sản phẩm chính hãng đầy đủ bảo hành.', rating: 5.0, sold: 0
        };

        if (existingIdx > -1) {
          AppStore.products[existingIdx] = { ...AppStore.products[existingIdx], ...newProduct };
        } else {
          AppStore.products.unshift(newProduct);
        }

        AppStore.saveLocalStorage(AppStore.KEYS.PRODUCTS, AppStore.products);
        this.renderProductTable();
        modal.close();
        AppStore.showToast('Lưu thông tin sản phẩm thành công!');
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (AppStore.products && AppStore.products.length > 0) {
    AdminEngine.init();
  } else {
    document.addEventListener('appStoreInit', () => {
      AdminEngine.init();
    });
  }
});
