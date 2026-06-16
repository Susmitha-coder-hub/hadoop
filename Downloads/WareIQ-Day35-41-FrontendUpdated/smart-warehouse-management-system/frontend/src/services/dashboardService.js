import { wareiqApi } from './wareiqApi';
import { getProductStockStatus } from '../utils/productStatus';

/**
 * Dashboard API Service
 */
export const dashboardService = {
  getStats: async () => {
    const [products, orders] = await Promise.all([
      wareiqApi.products(),
      wareiqApi.orders(),
    ]);
    return {
      totalStock: products.reduce((sum, product) => sum + Number(product.quantity || 0), 0),
      activeOrders: orders.filter((order) => !['Dispatched', 'Cancelled'].includes(order.status)).length,
      lowStockItems: products.filter((product) => getProductStockStatus(product) === 'Low Stock').length,
      pendingReports: orders.filter((order) => ['Pending', 'Picking', 'Packed'].includes(order.status)).length,
    };
  },

  getRecentActivity: async () => {
    const orders = await wareiqApi.orders();
    return orders.slice(0, 5).map((order) => ({
      id: order.apiId,
      type: 'order',
      message: `Order ${order.id} is ${order.status}`,
      time: order.createdAt,
    }));
  }
};

export default dashboardService;
