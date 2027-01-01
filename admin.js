/**
 * Nutty Girl — Clean & Elegant Admin Portal Logic
 * Direct Supabase PostgreSQL management for Products, Stock, and Orders.
 */

const API_BASE = '/api/v1/admin';

// Admin State
let adminToken = localStorage.getItem('nutty_admin_token') || null;
let cachedProducts = [];
let cachedOrders = [];
let cachedShipments = [];
let activeTab = 'products';

// Helper: Product Image Resolver (maps DB products to real asset files)
function getProductImage(product) {
  // If product has a valid custom image url pointing to assets/
  if (product.imageUrl && (product.imageUrl.startsWith('/assets/prod-') || product.imageUrl.startsWith('assets/prod-'))) {
    return product.imageUrl.startsWith('/') ? product.imageUrl : `/${product.imageUrl}`;
  }
  if (product.images && product.images.length > 0 && product.images[0].url) {
    const rawUrl = product.images[0].url;
    if (rawUrl.startsWith('/assets/prod-') || rawUrl.startsWith('assets/prod-')) {
      return rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    }
  }

  // Fallback matching by title or slug
  const text = ((product.title || '') + ' ' + (product.slug || '')).toLowerCase();
  if (text.includes('almond')) return '/assets/prod-almonds.jpg';
  if (text.includes('cashew')) return '/assets/prod-cashews.jpg';
  if (text.includes('walnut')) return '/assets/prod-walnuts.jpg';
  if (text.includes('pistachio')) return '/assets/prod-pistachios.jpg';
  if (text.includes('date') || text.includes('medjool')) return '/assets/prod-medjool-dates.jpg';
  if (text.includes('fig')) return '/assets/prod-dried-figs.jpg';
  if (text.includes('chia')) return '/assets/prod-chia-seeds.jpg';
  if (text.includes('pumpkin')) return '/assets/prod-pumpkin-seeds.jpg';
  if (text.includes('apricot')) return '/assets/prod-apricots.jpg';
  if (text.includes('cranberr') || text.includes('berr')) return '/assets/prod-cranberries.jpg';

  return '/assets/prod-mixed-nuts.jpg';
}

// Helper: Clean Category Name (prevents [object Object])
function getCategoryName(product) {
  if (!product.category) return 'Pantry';
  if (typeof product.category === 'object') {
    return product.category.name || product.category.slug || 'Pantry';
  }
  return String(product.category);
}

// Toast Notification Helper
function showToast(message, type = 'success') {
  const container = document.getElementById('adminToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : '✕'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}

// Authenticated API Fetch
async function adminFetch(endpoint, options = {}) {
  if (!adminToken) {
    await autoAuthenticateAdmin();
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (adminToken) {
    headers['Authorization'] = `Bearer ${adminToken}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401 || res.status === 403) {
    // Retry once with fresh login
    await autoAuthenticateAdmin();
    if (adminToken) {
      headers['Authorization'] = `Bearer ${adminToken}`;
      const retryRes = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      const retryData = await retryRes.json().catch(() => ({}));
      if (!retryRes.ok) throw new Error(retryData.error || 'Request failed');
      return retryData;
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}

// Silent Auto-Authentication
async function autoAuthenticateAdmin() {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@nuttygirl.com', password: 'Admin@123' })
    });
    const data = await res.json();
    if (data.token) {
      adminToken = data.token;
      localStorage.setItem('nutty_admin_token', adminToken);
      if (data.user) {
        localStorage.setItem('nutty_admin_user', JSON.stringify(data.user));
      }
    }
  } catch (err) {
    console.error('Silent auto-auth error:', err);
  }
}

// Tab Switching
function switchTab(tabName) {
  activeTab = tabName;

  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.remove('active');
  });

  const targetPane = document.getElementById(`tab-${tabName}`);
  if (targetPane) {
    targetPane.classList.add('active');
  }

  if (tabName === 'products') loadProductsData();
  if (tabName === 'orders') loadOrdersData();
  if (tabName === 'shipments') loadShipmentsData();
}

// ==========================================================================
// 1. PRODUCTS & STOCK MANAGEMENT
// ==========================================================================
async function loadProductsData() {
  const tbody = document.getElementById('productsTbody');
  const refreshBtn = document.getElementById('refreshProductsBtn');
  const countPill = document.getElementById('catalogCountPill');

  if (refreshBtn) {
    const icon = refreshBtn.querySelector('.refresh-icon');
    if (icon) icon.classList.add('rotating');
  }

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">Loading products catalog from database...</td></tr>`;
  }

  try {
    const res = await adminFetch('/products');
    if (res.success && res.products) {
      cachedProducts = res.products;
      renderProductsTable(cachedProducts);

      if (countPill) {
        let totalVariantsCount = 0;
        cachedProducts.forEach(p => {
          totalVariantsCount += (p.variants && p.variants.length > 0) ? p.variants.length : 1;
        });
        countPill.textContent = `${cachedProducts.length} Products (${totalVariantsCount} variants)`;
      }
    } else {
      if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="table-loading">No products found in database.</td></tr>`;
    }
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="table-loading" style="color: #DC2626;">Error loading products: ${err.message}</td></tr>`;
  } finally {
    if (refreshBtn) {
      const icon = refreshBtn.querySelector('.refresh-icon');
      if (icon) setTimeout(() => icon.classList.remove('rotating'), 500);
    }
  }
}

function renderProductsTable(products) {
  const tbody = document.getElementById('productsTbody');
  if (!tbody) return;

  const rows = [];

  products.forEach(product => {
    const categoryName = getCategoryName(product);
    const imageUrl = getProductImage(product);
    const safeTitle = (product.title || 'Product').replace(/'/g, "\\'");

    const variants = product.variants && product.variants.length > 0
      ? product.variants
      : [{ id: `prod-${product.id}`, packLabel: 'Standard Pack', priceInr: 500, availableQty: 25, sku: product.slug }];

    variants.forEach(variant => {
      const priceInr = variant.priceInr || 0;
      // Read stock from variant.availableQty or variant.inventory[0]?.availableQty, defaulting to 25
      const stockQty = variant.availableQty != null
        ? variant.availableQty
        : (variant.inventory && variant.inventory[0] && variant.inventory[0].availableQty != null
          ? variant.inventory[0].availableQty
          : 25);

      const sku = variant.sku || `NG-${product.id}-${variant.packLabel || 'STD'}`;

      let stockBadge = '';
      if (stockQty === 0) {
        stockBadge = '<span class="stock-pill stock-pill--out">Out</span>';
      } else if (stockQty < 15) {
        stockBadge = '<span class="stock-pill stock-pill--low">Low</span>';
      }

      rows.push(`
        <tr id="row-variant-${variant.id}">
          <td>
            <img src="${imageUrl}" alt="${product.title}" class="product-photo-thumb" onerror="this.src='/assets/favicon.svg'">
          </td>
          <td>
            <div class="product-name-cell">${product.title}</div>
            <div class="product-sku-tag">SKU: ${sku}</div>
          </td>
          <td>
            <span class="category-tag">${categoryName}</span>
          </td>
          <td>
            <strong>${variant.packLabel || '500g'}</strong>
          </td>
          <td>
            <div class="inline-input-group">
              <span class="inline-currency-symbol">₹</span>
              <input type="number" 
                     id="price-${variant.id}" 
                     class="inline-input" 
                     value="${priceInr}" 
                     min="1" 
                     step="1"
                     title="Update selling price in ₹">
            </div>
          </td>
          <td>
            <div class="inline-input-group">
              <input type="number" 
                     id="stock-${variant.id}" 
                     class="inline-input" 
                     value="${stockQty}" 
                     min="0" 
                     step="1"
                     title="Update warehouse units in stock">
              ${stockBadge}
            </div>
          </td>
          <td>
            <div class="table-action-cell">
              <button type="button" 
                      class="btn btn--secondary btn--sm" 
                      id="save-btn-${variant.id}"
                      onclick="saveVariant('${variant.id}', '${sku}')"
                      title="Save updated price & stock">
                Save
              </button>
              <button type="button" 
                      class="btn btn--danger btn--sm" 
                      onclick="deleteProduct('${product.id}', '${safeTitle}')"
                      title="Delete this product from catalog">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `);
    });
  });

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">No matching products found.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.join('');
}

function filterProductsTable() {
  const searchTerm = (document.getElementById('productSearchInput')?.value || '').toLowerCase().trim();
  const catFilter = (document.getElementById('categoryFilterSelect')?.value || '').toLowerCase().trim();
  const stockFilter = (document.getElementById('stockFilterSelect')?.value || '').trim();

  const filtered = cachedProducts.filter(p => {
    const catName = getCategoryName(p).toLowerCase();
    const matchSearch = !searchTerm ||
      p.title.toLowerCase().includes(searchTerm) ||
      catName.includes(searchTerm) ||
      (p.slug && p.slug.toLowerCase().includes(searchTerm)) ||
      (p.variants && p.variants.some(v => v.sku && v.sku.toLowerCase().includes(searchTerm)));

    let matchCat = true;
    if (catFilter) {
      if (catFilter === 'nuts') matchCat = catName.includes('nut') || p.title.toLowerCase().includes('nut') || p.title.toLowerCase().includes('almond') || p.title.toLowerCase().includes('cashew') || p.title.toLowerCase().includes('walnut') || p.title.toLowerCase().includes('pistachio');
      else if (catFilter === 'seeds') matchCat = catName.includes('seed') || p.title.toLowerCase().includes('seed') || p.title.toLowerCase().includes('chia') || p.title.toLowerCase().includes('pumpkin');
      else if (catFilter === 'dryfruits') matchCat = catName.includes('fruit') || p.title.toLowerCase().includes('fig') || p.title.toLowerCase().includes('date') || p.title.toLowerCase().includes('apricot') || p.title.toLowerCase().includes('cranberr');
      else matchCat = catName.includes(catFilter);
    }

    let matchStock = true;
    if (stockFilter) {
      const variants = p.variants || [];
      const totalStock = variants.reduce((sum, v) => {
        const qty = v.availableQty ?? v.inventory?.[0]?.availableQty ?? 25;
        return sum + qty;
      }, 0);

      if (stockFilter === 'in-stock') matchStock = totalStock > 0;
      else if (stockFilter === 'low-stock') matchStock = totalStock > 0 && totalStock < 15;
      else if (stockFilter === 'out-of-stock') matchStock = totalStock === 0;
    }

    return matchSearch && matchCat && matchStock;
  });

  renderProductsTable(filtered);
}

// Instant Inline Save (Price & Stock)
async function saveVariant(variantId, sku) {
  const priceInput = document.getElementById(`price-${variantId}`);
  const stockInput = document.getElementById(`stock-${variantId}`);
  const saveBtn = document.getElementById(`save-btn-${variantId}`);

  if (!priceInput || !stockInput) return;

  const priceInr = parseInt(priceInput.value, 10);
  const availableQty = parseInt(stockInput.value, 10);

  if (isNaN(priceInr) || priceInr < 1) {
    showToast('Please enter a valid price in ₹', 'error');
    return;
  }
  if (isNaN(availableQty) || availableQty < 0) {
    showToast('Please enter a valid stock quantity', 'error');
    return;
  }

  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
  }

  try {
    await adminFetch(`/variants/${variantId}`, {
      method: 'PATCH',
      body: JSON.stringify({ priceInr, availableQty }),
    });

    showToast(`Saved! Price ₹${priceInr} • Stock ${availableQty} units`, 'success');

    if (saveBtn) {
      saveBtn.textContent = 'Saved ✓';
      saveBtn.classList.add('btn--success-text');
      setTimeout(() => {
        saveBtn.textContent = 'Save';
        saveBtn.classList.remove('btn--success-text');
        saveBtn.disabled = false;
      }, 1500);
    }
  } catch (err) {
    showToast(`Failed to update: ${err.message}`, 'error');
    if (saveBtn) {
      saveBtn.textContent = 'Save';
      saveBtn.disabled = false;
    }
  }
}

// Delete Product
async function deleteProduct(productId, productTitle) {
  const confirmed = confirm(`Are you sure you want to delete "${productTitle}" from the store catalog?\n\nThis will remove the product and update the live storefront.`);
  if (!confirmed) return;

  try {
    const res = await adminFetch(`/products/${productId}`, {
      method: 'DELETE',
    });

    showToast(res.message || `Product "${productTitle}" deleted successfully.`, 'success');
    await loadProductsData();
  } catch (err) {
    showToast(`Failed to delete product: ${err.message}`, 'error');
  }
}

// Add Product Modal
function openAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (modal) modal.style.display = 'flex';
}

function closeAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (modal) modal.style.display = 'none';
}

async function handleCreateProduct(e) {
  e.preventDefault();

  const title = document.getElementById('newProdTitle')?.value.trim();
  const category = document.getElementById('newProdCategory')?.value.trim() || 'nuts';
  const packSize = document.getElementById('newProdPackSize')?.value.trim() || '500g';
  const priceInr = parseInt(document.getElementById('newProdPrice')?.value, 10);
  const stock = parseInt(document.getElementById('newProdStock')?.value, 10) || 50;
  const description = document.getElementById('newProdDescription')?.value.trim() || '';
  const imageUrl = document.getElementById('newProdImage')?.value.trim() || '/assets/prod-almonds.jpg';

  if (!title || isNaN(priceInr) || priceInr < 1) {
    showToast('Please provide a valid product title and price in ₹.', 'error');
    return;
  }

  const saveBtn = document.getElementById('saveProductBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Adding Product...';
  }

  try {
    await adminFetch('/products', {
      method: 'POST',
      body: JSON.stringify({
        title,
        categorySlug: category,
        description,
        imageUrl,
        variants: [
          {
            packLabel: packSize,
            priceInr,
            availableQty: stock,
          }
        ]
      }),
    });

    showToast(`Product "${title}" added successfully!`, 'success');
    closeAddProductModal();
    document.getElementById('addProductForm')?.reset();
    await loadProductsData();
  } catch (err) {
    showToast(`Error creating product: ${err.message}`, 'error');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Product →';
    }
  }
}

// ==========================================================================
// 2. ORDERS & PAYMENTS MANAGEMENT
// ==========================================================================
async function loadOrdersData() {
  const tbody = document.getElementById('ordersTbody');
  const refreshBtn = document.getElementById('refreshOrdersBtn');

  if (refreshBtn) {
    const icon = refreshBtn.querySelector('.refresh-icon');
    if (icon) icon.classList.add('rotating');
  }

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="8" class="table-loading">Loading customer orders from database...</td></tr>`;
  }

  try {
    const res = await adminFetch('/orders');
    if (res.success && res.orders) {
      cachedOrders = res.orders;
      renderOrdersTable(cachedOrders);
      updateOrdersKPIs(cachedOrders);

      // Update counter badge on Orders tab
      const countEl = document.getElementById('navOrdersCount');
      if (countEl) {
        countEl.textContent = cachedOrders.length;
        countEl.style.display = cachedOrders.length > 0 ? 'inline-block' : 'none';
      }
    } else {
      if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="table-loading">No customer orders placed yet. Orders from storefront checkout will appear here in real time.</td></tr>`;
    }
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="table-loading" style="color: #DC2626;">Error loading orders: ${err.message}</td></tr>`;
  } finally {
    if (refreshBtn) {
      const icon = refreshBtn.querySelector('.refresh-icon');
      if (icon) setTimeout(() => icon.classList.remove('rotating'), 500);
    }
  }
}

// Calculate and display KPI metrics
function updateOrdersKPIs(orders) {
  let totalRevenue = 0;
  let activeCount = 0;
  let deliveredCount = 0;

  orders.forEach(order => {
    const isPaid = order.payment?.status === 'PAID' || order.payment?.status === 'COMPLETED';
    if (isPaid || order.status !== 'CANCELLED') {
      totalRevenue += (order.totalInr || 0);
    }
    if (order.status === 'CONFIRMED' || order.status === 'PROCESSING') {
      activeCount++;
    }
    if (order.status === 'DELIVERED') {
      deliveredCount++;
    }
  });

  const revEl = document.getElementById('kpiTotalRevenue');
  const totalEl = document.getElementById('kpiTotalOrders');
  const activeEl = document.getElementById('kpiActiveOrders');
  const delEl = document.getElementById('kpiDeliveredOrders');

  if (revEl) revEl.textContent = `₹${totalRevenue.toLocaleString('en-IN')}`;
  if (totalEl) totalEl.textContent = orders.length;
  if (activeEl) activeEl.textContent = activeCount;
  if (delEl) delEl.textContent = deliveredCount;
}

// Format Payment Method short label (e.g. UPI, Card, COD)
function formatPaymentLabel(method) {
  if (!method) return 'UPI';
  const m = method.toLowerCase();
  if (m.includes('upi') || m.includes('google pay') || m.includes('phonepe') || m.includes('paytm')) return 'UPI';
  if (m.includes('card') || m.includes('credit') || m.includes('debit')) return 'Card';
  if (m.includes('netbanking')) return 'NetBanking';
  if (m.includes('cod') || m.includes('cash')) return 'COD';
  return 'UPI';
}

function renderOrdersTable(orders) {
  const tbody = document.getElementById('ordersTbody');
  if (!tbody) return;

  if (!orders || orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="table-loading">No customer orders placed yet. Storefront purchases will appear here instantly.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders.map(order => {
    const dateFormatted = formatDateTime(order.createdAt);
    const customerName = order.customerName || order.user?.fullName || 'Customer';
    const customerEmail = order.customerEmail || order.user?.email || '—';
    const customerPhone = order.customerPhone || order.user?.phone || '—';
    const isPaid = order.payment?.status === 'PAID' || order.payment?.status === 'COMPLETED';
    const paymentLabel = formatPaymentLabel(order.payment?.method);

    const itemsSummary = order.items && order.items.length > 0
      ? order.items.map(it => `${it.quantity}x ${it.productTitle || 'Item'}`).join(', ')
      : 'Order Items';

    const statusOptions = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

    return `
      <tr id="order-row-${order.id}">
        <td>
          <div class="order-number">#${order.orderNumber}</div>
        </td>
        <td>
          <div class="order-date">${dateFormatted}</div>
        </td>
        <td>
          <div class="customer-name">${customerName}</div>
          <div class="customer-meta">${customerPhone} &bull; ${customerEmail}</div>
        </td>
        <td>
          <div class="order-items-summary" title="${itemsSummary}">${itemsSummary}</div>
        </td>
        <td>
          <div class="order-amount">₹${(order.totalInr || 0).toLocaleString('en-IN')}</div>
        </td>
        <td>
          <span class="status-pill ${isPaid ? 'status-pill--paid' : 'status-pill--pending'}">
            ${isPaid ? '● Paid' : '○ Pending'} (${paymentLabel})
          </span>
        </td>
        <td>
          <select class="status-select" onchange="updateOrderStatus('${order.id}', this.value)">
            ${statusOptions.map(st => `
              <option value="${st}" ${order.status === st ? 'selected' : ''}>${st}</option>
            `).join('')}
          </select>
        </td>
        <td style="text-align: right;">
          <button type="button" class="btn btn--secondary btn--sm" onclick="openOrderModal('${order.id}')">
            View
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterOrdersTable() {
  const searchTerm = (document.getElementById('orderSearchInput')?.value || '').toLowerCase().trim();
  const statusFilter = (document.getElementById('orderStatusFilter')?.value || '').trim();
  const paymentFilter = (document.getElementById('orderPaymentFilter')?.value || '').trim();

  const filtered = cachedOrders.filter(o => {
    const matchSearch = !searchTerm ||
      o.orderNumber.toLowerCase().includes(searchTerm) ||
      (o.customerName && o.customerName.toLowerCase().includes(searchTerm)) ||
      (o.customerEmail && o.customerEmail.toLowerCase().includes(searchTerm)) ||
      (o.customerPhone && o.customerPhone.includes(searchTerm));

    const matchStatus = !statusFilter || o.status === statusFilter;

    let matchPayment = true;
    if (paymentFilter) {
      const isPaid = o.payment?.status === 'PAID' || o.payment?.status === 'COMPLETED';
      if (paymentFilter === 'PAID') matchPayment = isPaid;
      if (paymentFilter === 'PENDING') matchPayment = !isPaid;
    }

    return matchSearch && matchStatus && matchPayment;
  });

  renderOrdersTable(filtered);
}

// Update Order Fulfillment Status
async function updateOrderStatus(orderId, newStatus) {
  try {
    await adminFetch(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    showToast(`Order status updated to ${newStatus}`, 'success');

    // Update in local cache
    const ord = cachedOrders.find(o => String(o.id) === String(orderId));
    if (ord) ord.status = newStatus;
    updateOrdersKPIs(cachedOrders);
  } catch (err) {
    showToast(`Failed to update status: ${err.message}`, 'error');
  }
}

// Order Details Modal
function openOrderModal(orderId) {
  const order = cachedOrders.find(o => String(o.id) === String(orderId));
  if (!order) return;

  const modal = document.getElementById('orderDetailsModal');
  const modalTitle = document.getElementById('orderModalTitle');
  const modalDate = document.getElementById('orderModalDate');
  const modalBody = document.getElementById('orderModalBody');

  if (!modal || !modalBody) return;

  modalTitle.textContent = `Order #${order.orderNumber}`;
  modalDate.textContent = `Placed on ${formatDateTime(order.createdAt)}`;

  const customerName = order.customerName || order.user?.fullName || 'Guest Customer';
  const customerEmail = order.customerEmail || order.user?.email || '—';
  const customerPhone = order.customerPhone || order.user?.phone || '—';
  const address = order.shippingAddress;
  const addressText = address
    ? `${address.line1}${address.line2 ? ', ' + address.line2 : ''}, ${address.city}, ${address.state} ${address.postalCode}`
    : 'Standard Delivery Address';

  const isPaid = order.payment?.status === 'PAID' || order.payment?.status === 'COMPLETED';

  modalBody.innerHTML = `
    <div class="order-detail-section">
      <div class="order-detail-heading">Customer Information</div>
      <div class="detail-row">
        <span>Full Name</span>
        <strong>${customerName}</strong>
      </div>
      <div class="detail-row">
        <span>Email Address</span>
        <strong>${customerEmail}</strong>
      </div>
      <div class="detail-row">
        <span>Phone Number</span>
        <strong>${customerPhone}</strong>
      </div>
      <div class="detail-row">
        <span>Delivery Address</span>
        <strong style="text-align: right; max-width: 65%;">${addressText}</strong>
      </div>
    </div>

    <div class="order-detail-section">
      <div class="order-detail-heading">Payment Information</div>
      <div class="detail-row">
        <span>Payment Method</span>
        <strong>${order.payment?.method || 'UPI / Google Pay'}</strong>
      </div>
      <div class="detail-row">
        <span>Payment Status</span>
        <strong style="color: ${isPaid ? '#059669' : '#D97706'};">${isPaid ? 'PAID & VERIFIED ✓' : 'PENDING'}</strong>
      </div>
      <div class="detail-row">
        <span>Total Paid</span>
        <strong style="font-size: 18px; color: #0F172A;">₹${(order.totalInr || 0).toLocaleString('en-IN')}</strong>
      </div>
    </div>

    <div class="order-detail-section" style="border-bottom: none;">
      <div class="order-detail-heading">Items Purchased</div>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${(order.items || []).map(item => `
          <div class="detail-row" style="background: #F8FAFC; padding: 10px 14px; border-radius: 8px; border: 1px solid #E2E8F0;">
            <span><strong>${item.quantity}x</strong> ${item.productTitle || 'Product'} (${item.packLabel || 'Standard Pack'})</span>
            <strong>₹${((item.totalCents || 0) / 100).toLocaleString('en-IN')}</strong>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  modal.style.display = 'flex';
}

function closeOrderModal() {
  const modal = document.getElementById('orderDetailsModal');
  if (modal) modal.style.display = 'none';
}

// ==========================================================================
// 3. SHIPMENTS & DELIVERY MANAGEMENT
// ==========================================================================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function loadShipmentsData() {
  const tbody = document.getElementById('shipmentsTbody');
  const refreshBtn = document.getElementById('refreshShipmentsBtn');

  if (refreshBtn) {
    const icon = refreshBtn.querySelector('.refresh-icon');
    if (icon) icon.classList.add('rotating');
  }

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">Loading live shipments from courier database...</td></tr>`;
  }

  try {
    const res = await adminFetch('/shipments');
    if (res.success && res.shipments) {
      cachedShipments = res.shipments;
      renderShipmentsTable(cachedShipments);
      updateShipmentsKPIs(cachedShipments);

      const countEl = document.getElementById('navShipmentsCount');
      if (countEl) {
        countEl.textContent = cachedShipments.length;
        countEl.style.display = cachedShipments.length > 0 ? 'inline-block' : 'none';
      }
    } else if (tbody) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-loading">No shipments created yet. Click "+ Dispatch Shipment" to assign a courier.</td></tr>`;
    }
  } catch (err) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-loading" style="color: #DC2626;">Error loading shipments: ${escapeHtml(err.message)}</td></tr>`;
    }
  } finally {
    if (refreshBtn) {
      const icon = refreshBtn.querySelector('.refresh-icon');
      if (icon) setTimeout(() => icon.classList.remove('rotating'), 500);
    }
  }
}

function updateShipmentsKPIs(shipments) {
  let readyCount = 0;
  let transitCount = 0;
  let ofdCount = 0;
  let deliveredCount = 0;

  shipments.forEach(s => {
    const st = (s.status || 'MANIFESTED').toUpperCase();
    if (st === 'MANIFESTED') readyCount++;
    else if (st === 'IN_TRANSIT' || st === 'SHIPPED') transitCount++;
    else if (st === 'OUT_FOR_DELIVERY') ofdCount++;
    else if (st === 'DELIVERED') deliveredCount++;
  });

  const readyEl = document.getElementById('kpiReadyShipments');
  const transitEl = document.getElementById('kpiTransitShipments');
  const ofdEl = document.getElementById('kpiOutForDelivery');
  const delEl = document.getElementById('kpiDeliveredShipments');

  if (readyEl) readyEl.textContent = readyCount;
  if (transitEl) transitEl.textContent = transitCount;
  if (ofdEl) ofdEl.textContent = ofdCount;
  if (delEl) delEl.textContent = deliveredCount;
}

function getShipmentStatusBadge(status) {
  const st = (status || 'MANIFESTED').toUpperCase();
  if (st === 'DELIVERED') {
    return `<span class="status-pill status-pill--delivered">✓ DELIVERED</span>`;
  }
  if (st === 'OUT_FOR_DELIVERY') {
    return `<span class="status-pill status-pill--ofd">● OUT FOR DELIVERY</span>`;
  }
  if (st === 'IN_TRANSIT' || st === 'SHIPPED') {
    return `<span class="status-pill status-pill--transit">● IN TRANSIT</span>`;
  }
  return `<span class="status-pill status-pill--manifested">○ MANIFESTED</span>`;
}

function renderShipmentsTable(shipments) {
  const tbody = document.getElementById('shipmentsTbody');
  if (!tbody) return;

  if (!shipments || shipments.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">No matching shipments found.</td></tr>`;
    return;
  }

  const trackingStatuses = [
    { value: 'MANIFESTED', label: 'MANIFESTED' },
    { value: 'IN_TRANSIT', label: 'IN TRANSIT' },
    { value: 'OUT_FOR_DELIVERY', label: 'OUT FOR DELIVERY' },
    { value: 'DELIVERED', label: 'DELIVERED' },
  ];

  tbody.innerHTML = shipments.map(s => {
    const dispatchedDate = s.shippedAt ? formatDateTime(s.shippedAt) : 'Pending Pickup';
    const currentStatus = (s.status === 'SHIPPED' ? 'IN_TRANSIT' : s.status) || 'MANIFESTED';

    return `
      <tr id="shipment-row-${escapeHtml(s.id)}">
        <td>
          <div class="tracking-number">${escapeHtml(s.trackingNumber)}</div>
          <div class="carrier-badge">${escapeHtml(s.carrier || 'Delhivery Express')}</div>
        </td>
        <td>
          <div class="order-number">#${escapeHtml(s.orderNumber)}</div>
          <div class="customer-meta">₹${Number(s.totalInr || 0).toLocaleString('en-IN')} • ${s.itemsCount || 1} item(s)</div>
        </td>
        <td>
          <div class="customer-name">${escapeHtml(s.customerName)}</div>
          <div class="customer-meta">${escapeHtml(s.destination)}</div>
        </td>
        <td>
          <div class="order-date">${escapeHtml(dispatchedDate)}</div>
        </td>
        <td>
          ${getShipmentStatusBadge(s.status)}
        </td>
        <td>
          <select class="status-select" onchange="updateShipmentStatus('${escapeHtml(s.id)}', this.value)">
            ${trackingStatuses.map(st => `
              <option value="${st.value}" ${currentStatus === st.value ? 'selected' : ''}>${st.label}</option>
            `).join('')}
          </select>
        </td>
        <td style="text-align: right;">
          <button type="button" class="btn btn--secondary btn--sm" onclick="openTrackingModal('${escapeHtml(s.id)}')">
            Track &amp; Label
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterShipmentsTable() {
  const searchTerm = (document.getElementById('shipmentSearchInput')?.value || '').toLowerCase().trim();
  const carrierFilter = (document.getElementById('carrierFilterSelect')?.value || '').toLowerCase().trim();
  const statusFilter = (document.getElementById('shipmentStatusFilter')?.value || '').trim();

  const filtered = cachedShipments.filter(s => {
    const matchSearch = !searchTerm ||
      (s.trackingNumber && s.trackingNumber.toLowerCase().includes(searchTerm)) ||
      (s.orderNumber && s.orderNumber.toLowerCase().includes(searchTerm)) ||
      (s.customerName && s.customerName.toLowerCase().includes(searchTerm)) ||
      (s.destination && s.destination.toLowerCase().includes(searchTerm));

    const matchCarrier = !carrierFilter ||
      (s.carrier && s.carrier.toLowerCase().replace(/\s+/g, '').includes(carrierFilter));

    const normalizedStatus = s.status === 'SHIPPED' ? 'IN_TRANSIT' : s.status;
    const matchStatus = !statusFilter || normalizedStatus === statusFilter || s.status === statusFilter;

    return matchSearch && matchCarrier && matchStatus;
  });

  renderShipmentsTable(filtered);
}

async function updateShipmentStatus(shipmentId, newStatus) {
  try {
    await adminFetch(`/shipments/${shipmentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    showToast(`Shipment tracking updated to ${newStatus.replace(/_/g, ' ')}`, 'success');
    await loadShipmentsData();
    loadOrdersData();
  } catch (err) {
    showToast(`Failed to update shipment: ${err.message}`, 'error');
  }
}

async function openDispatchModal() {
  const modal = document.getElementById('dispatchShipmentModal');
  const orderSelect = document.getElementById('dispatchOrderSelect');

  if (cachedOrders.length === 0) {
    await loadOrdersData();
  }

  if (orderSelect) {
    if (cachedOrders.length === 0) {
      orderSelect.innerHTML = `<option value="">No customer orders found</option>`;
    } else {
      orderSelect.innerHTML = cachedOrders.map(ord => {
        const cust = ord.customerName || ord.user?.fullName || 'Customer';
        return `<option value="${escapeHtml(ord.id)}">#${escapeHtml(ord.orderNumber)} — ${escapeHtml(cust)} (₹${Number(ord.totalInr || 0).toLocaleString('en-IN')})</option>`;
      }).join('');
    }
  }

  generateTrackingNumber();
  if (modal) modal.style.display = 'flex';
}

function closeDispatchModal() {
  const modal = document.getElementById('dispatchShipmentModal');
  if (modal) modal.style.display = 'none';
}

function getCarrierPrefix(carrierName) {
  const c = (carrierName || '').toLowerCase();
  if (c.includes('bluedart') || c.includes('blue dart')) return 'BLUEDART';
  if (c.includes('dtdc')) return 'DTDC';
  if (c.includes('india')) return 'SPEEDPOST';
  return 'DELHIVERY';
}

function generateTrackingNumber() {
  const carrier = document.getElementById('dispatchCarrier')?.value || 'Delhivery Express';
  const prefix = getCarrierPrefix(carrier);
  const rand = Math.floor(100000 + Math.random() * 900000);
  const input = document.getElementById('dispatchTrackingNumber');
  if (input) input.value = `${prefix}-NG-${rand}`;
}

function autoFillTrackingPrefix() {
  generateTrackingNumber();
}

async function handleCreateShipment(e) {
  e.preventDefault();

  const orderId = document.getElementById('dispatchOrderSelect')?.value;
  const carrier = document.getElementById('dispatchCarrier')?.value || 'Delhivery Express';
  const status = document.getElementById('dispatchStatus')?.value || 'IN_TRANSIT';
  const trackingNumber = document.getElementById('dispatchTrackingNumber')?.value.trim();

  if (!orderId) {
    showToast('Please select a customer order to dispatch.', 'error');
    return;
  }

  const saveBtn = document.getElementById('saveDispatchBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Dispatching...';
  }

  try {
    const res = await adminFetch('/shipments', {
      method: 'POST',
      body: JSON.stringify({ orderId, carrier, trackingNumber, status }),
    });
    showToast(res.message || `Shipment ${trackingNumber} dispatched!`, 'success');
    closeDispatchModal();
    await loadShipmentsData();
    loadOrdersData();
  } catch (err) {
    showToast(`Error dispatching shipment: ${err.message}`, 'error');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Confirm & Dispatch →';
    }
  }
}

function openTrackingModal(shipmentId) {
  const s = cachedShipments.find(item => String(item.id) === String(shipmentId));
  if (!s) return;

  const modal = document.getElementById('trackingDetailsModal');
  const titleEl = document.getElementById('trackingModalTitle');
  const subEl = document.getElementById('trackingModalSubtitle');
  const bodyEl = document.getElementById('trackingModalBody');

  if (!modal || !bodyEl) return;

  if (titleEl) titleEl.textContent = `AWB #${s.trackingNumber}`;
  if (subEl) subEl.textContent = `${s.carrier} • Order #${s.orderNumber}`;

  const st = (s.status || 'MANIFESTED').toUpperCase();
  const stepRank = st === 'DELIVERED' ? 4 : st === 'OUT_FOR_DELIVERY' ? 3 : (st === 'IN_TRANSIT' || st === 'SHIPPED') ? 2 : 1;

  const steps = [
    { rank: 1, title: 'Order Packed & Manifested', meta: `Nutty Girl Central Warehouse (WH-MUMBAI-01) • ${formatDateTime(s.createdAt)}` },
    { rank: 2, title: `Picked Up & In Transit (${s.carrier})`, meta: s.shippedAt ? `Dispatched ${formatDateTime(s.shippedAt)}` : 'Awaiting courier scan' },
    { rank: 3, title: 'Out for Delivery', meta: `Local Hub near ${s.destination}` },
    { rank: 4, title: 'Delivered to Customer', meta: s.deliveredAt ? `Signed & handed over ${formatDateTime(s.deliveredAt)}` : 'Pending delivery confirmation' },
  ];

  bodyEl.innerHTML = `
    <div class="order-detail-section">
      <div class="order-detail-heading">Live Courier Timeline</div>
      <div class="tracking-timeline">
        ${steps.map(step => {
          const stateClass = step.rank < stepRank ? 'completed' : step.rank === stepRank ? 'current' : '';
          return `
            <div class="timeline-step ${stateClass}">
              <div class="timeline-step-title">${escapeHtml(step.title)}</div>
              <div class="timeline-step-meta">${escapeHtml(step.meta)}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="shipping-label-card" id="printableShippingLabel">
      <div class="shipping-label-header">
        <div>
          <strong style="font-size: 16px;">NUTTY GIRL PANTRY</strong>
          <div style="font-size: 12px; color: #64748B;">Surface / Air Express Dispatch</div>
        </div>
        <span class="category-tag">${escapeHtml(s.carrier)}</span>
      </div>
      <div class="detail-row">
        <span>Ship To:</span>
        <strong>${escapeHtml(s.customerName)} (${escapeHtml(s.customerPhone)})</strong>
      </div>
      <div class="detail-row">
        <span>Destination:</span>
        <strong>${escapeHtml(s.destination)}</strong>
      </div>
      <div class="detail-row">
        <span>Order Ref:</span>
        <strong>#${escapeHtml(s.orderNumber)} (${s.itemsCount || 1} items • ₹${Number(s.totalInr || 0).toLocaleString('en-IN')})</strong>
      </div>
      <div class="barcode-bars">|||| ||| || ||||| ${escapeHtml(s.trackingNumber)} ||||| || ||||</div>
    </div>
  `;

  modal.style.display = 'flex';
}

function closeTrackingModal() {
  const modal = document.getElementById('trackingDetailsModal');
  if (modal) modal.style.display = 'none';
}

function printShippingLabel() {
  const labelEl = document.getElementById('printableShippingLabel');
  if (!labelEl) {
    window.print();
    return;
  }
  const win = window.open('', '_blank', 'width=640,height=520');
  if (!win) {
    window.print();
    return;
  }
  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Nutty Girl Shipping Label</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 24px; color: #0F172A; }
          .shipping-label-card { border: 2px solid #0F172A; border-radius: 10px; padding: 20px; max-width: 480px; margin: 0 auto; }
          .shipping-label-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #CBD5E1; padding-bottom: 12px; margin-bottom: 12px; }
          .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
          .barcode-bars { font-family: monospace; font-size: 14px; letter-spacing: 2px; font-weight: 700; text-align: center; padding: 10px; border: 1px solid #CBD5E1; margin-top: 14px; }
          .category-tag { font-size: 12px; font-weight: 700; padding: 4px 10px; border: 1px solid #0F172A; border-radius: 6px; }
        </style>
      </head>
      <body>${labelEl.outerHTML}<script>window.onload = () => { window.print(); }</script></body>
    </html>
  `);
  win.document.close();
}

// Helper: Indian Date Formatting
function formatDateTime(isoString) {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

// Global Exposes for inline HTML handlers
window.switchTab = switchTab;
window.saveVariant = saveVariant;
window.deleteProduct = deleteProduct;
window.updateOrderStatus = updateOrderStatus;
window.openAddProductModal = openAddProductModal;
window.closeAddProductModal = closeAddProductModal;
window.openOrderModal = openOrderModal;
window.closeOrderModal = closeOrderModal;
window.openDispatchModal = openDispatchModal;
window.closeDispatchModal = closeDispatchModal;
window.autoFillTrackingPrefix = autoFillTrackingPrefix;
window.generateTrackingNumber = generateTrackingNumber;
window.updateShipmentStatus = updateShipmentStatus;
window.openTrackingModal = openTrackingModal;
window.closeTrackingModal = closeTrackingModal;
window.printShippingLabel = printShippingLabel;

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // Auto authenticate silently
  if (!adminToken) {
    await autoAuthenticateAdmin();
  }

  // Tab navigation
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (tab) switchTab(tab);
    });
  });

  // Product filters
  document.getElementById('productSearchInput')?.addEventListener('input', filterProductsTable);
  document.getElementById('categoryFilterSelect')?.addEventListener('change', filterProductsTable);
  document.getElementById('stockFilterSelect')?.addEventListener('change', filterProductsTable);
  document.getElementById('refreshProductsBtn')?.addEventListener('click', loadProductsData);
  document.getElementById('addProductForm')?.addEventListener('submit', handleCreateProduct);

  // Order filters
  document.getElementById('orderSearchInput')?.addEventListener('input', filterOrdersTable);
  document.getElementById('orderStatusFilter')?.addEventListener('change', filterOrdersTable);
  document.getElementById('orderPaymentFilter')?.addEventListener('change', filterOrdersTable);
  document.getElementById('refreshOrdersBtn')?.addEventListener('click', loadOrdersData);

  // Shipment filters & form
  document.getElementById('shipmentSearchInput')?.addEventListener('input', filterShipmentsTable);
  document.getElementById('carrierFilterSelect')?.addEventListener('change', filterShipmentsTable);
  document.getElementById('shipmentStatusFilter')?.addEventListener('change', filterShipmentsTable);
  document.getElementById('refreshShipmentsBtn')?.addEventListener('click', loadShipmentsData);
  document.getElementById('dispatchShipmentForm')?.addEventListener('submit', handleCreateShipment);

  // Quick image selection pills
  document.querySelectorAll('.img-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.img-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const imgPath = btn.dataset.img;
      const imgInput = document.getElementById('newProdImage');
      if (imgPath && imgInput) imgInput.value = imgPath;
    });
  });

  // Load Products & Stock tab initially
  loadProductsData();
  // Pre-load orders & shipments for badge counts and KPI cards
  loadOrdersData();
  loadShipmentsData();
});
