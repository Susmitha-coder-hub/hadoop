import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  Package,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import supplierApi from '../../services/supplierApi';

const statusColor = {
  Draft:              'bg-gray-100 text-gray-600 dark:bg-gray-700/40 dark:text-gray-300',
  Sent:               'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  Accepted:           'bg-success/10 text-success',
  Rejected:           'bg-danger/10 text-danger',
  Packed:             'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  Shipped:            'bg-primary/10 text-primary',
  'Partially Received':'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  Received:           'bg-success/10 text-success',
  Cancelled:          'bg-danger/10 text-danger',
  Dispatched:         'bg-primary/10 text-primary',
};

const StatCard = ({ icon: Icon, label, value, color, to }) => {
  const inner = (
    <div className="bg-surface border border-border rounded-2xl p-5 flex items-center gap-4
      hover:shadow-soft hover:border-primary/30 transition-all duration-200 group cursor-pointer">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-text-primary mt-0.5">{value ?? '—'}</p>
      </div>
      <ArrowRight
        size={16}
        className="text-text-secondary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200"
      />
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
};

const PORow = ({ po }) => (
  <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-text-primary">{po.order_number}</p>
      <p className="text-xs text-text-secondary mt-0.5">
        Wanted: {po.wanted_date ? new Date(po.wanted_date).toLocaleDateString() : '—'}
      </p>
    </div>
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor[po.status] || 'bg-gray-100 text-gray-600'}`}>
      {po.status}
    </span>
  </div>
);

const ShipmentRow = ({ shipment }) => (
  <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-text-primary font-mono">{shipment.shipment_code}</p>
      <p className="text-xs text-text-secondary mt-0.5">
        {shipment.carrier || 'No carrier'} · {shipment.tracking_number || 'No tracking'}
      </p>
    </div>
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor[shipment.status] || 'bg-gray-100 text-gray-600'}`}>
      {shipment.status}
    </span>
  </div>
);

const SupplierDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [pos, setPOs]           = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [posData, shipmentsData] = await Promise.all([
          supplierApi.getPurchaseOrders().catch(() => []),
          supplierApi.getShipments().catch(() => []),
        ]);
        setPOs(Array.isArray(posData) ? posData : posData?.results ?? []);
        setShipments(Array.isArray(shipmentsData) ? shipmentsData : shipmentsData?.results ?? []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const pendingPOs    = pos.filter(p => p.status === 'Sent').length;
  const acceptedPOs   = pos.filter(p => ['Accepted','Packed'].includes(p.status)).length;
  const activeShipments = shipments.filter(s => ['Dispatched','In Transit'].includes(s.status)).length;
  const completedPOs  = pos.filter(p => p.status === 'Received').length;

  const recentPOs       = pos.slice(0, 5);
  const recentShipments = shipments.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Good day, {user?.name?.split(' ')[0] || 'Supplier'} 👋
        </h1>
        <p className="text-sm text-text-secondary mt-1">Here's what's happening with your orders today.</p>
      </div>

      {/* Alert for pending POs */}
      {pendingPOs > 0 && (
        <div className="flex items-center gap-3 bg-warning/10 border border-warning/30 rounded-xl px-4 py-3">
          <AlertCircle size={18} className="text-warning shrink-0" />
          <p className="text-sm text-warning font-medium">
            You have <strong>{pendingPOs}</strong> purchase order{pendingPOs > 1 ? 's' : ''} awaiting your response.
          </p>
          <Link to="/supplier/orders" className="ml-auto text-xs font-semibold text-warning underline underline-offset-2">
            Review →
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Clock}        label="Pending POs"      value={pendingPOs}      color="bg-warning/10 text-warning"      to="/supplier/orders" />
        <StatCard icon={CheckCircle}  label="Accepted POs"     value={acceptedPOs}     color="bg-success/10 text-success"      to="/supplier/orders" />
        <StatCard icon={Truck}        label="Active Shipments" value={activeShipments} color="bg-primary/10 text-primary"      to="/supplier/shipments" />
        <StatCard icon={TrendingUp}   label="Received POs"     value={completedPOs}    color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300" to="/supplier/orders" />
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent POs */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-text-primary flex items-center gap-2">
              <ShoppingCart size={17} className="text-primary" />
              Recent Purchase Orders
            </h2>
            <Link to="/supplier/orders" className="text-xs text-primary hover:underline font-medium">
              View all →
            </Link>
          </div>
          {recentPOs.length === 0 ? (
            <p className="text-sm text-text-secondary text-center py-8">No purchase orders yet.</p>
          ) : (
            recentPOs.map(po => <PORow key={po.id} po={po} />)
          )}
        </div>

        {/* Recent Shipments */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-text-primary flex items-center gap-2">
              <Truck size={17} className="text-primary" />
              Recent Shipments
            </h2>
            <Link to="/supplier/shipments" className="text-xs text-primary hover:underline font-medium">
              View all →
            </Link>
          </div>
          {recentShipments.length === 0 ? (
            <p className="text-sm text-text-secondary text-center py-8">No shipments yet.</p>
          ) : (
            recentShipments.map(s => <ShipmentRow key={s.shipment_code} shipment={s} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default SupplierDashboard;
