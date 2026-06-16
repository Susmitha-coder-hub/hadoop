import { useEffect, useState, useCallback, useRef } from 'react';
import {
  ClipboardList, Plus, Eye, Truck, Package, ChevronDown, X, Search, Check, AlertTriangle
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import TableWrapper from '../../components/ui/TableWrapper';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { wareiqApi } from '../../services/wareiqApi';

const STATUS_OPTIONS = ['All', 'Pending', 'Approved', 'Processing', 'Dispatched', 'Cancelled'];

const DISPATCH_INIT = { carrier: '', tracking_number: '', destination: '', tax_rate: '0' };

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  // Modals
  const [detailOrder, setDetailOrder] = useState(null);
  const [picklistOrder, setPicklistOrder] = useState(null);
  const [picklist, setPicklist] = useState([]);
  const [loadingPicklist, setLoadingPicklist] = useState(false);
  const [dispatchOrder, setDispatchOrder] = useState(null);
  const [dispatchForm, setDispatchForm] = useState(DISPATCH_INIT);
  const [dispatching, setDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState(null);
  const [dispatchError, setDispatchError] = useState('');

  // Create order
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ notes: '', items: [] });
  const [productSearch, setProductSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const createRef = useRef(false);   // Day 37: prevent double-submit on create
  const dispatchRef = useRef(false); // Day 37: prevent double-submit on dispatch

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ords, prods] = await Promise.all([
        wareiqApi.orders(),
        wareiqApi.products().catch(() => []),
      ]);
      setOrders(Array.isArray(ords) ? ords : ords?.results || []);
      setProducts(Array.isArray(prods) ? prods : prods?.results || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      String(o.id).includes(search) ||
      o.order_number?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openPicklist = async (order) => {
    setPicklistOrder(order);
    setLoadingPicklist(true);
    try {
      const data = await wareiqApi.orderPicklist(order.id);
      setPicklist(Array.isArray(data) ? data : data?.pick_list || []);
    } catch { setPicklist([]); }
    finally { setLoadingPicklist(false); }
  };

  const openDispatch = (order) => {
    setDispatchOrder(order);
    setDispatchForm(DISPATCH_INIT);
    setDispatchResult(null);
    setDispatchError('');
  };

  const handleDispatch = async () => {
    if (dispatchRef.current) return;
    // Day 38: validate required dispatch fields
    if (!dispatchForm.destination.trim()) {
      setDispatchError('Destination address is required.');
      return;
    }
    dispatchRef.current = true;
    setDispatching(true); setDispatchError('');
    try {
      const result = await wareiqApi.confirmDispatch({
        order_id: dispatchOrder.id,
        carrier: dispatchForm.carrier,
        tracking_number: dispatchForm.tracking_number,
        destination: dispatchForm.destination,
        tax_rate: parseFloat(dispatchForm.tax_rate) || 0,
      });
      setDispatchResult(result);
      load();
    } catch (e) {
      setDispatchError(e?.response?.data?.detail || 'Dispatch failed. Check order has items and is approved.');
    } finally { setDispatching(false); dispatchRef.current = false; }
  };

  const addItem = (product) => {
    setCreateForm(f => {
      const existing = f.items.find(i => i.product_id === product.id);
      if (existing) {
        return { ...f, items: f.items.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i) };
      }
      return { ...f, items: [...f.items, { product_id: product.id, name: product.name, sku: product.sku, quantity: 1 }] };
    });
  };

  const updateItemQty = (product_id, qty) => {
    const q = parseInt(qty) || 0;
    if (q <= 0) {
      setCreateForm(f => ({ ...f, items: f.items.filter(i => i.product_id !== product_id) }));
    } else {
      setCreateForm(f => ({ ...f, items: f.items.map(i => i.product_id === product_id ? { ...i, quantity: q } : i) }));
    }
  };

  const handleCreate = async () => {
    if (createRef.current) return;
    if (createForm.items.length === 0) { setCreateError('Add at least one product.'); return; }
    // Day 38: validate quantities
    const invalid = createForm.items.find(i => !i.quantity || i.quantity < 1);
    if (invalid) { setCreateError(`Quantity for "${invalid.name}" must be at least 1.`); return; }
    createRef.current = true;
    setCreating(true); setCreateError('');
    try {
      await wareiqApi.createOrder({
        notes: createForm.notes,
        pick_list: createForm.items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      setShowCreate(false);
      setCreateForm({ notes: '', items: [] });
      load();
    } catch (e) {
      setCreateError(e?.response?.data?.detail || 'Failed to create order.');
    } finally { setCreating(false); createRef.current = false; }
  };

  const filteredProducts = products.filter(p =>
    !productSearch ||
    p.name?.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.sku?.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Orders"
        subtitle="Manage warehouse orders, picklists, and dispatch"
        action={<Button onClick={() => { setShowCreate(true); setCreateForm({ notes: '', items: [] }); setCreateError(''); }}><Plus className="w-4 h-4" />New Order</Button>}
      />

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
          <input
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Search by order ID or number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <select
            className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary pointer-events-none" />
        </div>
      </Card>

      {/* Orders Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No orders found" subtitle="Create an order or adjust your filters." />
        ) : (
          <TableWrapper>
            <thead>
              <tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(o => (
                <tr key={o.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-textPrimary text-sm">#{o.order_number || o.id}</div>
                    {o.notes && <div className="text-xs text-textSecondary truncate max-w-[180px]">{o.notes}</div>}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-sm text-textSecondary">{o.pick_list?.length ?? '—'} items</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">
                    {o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setDetailOrder(o)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => openPicklist(o)} className="p-1.5 rounded-lg hover:bg-warning/10 text-warning" title="Picklist">
                        <Package className="w-4 h-4" />
                      </button>
                      {['Approved', 'Processing'].includes(o.status) && (
                        <button onClick={() => openDispatch(o)} className="p-1.5 rounded-lg hover:bg-success/10 text-success" title="Dispatch">
                          <Truck className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        )}
      </Card>

      {/* Order Detail Modal */}
      <Modal isOpen={!!detailOrder} onClose={() => setDetailOrder(null)} title={`Order #${detailOrder?.order_number || detailOrder?.id}`}>
        {detailOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-textSecondary">Status:</span> <StatusBadge status={detailOrder.status} /></div>
              <div><span className="text-textSecondary">Created:</span> <span className="text-textPrimary">{detailOrder.created_at ? new Date(detailOrder.created_at).toLocaleString() : '—'}</span></div>
            </div>
            {detailOrder.notes && <div className="p-3 bg-background rounded-lg text-sm text-textSecondary">{detailOrder.notes}</div>}
            <div>
              <h4 className="text-sm font-semibold text-textPrimary mb-2">Pick List</h4>
              {detailOrder.pick_list?.length ? (
                <div className="space-y-2">
                  {detailOrder.pick_list.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm p-2 bg-background rounded-lg">
                      <span className="text-textPrimary">{item.name || `Product #${item.product_id}`}</span>
                      <span className="font-semibold text-textPrimary">×{item.quantity}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-textSecondary">No items in pick list.</p>}
            </div>
          </div>
        )}
      </Modal>

      {/* Picklist Modal */}
      <Modal isOpen={!!picklistOrder} onClose={() => setPicklistOrder(null)} title={`Picklist — Order #${picklistOrder?.order_number || picklistOrder?.id}`}>
        {loadingPicklist ? <div className="flex justify-center py-8"><Loader /></div> : (
          <div className="space-y-2">
            {picklist.length === 0 ? (
              <p className="text-textSecondary text-sm text-center py-6">No pick items found.</p>
            ) : picklist.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-background rounded-xl">
                <Check className="w-4 h-4 text-primary shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-textPrimary">{item.name || item.product_name || `Product #${item.product_id}`}</div>
                  {item.bin_location && <div className="text-xs text-textSecondary">Bin: {item.bin_location}</div>}
                </div>
                <span className="text-sm font-bold text-textPrimary">×{item.quantity}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Dispatch Modal */}
      <Modal isOpen={!!dispatchOrder} onClose={() => setDispatchOrder(null)} title={`Confirm Dispatch — Order #${dispatchOrder?.order_number || dispatchOrder?.id}`}>
        {dispatchResult ? (
          <div className="space-y-4">
            <div className="p-4 bg-success/10 rounded-xl border border-success/20 text-center">
              <Check className="w-8 h-8 text-success mx-auto mb-2" />
              <p className="font-semibold text-textPrimary">Dispatched Successfully!</p>
              <p className="text-xs text-textSecondary mt-1">Invoice #{dispatchResult.invoice?.invoice_number}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-textSecondary">Total:</span> <span className="font-semibold text-textPrimary">₹{parseFloat(dispatchResult.invoice?.total_amount || 0).toFixed(2)}</span></div>
              <div><span className="text-textSecondary">Carrier:</span> <span className="text-textPrimary">{dispatchResult.dispatch?.carrier || '—'}</span></div>
            </div>
            <Button className="w-full" onClick={() => setDispatchOrder(null)}>Close</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {dispatchError && <div className="p-3 bg-danger/10 text-danger rounded-lg text-sm">{dispatchError}</div>}
            <p className="text-sm text-textSecondary">This will decrement inventory and generate an invoice + dispatch slip.</p>
            {[
              { label: 'Carrier', key: 'carrier', placeholder: 'e.g. FedEx, DHL' },
              { label: 'Tracking Number', key: 'tracking_number', placeholder: 'Optional' },
              { label: 'Destination *', key: 'destination', placeholder: 'Delivery address (required)' },
              { label: 'Tax Rate (%)', key: 'tax_rate', type: 'number', placeholder: '0' },
            ].map(({ label, key, placeholder, type = 'text' }) => (
              <div key={key}>
                <label className="block text-xs text-textSecondary mb-1">{label}</label>
                <input
                  type={type}
                  className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder={placeholder}
                  value={dispatchForm[key]}
                  onChange={e => setDispatchForm(f => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setDispatchOrder(null)}>Cancel</Button>
              <Button className="flex-1" onClick={handleDispatch} isLoading={dispatching}>
                <Truck className="w-4 h-4" />Dispatch & Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Order Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Order">
        <div className="space-y-4">
          {createError && <div className="p-3 bg-danger/10 text-danger rounded-lg text-sm">{createError}</div>}
          <div>
            <label className="block text-xs text-textSecondary mb-1">Notes (optional)</label>
            <input
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Order notes..."
              value={createForm.notes}
              onChange={e => setCreateForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {/* Item picker */}
          <div>
            <label className="block text-xs text-textSecondary mb-2">Add Products</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
              <input
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none"
                placeholder="Search products..."
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
              />
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1 rounded-xl border border-border bg-background p-2">
              {filteredProducts.slice(0, 20).map(p => (
                <button
                  key={p.id}
                  onClick={() => addItem(p)}
                  className="w-full flex justify-between items-center px-3 py-2 rounded-lg hover:bg-primary/10 text-sm text-left"
                >
                  <span className="text-textPrimary">{p.name}</span>
                  <span className="text-xs text-textSecondary">{p.sku} · {p.quantity} in stock</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected items */}
          {createForm.items.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-textSecondary font-semibold">Selected Items</p>
              {createForm.items.map(item => (
                <div key={item.product_id} className="flex items-center gap-2 p-2 bg-background rounded-lg">
                  <span className="flex-1 text-sm text-textPrimary">{item.name}</span>
                  <input
                    type="number" min="1"
                    className="w-16 px-2 py-1 rounded-lg bg-surface border border-border text-textPrimary text-sm text-center focus:outline-none"
                    value={item.quantity}
                    onChange={e => updateItemQty(item.product_id, e.target.value)}
                  />
                  <button onClick={() => updateItemQty(item.product_id, 0)} className="text-danger p-1 rounded-lg hover:bg-danger/10">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button className="flex-1" onClick={handleCreate} isLoading={creating}>Create Order</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
