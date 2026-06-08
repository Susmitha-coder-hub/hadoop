import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Eye,
  Package,
  Search,
  ChevronDown,
  ChevronUp,
  Calendar,
  Hash,
  Loader2,
} from 'lucide-react';
import supplierApi from '../../services/supplierApi';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  Draft:               'bg-gray-100 text-gray-600 border-gray-200',
  Sent:                'bg-blue-50 text-blue-700 border-blue-200',
  Accepted:            'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected:            'bg-red-50 text-red-700 border-red-200',
  Packed:              'bg-yellow-50 text-yellow-700 border-yellow-200',
  Shipped:             'bg-teal-50 text-teal-700 border-teal-200',
  'Partially Received':'bg-orange-50 text-orange-700 border-orange-200',
  Received:            'bg-green-50 text-green-700 border-green-200',
  Cancelled:           'bg-red-50 text-red-700 border-red-200',
};

const STATUS_FILTERS = ['All', 'Sent', 'Accepted', 'Packed', 'Shipped', 'Received', 'Rejected', 'Cancelled'];

const PODetailRow = ({ item }) => (
  <div className="flex items-center justify-between py-2 border-b border-border last:border-0 text-sm">
    <div>
      <p className="font-medium text-text-primary">{item.product_name || item.product}</p>
      <p className="text-xs text-text-secondary mt-0.5">SKU: {item.sku || '—'}</p>
    </div>
    <div className="text-right">
      <p className="font-semibold text-text-primary">Qty: {item.quantity}</p>
      {item.unit_price && (
        <p className="text-xs text-text-secondary">₹{Number(item.unit_price).toLocaleString()}</p>
      )}
    </div>
  </div>
);

const POCard = ({ po, onAccept, onReject, actionLoading }) => {
  const [expanded, setExpanded] = useState(false);
  const canAct = po.status === 'Sent';

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden hover:shadow-soft transition-all duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-text-primary">{po.order_number}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[po.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                {po.status}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                Created: {new Date(po.created_at).toLocaleDateString()}
              </span>
              {po.wanted_date && (
                <span className="flex items-center gap-1">
                  <Hash size={12} />
                  Wanted: {new Date(po.wanted_date).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canAct && (
              <>
                <button
                  onClick={() => onAccept(po.id)}
                  disabled={actionLoading === po.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 text-success border border-success/20
                    hover:bg-success hover:text-white transition-all duration-200 text-xs font-semibold disabled:opacity-60"
                >
                  {actionLoading === po.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />}
                  Accept
                </button>
                <button
                  onClick={() => onReject(po.id)}
                  disabled={actionLoading === po.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 text-danger border border-danger/20
                    hover:bg-danger hover:text-white transition-all duration-200 text-xs font-semibold disabled:opacity-60"
                >
                  <XCircle size={13} />
                  Reject
                </button>
              </>
            )}
            <button
              onClick={() => setExpanded(e => !e)}
              className="p-1.5 rounded-lg hover:bg-border/50 text-text-secondary transition-colors"
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">Order Items</p>
            {po.items && po.items.length > 0 ? (
              po.items.map((item, i) => <PODetailRow key={i} item={item} />)
            ) : (
              <p className="text-sm text-text-secondary">No items listed.</p>
            )}
            {po.delivery_address && (
              <div className="mt-3 p-3 bg-background rounded-lg border border-border">
                <p className="text-xs font-semibold text-text-secondary mb-1">Delivery Address</p>
                <p className="text-sm text-text-primary">{po.delivery_address}</p>
              </div>
            )}
            {['Accepted', 'Packed', 'Shipped'].includes(po.status) && (
              <Link
                to={`/supplier/orders/${po.id}/shipments/new`}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold
                  hover:bg-primary-hover transition-colors"
              >
                <Package size={14} />
                Create Shipment
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const SupplierOrdersPage = () => {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('All');
  const [actionLoading, setActionLoading] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await supplierApi.getPurchaseOrders();
      setOrders(Array.isArray(data) ? data : data?.results ?? []);
    } catch {
      toast.error('Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAccept = async (id) => {
    setActionLoading(id);
    try {
      await supplierApi.acceptPurchaseOrder(id);
      toast.success('Purchase order accepted');
      load();
    } catch {
      toast.error('Failed to accept order');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this purchase order?')) return;
    setActionLoading(id);
    try {
      await supplierApi.rejectPurchaseOrder(id, 'Rejected by supplier');
      toast.success('Purchase order rejected');
      load();
    } catch {
      toast.error('Failed to reject order');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = orders.filter(po => {
    const matchStatus = filter === 'All' || po.status === filter;
    const matchSearch = !search || po.order_number?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Purchase Orders</h1>
        <p className="text-sm text-text-secondary mt-1">Manage and respond to purchase orders assigned to you.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            placeholder="Search by order number…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-surface text-sm text-text-primary
              focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200
                ${filter === s
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface text-text-secondary border-border hover:border-primary hover:text-primary'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <Package size={40} className="mx-auto text-border mb-3" />
          <p className="text-text-secondary font-medium">No purchase orders found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(po => (
            <POCard
              key={po.id}
              po={po}
              onAccept={handleAccept}
              onReject={handleReject}
              actionLoading={actionLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SupplierOrdersPage;
