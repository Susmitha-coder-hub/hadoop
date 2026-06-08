import React, { useEffect, useState } from 'react';
import {
  Truck,
  Plus,
  Search,
  Package,
  QrCode,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
  Send,
} from 'lucide-react';
import supplierApi from '../../services/supplierApi';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  Draft:               'bg-gray-100 text-gray-600 border-gray-200',
  Packed:              'bg-yellow-50 text-yellow-700 border-yellow-200',
  Dispatched:          'bg-teal-50 text-teal-700 border-teal-200',
  'In Transit':        'bg-blue-50 text-blue-700 border-blue-200',
  Delivered:           'bg-green-50 text-green-700 border-green-200',
  'Partially Received':'bg-orange-50 text-orange-700 border-orange-200',
  Received:            'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled:           'bg-red-50 text-red-700 border-red-200',
};

// Modal: Create Shipment
const CreateShipmentModal = ({ acceptedPOs, onClose, onCreated }) => {
  const [poId, setPoId]       = useState('');
  const [carrier, setCarrier] = useState('');
  const [tracking, setTracking] = useState('');
  const [expected, setExpected] = useState('');
  const [saving, setSaving]   = useState(false);

  const handleSubmit = async () => {
    if (!poId) { toast.error('Select a purchase order'); return; }
    setSaving(true);
    try {
      await supplierApi.createShipment(poId, {
        carrier,
        tracking_number: tracking,
        expected_delivery_date: expected || undefined,
      });
      toast.success('Shipment created!');
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to create shipment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface rounded-2xl border border-border w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-bold text-text-primary flex items-center gap-2">
            <Package size={18} className="text-primary" />
            Create Shipment / ASN
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-border/50 text-text-secondary">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">
              Purchase Order *
            </label>
            <select
              value={poId}
              onChange={e => setPoId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              <option value="">Select a purchase order…</option>
              {acceptedPOs.map(po => (
                <option key={po.id} value={po.id}>{po.order_number} – {po.status}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">Carrier</label>
            <input
              type="text"
              placeholder="e.g. FedEx, DTDC, Delhivery"
              value={carrier}
              onChange={e => setCarrier(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">Tracking Number</label>
            <input
              type="text"
              placeholder="Carrier tracking number"
              value={tracking}
              onChange={e => setTracking(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">Expected Delivery Date</label>
            <input
              type="date"
              value={expected}
              onChange={e => setExpected(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>
        <div className="p-5 border-t border-border flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm text-text-secondary hover:bg-border/30 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold
              hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Package size={15} />}
            Create Shipment
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal: Dispatch Shipment
const DispatchModal = ({ shipment, onClose, onDispatched }) => {
  const [carrier, setCarrier]   = useState(shipment.carrier || '');
  const [tracking, setTracking] = useState(shipment.tracking_number || '');
  const [saving, setSaving]     = useState(false);

  const handleDispatch = async () => {
    setSaving(true);
    try {
      await supplierApi.dispatchShipment(shipment.shipment_code, {
        carrier,
        tracking_number: tracking,
        status: 'Dispatched',
      });
      toast.success(`Shipment ${shipment.shipment_code} dispatched!`);
      onDispatched();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to dispatch shipment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface rounded-2xl border border-border w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-bold text-text-primary flex items-center gap-2">
            <Send size={17} className="text-primary" />
            Dispatch Shipment
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-border/50 text-text-secondary"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-text-secondary">
            Confirm dispatch for <span className="font-mono font-semibold text-text-primary">{shipment.shipment_code}</span>.
          </p>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">Carrier</label>
            <input
              type="text"
              value={carrier}
              onChange={e => setCarrier(e.target.value)}
              placeholder="e.g. FedEx"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">Tracking Number</label>
            <input
              type="text"
              value={tracking}
              onChange={e => setTracking(e.target.value)}
              placeholder="Tracking number"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-text-primary
                focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>
        <div className="p-5 border-t border-border flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm text-text-secondary hover:bg-border/30 transition-colors">Cancel</button>
          <button
            onClick={handleDispatch}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            Dispatch
          </button>
        </div>
      </div>
    </div>
  );
};

// Shipment card
const ShipmentCard = ({ shipment, onDispatch }) => {
  const [expanded, setExpanded] = useState(false);
  const canDispatch = ['Draft', 'Packed'].includes(shipment.status);

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden hover:shadow-soft transition-all duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-text-primary">{shipment.shipment_code}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[shipment.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                {shipment.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-text-secondary">
              {shipment.carrier && <span>Carrier: {shipment.carrier}</span>}
              {shipment.tracking_number && <span>Tracking: {shipment.tracking_number}</span>}
              {shipment.dispatched_at && <span>Dispatched: {new Date(shipment.dispatched_at).toLocaleDateString()}</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canDispatch && (
              <button
                onClick={() => onDispatch(shipment)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20
                  hover:bg-primary hover:text-white transition-all duration-200 text-xs font-semibold"
              >
                <Send size={13} />
                Dispatch
              </button>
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
            {/* QR value */}
            {shipment.shipment_qr_value && (
              <div className="flex items-center gap-3 mb-3 p-3 bg-primary/5 border border-primary/20 rounded-xl">
                <QrCode size={20} className="text-primary shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">QR / ASN Code</p>
                  <p className="text-sm font-mono font-bold text-primary">{shipment.shipment_qr_value}</p>
                </div>
              </div>
            )}
            {/* Items */}
            {shipment.items && shipment.items.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Shipment Items</p>
                {shipment.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0 text-sm">
                    <span className="text-text-primary">{item.product_name || item.product}</span>
                    <div className="text-right text-xs text-text-secondary">
                      <p>Expected: {item.expected_quantity}</p>
                      <p>Received: {item.received_quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const SupplierShipmentsPage = () => {
  const [shipments, setShipments] = useState([]);
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [dispatching, setDispatching] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const [s, o] = await Promise.all([
        supplierApi.getShipments().catch(() => []),
        supplierApi.getPurchaseOrders().catch(() => []),
      ]);
      setShipments(Array.isArray(s) ? s : s?.results ?? []);
      setOrders(Array.isArray(o) ? o : o?.results ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const acceptedPOs = orders.filter(o => ['Accepted', 'Packed'].includes(o.status));

  const filtered = shipments.filter(s =>
    !search || s.shipment_code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Shipments</h1>
          <p className="text-sm text-text-secondary mt-1">Track and manage your shipments (ASN).</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold
            hover:bg-primary-hover transition-colors shadow-sm"
        >
          <Plus size={16} />
          New Shipment
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          placeholder="Search by ASN code…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-surface text-sm text-text-primary
            focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <Truck size={40} className="mx-auto text-border mb-3" />
          <p className="text-text-secondary font-medium">No shipments found.</p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 text-sm text-primary underline underline-offset-2"
          >
            Create your first shipment
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(s => (
            <ShipmentCard
              key={s.shipment_code}
              shipment={s}
              onDispatch={(ship) => setDispatching(ship)}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateShipmentModal
          acceptedPOs={acceptedPOs}
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}
      {dispatching && (
        <DispatchModal
          shipment={dispatching}
          onClose={() => setDispatching(null)}
          onDispatched={load}
        />
      )}
    </div>
  );
};

export default SupplierShipmentsPage;
