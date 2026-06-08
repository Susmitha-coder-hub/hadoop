/**
 * CustomerReturnsPage
 * GET  /api/customer/portal/returns/       → list return requests
 * GET  /api/customer/portal/returns/{id}/  → detail
 * POST /api/customer/portal/returns/       → submit return
 *
 * CustomerReturnRequestSerializer fields:
 *   id, return_number, order, order_number, product, product_name,
 *   product_sku, quantity, reason, status, manager_note,
 *   created_at, updated_at, resolved_at
 *
 * CustomerReturnCreateSerializer:
 *   order_id (int), product_id (int), quantity (int ≥ 1), reason (str)
 */
import React, { useEffect, useState } from 'react';
import { RotateCcw, Plus, X, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  Requested:  'bg-warning/10 text-warning border-warning/20',
  Approved:   'bg-primary/10 text-primary border-primary/20',
  Rejected:   'bg-danger/10 text-danger border-danger/20',
  Received:   'bg-blue-100 text-blue-700 border-blue-200',
  Restocked:  'bg-success/10 text-success border-success/20',
  Closed:     'bg-gray-100 text-gray-500 border-gray-200',
};

const STATUS_ICONS = {
  Requested:  Clock,
  Approved:   CheckCircle,
  Rejected:   X,
  Received:   CheckCircle,
  Restocked:  CheckCircle,
  Closed:     CheckCircle,
};

const ReturnDetailModal = ({ ret, onClose }) => {
  if (!ret) return null;
  const statusCls = STATUS_STYLES[ret.status] || 'bg-gray-100 text-gray-600 border-gray-200';
  const Icon = STATUS_ICONS[ret.status] || Clock;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-glass w-full max-w-lg animate-in slide-in-from-bottom-4 duration-300">
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="font-bold text-text-primary text-lg">{ret.return_number}</h2>
            <p className="text-xs text-text-secondary">Return Request Detail</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${statusCls}`}>
              <Icon size={11} />{ret.status}
            </span>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-background transition-colors"><X size={18} /></button>
          </div>
        </div>
        <div className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-text-secondary text-xs mb-1">Order #</p><p className="font-semibold font-mono text-text-primary">{ret.order_number}</p></div>
            <div><p className="text-text-secondary text-xs mb-1">Submitted</p><p className="font-semibold text-text-primary">{new Date(ret.created_at).toLocaleDateString()}</p></div>
            <div><p className="text-text-secondary text-xs mb-1">Product</p><p className="font-semibold text-text-primary">{ret.product_name}</p><p className="text-xs font-mono text-text-secondary">{ret.product_sku}</p></div>
            <div><p className="text-text-secondary text-xs mb-1">Quantity</p><p className="font-semibold text-text-primary">{ret.quantity}</p></div>
          </div>
          <div className="bg-background rounded-xl border border-border p-4">
            <p className="text-text-secondary text-xs mb-1">Return Reason</p>
            <p className="text-text-primary">{ret.reason}</p>
          </div>
          {ret.manager_note && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
              <p className="text-primary text-xs font-semibold mb-1">Manager Note</p>
              <p className="text-text-primary">{ret.manager_note}</p>
            </div>
          )}
          {ret.resolved_at && (
            <p className="text-xs text-text-secondary">Resolved: {new Date(ret.resolved_at).toLocaleDateString()}</p>
          )}
        </div>
      </div>
    </div>
  );
};

const SubmitReturnModal = ({ orders, onClose, onSubmitted }) => {
  const [form, setForm] = useState({ order_id: '', product_id: '', quantity: 1, reason: '' });
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingOrder, setLoadingOrder] = useState(false);

  const handleOrderChange = async (e) => {
    const orderId = e.target.value;
    setForm(f => ({ ...f, order_id: orderId, product_id: '' }));
    if (!orderId) return;
    setLoadingOrder(true);
    try {
      const detail = await customerApi.getOrder(orderId);
      setProducts(detail.items || []);
    } catch {
      toast.error('Could not load order items');
    } finally {
      setLoadingOrder(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.order_id || !form.product_id || !form.reason.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    try {
      await customerApi.submitReturn({
        order_id: parseInt(form.order_id),
        product_id: parseInt(form.product_id),
        quantity: parseInt(form.quantity),
        reason: form.reason.trim(),
      });
      toast.success('Return request submitted!');
      onSubmitted();
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.response?.data?.non_field_errors?.[0] || 'Failed to submit return';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProduct = products.find(p => String(p.product) === String(form.product_id) || String(p.id) === String(form.product_id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-glass w-full max-w-md animate-in slide-in-from-bottom-4 duration-300">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-text-primary">Submit Return Request</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-background transition-colors"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Order select */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1.5">Select Order <span className="text-danger">*</span></label>
            <select
              value={form.order_id}
              onChange={handleOrderChange}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl
                text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
            >
              <option value="">— Choose an order —</option>
              {orders.filter(o => o.status !== 'Cancelled').map(o => (
                <option key={o.id} value={o.id}>{o.order_number} ({new Date(o.created_at).toLocaleDateString()})</option>
              ))}
            </select>
          </div>

          {/* Product select */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1.5">Product <span className="text-danger">*</span></label>
            {loadingOrder ? (
              <div className="h-10 bg-background border border-border rounded-xl animate-pulse" />
            ) : (
              <select
                value={form.product_id}
                onChange={e => setForm(f => ({ ...f, product_id: e.target.value, quantity: 1 }))}
                disabled={!form.order_id || products.length === 0}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl
                  text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition
                  disabled:opacity-50"
              >
                <option value="">— Choose a product —</option>
                {products.map(item => (
                  <option key={item.id} value={item.product}>{item.product_name} (Qty: {item.quantity})</option>
                ))}
              </select>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1.5">Quantity <span className="text-danger">*</span></label>
            <input
              type="number"
              min={1}
              max={selectedProduct?.quantity || 999}
              value={form.quantity}
              onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl
                text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1.5">Reason <span className="text-danger">*</span></label>
            <textarea
              rows={3}
              value={form.reason}
              onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
              placeholder="Describe why you want to return this item…"
              className="w-full px-4 py-3 bg-background border border-border rounded-xl
                text-sm text-text-primary placeholder:text-text-secondary resize-none
                focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 px-5 py-2.5 bg-surface border border-border rounded-xl text-sm font-semibold text-text-secondary hover:bg-background transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold
                hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20
                disabled:opacity-60 disabled:pointer-events-none"
            >
              {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CustomerReturnsPage = () => {
  const [returns, setReturns]       = useState([]);
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [showSubmit, setShowSubmit] = useState(false);

  const loadAll = async () => {
    try {
      const [ret, ord] = await Promise.all([
        customerApi.getReturns(),
        customerApi.getOrders(),
      ]);
      setReturns(Array.isArray(ret) ? ret : ret.results ?? []);
      setOrders(Array.isArray(ord) ? ord : ord.results ?? []);
    } catch {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <RotateCcw size={22} />
            Return Requests
          </h1>
          <p className="text-text-secondary mt-1">Submit and track your return requests.</p>
        </div>
        <button
          onClick={() => setShowSubmit(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white
            rounded-xl font-semibold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={16} />
          New Return Request
        </button>
      </div>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-background rounded-xl animate-pulse" />)}
          </div>
        ) : returns.length === 0 ? (
          <div className="text-center py-20 text-text-secondary">
            <RotateCcw size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No return requests yet</p>
            <p className="text-sm mt-1">Submit a request if you need to return an item.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Return #</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Product</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Order</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Qty</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Date</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {returns.map(ret => {
                  const statusCls = STATUS_STYLES[ret.status] || 'bg-gray-100 text-gray-600 border-gray-200';
                  const Icon = STATUS_ICONS[ret.status] || Clock;
                  return (
                    <tr key={ret.id} className="border-b border-border last:border-0 hover:bg-background/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-text-primary font-mono text-xs">{ret.return_number}</td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-text-primary">{ret.product_name}</p>
                        <p className="text-xs text-text-secondary font-mono">{ret.product_sku}</p>
                      </td>
                      <td className="px-6 py-4 text-text-secondary font-mono text-xs">{ret.order_number}</td>
                      <td className="px-6 py-4 text-text-primary font-semibold">{ret.quantity}</td>
                      <td className="px-6 py-4 text-text-secondary">{new Date(ret.created_at).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${statusCls}`}>
                          <Icon size={11} />{ret.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelected(ret)}
                          className="text-primary text-sm font-semibold hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && <ReturnDetailModal ret={selected} onClose={() => setSelected(null)} />}
      {showSubmit && (
        <SubmitReturnModal
          orders={orders}
          onClose={() => setShowSubmit(false)}
          onSubmitted={() => { setShowSubmit(false); setLoading(true); loadAll(); }}
        />
      )}
    </div>
  );
};

export default CustomerReturnsPage;
