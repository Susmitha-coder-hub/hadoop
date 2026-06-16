import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wareiqApi } from '../../services/wareiqApi';
import { getProductStockStatus } from '../../utils/productStatus';

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const [products, orders] = await Promise.all([
        wareiqApi.products(),
        wareiqApi.orders(),
      ]);
      const dispatchedOrders = orders.filter((order) => order.status === 'Dispatched').length;
      const activeOrders = orders.filter((order) => !['Dispatched', 'Cancelled'].includes(order.status)).length;
      const flowValues = products.slice(0, 7).map((product) => Math.min(100, Math.max(8, Number(product.quantity || 0))));
      return {
        totalStock: products.reduce((sum, product) => sum + Number(product.quantity || 0), 0),
        activeOrders,
        lowStockItems: products.filter((product) => getProductStockStatus(product) === 'Low Stock').length,
        pendingReports: orders.filter((order) => ['Pending', 'Picking', 'Packed'].includes(order.status)).length,
        inventoryFlow: flowValues.length ? flowValues : [0],
        processedPercent: orders.length ? Math.round((dispatchedOrders / orders.length) * 100) : 0,
        recentActivity: orders.slice(0, 4).map((order) => ({
          id: order.apiId,
          type: 'order',
          customer: order.customer,
          status: order.status,
          amount: order.value,
          message: `Order ${order.id} is ${order.status}`,
          time: order.createdAt,
        })),
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || err.message);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: null,
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;
