/**
 * wareiqApi.js
 * Central service layer — wraps all Django REST endpoints.
 * Import: import { wareiqApi } from '@/services/wareiqApi';
 */
import api from './api';

export const wareiqApi = {
  // ─── AUTH ──────────────────────────────────────────────────────────────────

  login: async (credentials) => {
    const res = await api.post('/auth/login/', credentials);
    const { user, access, refresh } = res.data;
    return {
      user,
      token: access,
      refresh,
      role: user?.role || null,
    };
  },

  register: async (userData) => {
    const res = await api.post('/auth/register/', userData);
    const { user, access, refresh } = res.data;
    return {
      user,
      token: access,
      refresh,
      role: user?.role || null,
    };
  },

  settingsSnapshot: async () => {
    const res = await api.get('/settings/');
    return res.data;
  },

  // ─── ORDERS ────────────────────────────────────────────────────────────────

  orders: async (statusFilter = null) => {
    const params = statusFilter && statusFilter !== 'All' ? { status: statusFilter } : {};
    const res = await api.get('/orders/', { params });
    return res.data;
  },
  /** POST /auth/login/ */
  login: async (credentials) => {
    const res = await api.post('/auth/login/', credentials);
    return {
      ...res.data,
      token: res.data.access,
      role: res.data.user?.role || null,
    };
  },

  /** POST /auth/register/ */
  register: async (data) => {
    const res = await api.post('/auth/register/', data);
    return {
      ...res.data,
      token: res.data.access,
      role: res.data.user?.role || null,
    };
  },

  /** GET /api/orders/:id/ */
  orderById: async (id) => {
    const res = await api.get(`/orders/${id}/`);
    return res.data;
  },

  createOrder: async (data) => {
    const res = await api.post('/orders/', data);
    return res.data;
  },

  updateOrder: async (id, data) => {
    const res = await api.patch(`/orders/${id}/`, data);
    return res.data;
  },

  updateOrderStatus: async (id, newStatus) => {
    const res = await api.patch(`/orders/${id}/status/`, { status: newStatus });
    return res.data;
  },

  deleteOrder: async (id) => {
    await api.delete(`/orders/${id}/`);
  },

  orderPicklist: async (id) => {
    const res = await api.get(`/orders/${id}/picklist/`);
    return res.data;
  },

  // ─── DISPATCH ──────────────────────────────────────────────────────────────

  confirmDispatch: async (data) => {
    const res = await api.post('/dispatch/', data);
    return res.data;
  },

  // ─── PRODUCTS ──────────────────────────────────────────────────────────────

  products: async () => {
    const res = await api.get('/products/');
    return res.data;
  },

  productById: async (id) => {
    const res = await api.get(`/products/${id}/`);
    return res.data;
  },

  createProduct: async (data) => {
    const res = await api.post('/products/', data);
    return res.data;
  },

  updateProduct: async (product, data) => {
    const id = typeof product === 'object' ? product.id : product;
    const res = await api.patch(`/products/${id}/`, data);
    return res.data;
  },

  deleteProduct: async (product) => {
    const id = typeof product === 'object' ? product.id : product;
    await api.delete(`/products/${id}/`);
  },

  // ─── BARCODE ───────────────────────────────────────────────────────────────

  barcodeLookup: async (barcode) => {
    const res = await api.get(`/products/barcode/${barcode}/`);
    return res.data;
  },

  confirmBarcodePick: async (barcode, orderId = null) => {
    const payload = { confirm_pick: true };
    if (orderId) payload.order_id = Number(orderId);
    const res = await api.post(`/products/barcode/${barcode}/`, payload);
    return res.data;
  },

  // ─── SUPPLIERS ─────────────────────────────────────────────────────────────

  suppliers: async () => {
    const res = await api.get('/suppliers/');
    return res.data;
  },

  // ─── INVOICES ──────────────────────────────────────────────────────────────

  invoices: async () => {
    const res = await api.get('/invoices/');
    return res.data;
  },

  // ─── DISPATCH RECORDS ──────────────────────────────────────────────────────

  dispatchRecords: async () => {
    const res = await api.get('/dispatch-records/');
    return res.data;
  },

  // ─── STOCK ─────────────────────────────────────────────────────────────────

  stockIn: async (productIdOrObj, quantity, note = '') => {
    let payload;
    if (typeof productIdOrObj === 'object') {
      const { productId, product_id, quantity: qty, note: n = '' } = productIdOrObj;
      payload = { product_id: productId ?? product_id, quantity: qty, note: n };
    } else {
      payload = { product_id: productIdOrObj, quantity, note };
    }
    const res = await api.post('/stock/in/', payload);
    return res.data;
  },

  stockOut: async (productIdOrObj, quantity, note = '') => {
    let payload;
    if (typeof productIdOrObj === 'object') {
      const { productId, product_id, quantity: qty, note: n = '' } = productIdOrObj;
      payload = { product_id: productId ?? product_id, quantity: qty, note: n };
    } else {
      payload = { product_id: productIdOrObj, quantity, note };
    }
    const res = await api.post('/stock/out/', payload);
    return res.data;
  },

  barcodeLookup: async (barcode) => {
    const res = await api.get(`/products/barcode/${encodeURIComponent(barcode)}/`);
    return res.data;
  },

  confirmBarcodePick: async (barcode, orderId = null) => {
    const res = await api.post(`/products/barcode/${encodeURIComponent(barcode)}/`, {
      confirm_pick: true,
      order_id: orderId || null,
    });
    return res.data;
  },

  createScannerSession: async (data) => {
    const res = await api.post('/scanner-sessions/', data);
    return res.data;
  },

  updateScannerSession: async (sessionKey, data) => {
    const res = await api.patch(`/scanner-sessions/${encodeURIComponent(sessionKey)}/`, data);
    return res.data;
  },

  revokeActiveScannerSessions: async () => {
    const res = await api.post('/scanner-sessions/revoke-active/');
    return res.data;
  },

  mobileScannerScan: async ({ sessionKey, secret, barcode }) => {
    const res = await api.post(`/scanner-sessions/${encodeURIComponent(sessionKey)}/mobile-scan/`, {
      secret,
      barcode,
    });
    return res.data;
  },

  // ─── PURCHASE ORDERS ───────────────────────────────────────────────────────

  purchaseOrders: async () => {
    const res = await api.get('/purchase-orders/');
    return res.data;
  },

  // ─── RETURNS ───────────────────────────────────────────────────────────────

  returns: async () => {
    const res = await api.get('/returns/');
    return res.data;
  },

  // ─── FORECASTS ─────────────────────────────────────────────────────────────

  demandForecast: async () => {
    const res = await api.get('/forecast/demand/');
    return res.data;
  },

  stockoutCalendar: async () => {
    const res = await api.get('/forecast/stockout-calendar/');
    return res.data;
  },

  // ─── SMART FEATURES ────────────────────────────────────────────────────────

  deadStock: async (threshold = null) => {
    const params = threshold ? { threshold } : {};
    const res = await api.get('/inventory/dead-stock/', { params });
    return res.data;
  },

  orderBatches: async (maxPerBatch = 5) => {
    const res = await api.get('/orders/batches/', { params: { max_per_batch: maxPerBatch } });
    return res.data;
  },

  binSuggestion: async (productId, quantity = 1) => {
    const res = await api.get(`/products/${productId}/bin-suggestion/`, { params: { quantity } });
    return res.data;
  },

  // ─── CSV EXPORTS ───────────────────────────────────────────────────────────

  downloadCsv: async (endpoint, filename) => {
    const res = await api.get(endpoint, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // ─── SCANNER SESSIONS ──────────────────────────────────────────────────────

  createScannerSession: async (modeOrObj, quantity, orderId = null) => {
    let mode, qty, oid;
    if (typeof modeOrObj === 'object') {
      ({ mode, quantity: qty, orderId: oid } = modeOrObj);
    } else {
      mode = modeOrObj; qty = quantity; oid = orderId;
    }
    const payload = { mode, quantity: qty };
    if (oid && oid !== "") payload.order_id = Number(oid);
    const res = await api.post('/scanner-sessions/', payload);
    return res.data;
  },

  getScannerSession: async (sessionKey) => {
    const res = await api.get(`/scanner-sessions/${sessionKey}/`);
    return res.data;
  },

  updateScannerSession: async (sessionKey, data) => {
    const payload = { ...data };
    if ('orderId' in payload) {
      if (payload.orderId && payload.orderId !== "") {
        payload.order_id = Number(payload.orderId);
      }
      delete payload.orderId;
    }
    if ('order_id' in payload && (!payload.order_id || payload.order_id === "")) {
      delete payload.order_id;
    }
    const res = await api.patch(`/scanner-sessions/${sessionKey}/`, payload);
    return res.data;
  },

  revokeActiveScannerSessions: async () => {
    const res = await api.post('/scanner-sessions/revoke-active/');
    return res.data;
  },

  mobileScannerScan: async (sessionKeyOrObj, secret, barcode) => {
    let sk, sec, bc;
    if (typeof sessionKeyOrObj === 'object') {
      ({ sessionKey: sk, secret: sec, barcode: bc } = sessionKeyOrObj);
    } else {
      sk = sessionKeyOrObj; sec = secret; bc = barcode;
    }
    const res = await api.post(`/scanner-sessions/${sk}/mobile-scan/`, { secret: sec, barcode: bc });
    return res.data;
  },
};
