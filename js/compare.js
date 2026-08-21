/**
 * Phone Comparison Table Controller
 */

const CompareController = {
  init() {
    this.renderCompareTable();
  },

  renderCompareTable() {
    const tableEl = document.getElementById('compareSpecsTable');
    const emptyEl = document.getElementById('compareEmptyState');

    if (!tableEl) return;

    const items = AppStore.products.filter(p => AppStore.compare.includes(p.id));

    if (items.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      tableEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    tableEl.style.display = 'table';

    const fields = [
      { label: 'Hình ảnh', key: 'image', type: 'image' },
      { label: 'Tên sản phẩm', key: 'name', type: 'text' },
      { label: 'Giá bán', key: 'price', type: 'price' },
      { label: 'Thương hiệu', key: 'brand', type: 'text' },
      { label: 'Màn hình', key: 'screen', type: 'text' },
      { label: 'Chip xử lý', key: 'chip', type: 'text' },
      { label: 'RAM', key: 'ram', type: 'text' },
      { label: 'Bộ nhớ trong', key: 'rom', type: 'text' },
      { label: 'Camera', key: 'camera', type: 'text' },
      { label: 'Dung lượng Pin', key: 'battery', type: 'text' },
      { label: 'Hành động', key: 'action', type: 'action' }
    ];

    let html = `
      <thead>
        <tr>
          <th>Thông số</th>
          ${items.map(p => `<th>${p.name} <button onclick="CompareController.remove('${p.id}')" style="color: red; cursor: pointer;">✕</button></th>`).join('')}
        </tr>
      </thead>
      <tbody>
    `;

    fields.forEach(f => {
      html += `<tr><th>${f.label}</th>`;
      items.forEach(p => {
        if (f.type === 'image') {
          html += `<td><img src="${p.image}" alt="${p.name}" style="width: 120px; height: 120px; object-fit: contain;" /></td>`;
        } else if (f.type === 'price') {
          html += `<td style="font-weight: 800; color: var(--primary);">${AppStore.formatCurrency(p.price)}</td>`;
        } else if (f.type === 'action') {
          html += `<td><button class="btn btn-primary btn-sm" onclick="AppStore.addToCart('${p.id}')">Mua ngay</button></td>`;
        } else {
          html += `<td>${p[f.key] || 'N/A'}</td>`;
        }
      });
      html += `</tr>`;
    });

    html += `</tbody>`;
    tableEl.innerHTML = html;
  },

  remove(id) {
    AppStore.toggleCompare(id);
    this.renderCompareTable();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (AppStore.products && AppStore.products.length > 0) {
    CompareController.init();
  } else {
    document.addEventListener('appStoreInit', () => {
      CompareController.init();
    });
  }
});
