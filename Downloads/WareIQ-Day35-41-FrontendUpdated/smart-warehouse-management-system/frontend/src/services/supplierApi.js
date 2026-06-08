import axiosInstance from '../api/axiosInstance';

const supplierApi = {
  // Profile
  getProfile: () =>
    axiosInstance.get('/api/supplier/portal/profile/').then(r => r.data),

  // Purchase Orders
  getPurchaseOrders: () =>
    axiosInstance.get('/api/supplier/portal/purchase-orders/').then(r => r.data),

  getPurchaseOrder: (id) =>
    axiosInstance.get(`/api/supplier/portal/purchase-orders/${id}/`).then(r => r.data),

  acceptPurchaseOrder: (id) =>
    axiosInstance.post(`/api/supplier/portal/purchase-orders/${id}/accept/`).then(r => r.data),

  rejectPurchaseOrder: (id, reason) =>
    axiosInstance.post(`/api/supplier/portal/purchase-orders/${id}/reject/`, { reason }).then(r => r.data),

  // Shipments
  getShipments: () =>
    axiosInstance.get('/api/supplier/portal/shipments/').then(r => r.data),

  getShipment: (shipmentCode) =>
    axiosInstance.get(`/api/supplier/portal/shipments/${shipmentCode}/`).then(r => r.data),

  createShipment: (poId, data) =>
    axiosInstance.post(`/api/supplier/portal/purchase-orders/${poId}/shipments/`, data).then(r => r.data),

  dispatchShipment: (shipmentCode, data) =>
    axiosInstance.patch(`/api/supplier/portal/shipments/${shipmentCode}/dispatch/`, data).then(r => r.data),

  // Performance
  getPerformance: () =>
    axiosInstance.get('/api/supplier/portal/performance/').then(r => r.data),
};

export default supplierApi;
