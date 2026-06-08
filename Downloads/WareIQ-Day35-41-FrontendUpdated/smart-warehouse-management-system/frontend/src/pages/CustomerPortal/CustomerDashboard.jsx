import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Package,
  FileText,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import customerApi from '../../services/customerApi';

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link
    to={to}
    className="bg-surface border border-border rounded-2xl p-6 flex items-center gap-5
      hover:shadow-soft hover:border-primary/30 transition-all duration-200 group"
  >
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={26} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-text-secondary font-medium">{label}</p>
      <p className="text-3xl font-bold text-text-primary mt-0.5">{value ?? '—'}</p>
    </div>
    <ArrowRight
      size={18}
      className="text-text-secondary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200"
    />
  </Link>
);

const OrderRow = ({ order }) => {
  const statusColor = {
    Pending:    'bg-warning/10 text-warning',
    Processing: 'bg-primary/10 text-primary',
    Shipped:    'bg-blue-100 text-blue-700',
    Delivered:  'bg-success/10 text-success',
    Cancelled:  'bg-danger/10 text-danger',
  };
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-semibold text-text-primary">{order.order_number}</p>
        <p className="text-xs text-text-secondary mt-0.5">
          {new Date(order.created_at).toLocaleDateString()}
        </p>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>
        {order.status}
      </span>
    </div>
  );
};

const CustomerDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [stats, setStats]   = useState({ cart: null, orders: null, invoices: null, returns: null });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [cart, orders, invoices, returns] = await Promise.all([
          customerApi.getCart().catch(() => null),
          customerApi.getOrders().catch(() => []),
          customerApi.getInvoices().catch(() => []),
          customerApi.getReturns().catch(() => []),
        ]);
        setStats({
          cart:     cart?.total_items ?? 0,
          orders:   Array.isArray(orders) ? orders.length : orders?.count ?? 0,
          invoices: Array.isArray(invoices) ? invoices.length : invoices?.count ?? 0,
          returns:  Array.isArray(returns) ? returns.length : returns?.count ?? 0,
        });
        const orderList = Array.isArray(orders) ? orders : orders?.results ?? [];
        setRecent(orderList.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-text-secondary mt-1">Here's an overview of your account activity.</p>
        </div>
        <Link
          to="/customer/catalogue"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white
            rounded-xl font-semibold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
        >
          <ShoppingCart size={18} />
          Browse Catalogue
        </Link>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl p-6 h-28 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={ShoppingCart} label="Items in Cart"  value={stats.cart}     color="bg-primary/10 text-primary"  to="/customer/cart" />
          <StatCard icon={Package}      label="Total Orders"   value={stats.orders}   color="bg-blue-100 text-blue-600"   to="/customer/orders" />
          <StatCard icon={FileText}     label="Invoices"       value={stats.invoices} color="bg-success/10 text-success"  to="/customer/invoices" />
          <StatCard icon={RotateCcw}    label="Return Requests" value={stats.returns} color="bg-warning/10 text-warning"  to="/customer/returns" />
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            <h3 className="text-base font-bold text-text-primary">Recent Orders</h3>
          </div>
          <Link to="/customer/orders" className="text-sm text-primary font-semibold hover:underline flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-background rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p>No orders yet. Start shopping!</p>
              <Link to="/customer/catalogue" className="text-primary font-semibold hover:underline mt-2 inline-block">
                Browse Catalogue →
              </Link>
            </div>
          ) : (
            <div>{recent.map(o => <OrderRow key={o.id} order={o} />)}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
