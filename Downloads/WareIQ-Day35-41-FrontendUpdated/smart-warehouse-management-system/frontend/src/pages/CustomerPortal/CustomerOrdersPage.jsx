/**
 * CustomerOrdersPage
 * GET /api/customer/portal/orders/       → list of customer orders
 * GET /api/customer/portal/orders/{id}/  → order detail
 *
 * Order fields: id, order_number, status, created_at, customer_name,
 *   shipping_address, items[], customer_email, customer_display_name
 *
 * CustomerOrderItemSerializer:
 *   id, product, product_name, product_sku, quantity, unit_price, line_total
 */
import React, { useEffect, useState } from 'react';
import { Package, ChevronRight, X, MapPin, Calendar, Hash } from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  Pending:    'bg-warning/10 text-warning border-warning/20',
  Processing: 'bg-primary/10 text-primary border-primary/20',
  Shipped:    'bg-blue-100 text-blue-700 border-blue-200',
  Delivered:  'bg-success/10 text-success border-success/20',
  Cancelled:  'bg-danger/10 text-danger border-danger/20',
};

const StatusBadge = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
    {status}
  </span>
);

const OrderDetailModal = ({ order, onClose }) => {
  if (!order) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-glass w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-text-primary text-lg">{order.order_number}</h2>
            <p className="text-sm text-text-secondary">Order Detail</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-background transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Calendar size={14} className="text-primary" />
              <div>
                <p className="text-text-secondary text-xs">Order Date</p>
                <p className="font-semibold text-text-primary">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            {order.shipping_address && (
              <div className="flex items-start gap-2 text-sm">
                <MapPin size={14} className="text-primary mt-0.5" />
                <div>
                  <p className="text-text-secondary text-xs">Shipping To</p>
                  <p className="font-semibold text-text-primary text-xs leading-relaxed">{order.shipping_address}</p>
                </div>
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <h3 className="font-bold text-text-primary mb-3 flex items-center gap-2">
              <Package size={16} className="text-primary" />
              Order Items
            </h3>
            <div className="bg-background rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="text-left px-4 py-3 text-text-secondary font-semibold text-xs uppercase tracking-wide">Product</th>
                    <th className="text-right px-4 py-3 text-text-secondary font-semibold text-xs uppercase tracking-wide">Qty</th>
                    <th className="text-right px-4 py-3 text-text-secondary font-semibold text-xs uppercase tracking-wide">Price</th>
                    <th className="text-right px-4 py-3 text-text-secondary font-semibold text-xs uppercase tracking-wide">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map(item => (
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-text-primary">{item.product_name}</p>
                        <p className="text-xs text-text-secondary font-mono">{item.product_sku}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-text-primary">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-text-secondary">
                        ₹{Number(item.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-text-primary">
                        ₹{Number(item.line_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CustomerOrdersPage = () => {
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [detailLoading, setDL]      = useState(false);
  const [statusFilter, setStatus]   = useState('All');

  useEffect(() => {
    customerApi.getOrders()
      .then(data => setOrders(Array.isArray(data) ? data : data.results ?? []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const handleView = async (id) => {
    setDL(true);
    try {
      const detail = await customerApi.getOrder(id);
      setSelected(detail);
    } catch {
      toast.error('Failed to load order detail');
    } finally {
      setDL(false);
    }
  };

  const statuses = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const filtered = statusFilter === 'All' ? orders : orders.filter(o => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">My Orders</h1>
        <p className="text-text-secondary mt-1">Track and view all your orders.</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors
              ${statusFilter === s
                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                : 'bg-surface text-text-secondary border-border hover:border-primary/50'}`}
          >
            {s}
            {s !== 'All' && (
              <span className="ml-1.5 text-xs opacity-70">
                ({orders.filter(o => o.status === s).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-background rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-text-secondary">
            <Package size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No orders found</p>
            {statusFilter !== 'All' && (
              <button onClick={() => setStatus('All')} className="mt-2 text-primary font-semibold hover:underline text-sm">
                Clear filter
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Order #</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Date</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Items</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} className="border-b border-border last:border-0 hover:bg-background/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Hash size={13} className="text-primary" />
                        <span className="font-semibold text-text-primary font-mono text-xs">{order.order_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-text-secondary">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-text-secondary">
                      {order.items?.length ?? '—'} item{(order.items?.length ?? 0) !== 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleView(order.id)}
                        disabled={detailLoading}
                        className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline
                          disabled:opacity-50 disabled:pointer-events-none"
                      >
                        View <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && <OrderDetailModal order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default CustomerOrdersPage;
