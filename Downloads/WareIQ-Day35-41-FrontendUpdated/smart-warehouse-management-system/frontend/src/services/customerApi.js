/**
 * customerApi.js
 * All customer portal API calls — maps 1:1 to the Django backend routes:
 *
 *  GET/PATCH  /api/customer/portal/profile/
 *  GET        /api/customer/portal/catalogue/
 *  GET/POST   /api/customer/portal/cart/
 *  POST       /api/customer/portal/cart/{id}/   (update quantity)
 *  DELETE     /api/customer/portal/cart/{id}/   (remove item)
 *  GET        /api/customer/portal/orders/
 *  POST       /api/customer/portal/orders/      (place order)
 *  GET        /api/customer/portal/orders/{id}/
 *  GET        /api/customer/portal/invoices/
 *  GET        /api/customer/portal/invoices/{id}/
 *  GET        /api/customer/portal/returns/
 *  POST       /api/customer/portal/returns/     (submit return)
 *  GET        /api/customer/portal/returns/{id}/
 */
import api from './api'; // existing axios wrapper

const customerApi = {
  // ── PROFILE ──────────────────────────────────────────────────────────────
  getProfile: () => api.get('/customer/portal/profile/').then(r => r.data),
  updateProfile: (data) => api.patch('/customer/portal/profile/', data).then(r => r.data),

  // ── CATALOGUE ────────────────────────────────────────────────────────────
  getCatalogue: () => api.get('/customer/portal/catalogue/').then(r => r.data),

  // ── CART ─────────────────────────────────────────────────────────────────
  getCart: () => api.get('/customer/portal/cart/').then(r => r.data),
  addToCart: (product_id, quantity) =>
    api.post('/customer/portal/cart/', { product_id, quantity }).then(r => r.data),
  updateCartItem: (id, quantity) =>
    api.patch(`/customer/portal/cart/${id}/`, { quantity }).then(r => r.data),
  removeCartItem: (id) =>
    api.delete(`/customer/portal/cart/${id}/`).then(r => r.data),

  // ── ORDERS ───────────────────────────────────────────────────────────────
  getOrders: () => api.get('/customer/portal/orders/').then(r => r.data),
  getOrder: (id) => api.get(`/customer/portal/orders/${id}/`).then(r => r.data),
  placeOrder: (data) => api.post('/customer/portal/orders/', data).then(r => r.data),

  // ── INVOICES ─────────────────────────────────────────────────────────────
  getInvoices: () => api.get('/customer/portal/invoices/').then(r => r.data),
  getInvoice: (id) => api.get(`/customer/portal/invoices/${id}/`).then(r => r.data),

  // ── RETURNS ──────────────────────────────────────────────────────────────
  getReturns: () => api.get('/customer/portal/returns/').then(r => r.data),
  getReturn: (id) => api.get(`/customer/portal/returns/${id}/`).then(r => r.data),
  submitReturn: (data) => api.post('/customer/portal/returns/', data).then(r => r.data),
};

export default customerApi;
