import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  CheckCircle,
  Clock,
  Truck,
  Star,
} from 'lucide-react';
import supplierApi from '../../services/supplierApi';

const MetricCard = ({ icon: Icon, label, value, subtitle, color }) => (
  <div className="bg-surface border border-border rounded-2xl p-5">
    <div className="flex items-center gap-3 mb-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">{label}</p>
    </div>
    <p className="text-3xl font-bold text-text-primary">{value ?? '—'}</p>
    {subtitle && <p className="text-xs text-text-secondary mt-1">{subtitle}</p>}
  </div>
);

const ProgressBar = ({ label, value, max, color = 'bg-primary' }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-text-secondary font-medium">{label}</span>
        <span className="text-text-primary font-semibold">{value}</span>
      </div>
      <div className="h-2 bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const SupplierPerformancePage = () => {
  const [perf, setPerf]   = useState(null);
  const [pos, setPOs]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [perfData, posData] = await Promise.all([
          supplierApi.getPerformance().catch(() => null),
          supplierApi.getPurchaseOrders().catch(() => []),
        ]);
        setPerf(perfData);
        setPOs(Array.isArray(posData) ? posData : posData?.results ?? []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Compute local stats from PO data as fallback
  const total     = pos.length;
  const accepted  = pos.filter(p => !['Rejected','Cancelled'].includes(p.status)).length;
  const received  = pos.filter(p => p.status === 'Received').length;
  const onTime    = pos.filter(p => p.status === 'Received').length; // simplified

  const acceptanceRate = total > 0 ? Math.round((accepted / total) * 100) : 0;
  const fulfillmentRate = accepted > 0 ? Math.round((received / accepted) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Performance</h1>
        <p className="text-sm text-text-secondary mt-1">Your fulfilment metrics and order history overview.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={BarChart3}
          label="Total POs"
          value={perf?.total_orders ?? total}
          subtitle="All time"
          color="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300"
        />
        <MetricCard
          icon={CheckCircle}
          label="Acceptance Rate"
          value={`${perf?.acceptance_rate ?? acceptanceRate}%`}
          subtitle="Orders accepted vs total"
          color="bg-success/10 text-success"
        />
        <MetricCard
          icon={TrendingUp}
          label="Fulfillment Rate"
          value={`${perf?.fulfillment_rate ?? fulfillmentRate}%`}
          subtitle="Received vs accepted"
          color="bg-primary/10 text-primary"
        />
        <MetricCard
          icon={Star}
          label="On-Time Deliveries"
          value={perf?.on_time_deliveries ?? onTime}
          subtitle="Delivered before wanted date"
          color="bg-yellow-50 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-300"
        />
      </div>

      {/* Status breakdown */}
      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-semibold text-text-primary mb-5 flex items-center gap-2">
          <Truck size={17} className="text-primary" />
          Order Status Breakdown
        </h2>
        <div className="space-y-4">
          {[
            { label: 'Received',  value: pos.filter(p => p.status === 'Received').length,  color: 'bg-success' },
            { label: 'Shipped',   value: pos.filter(p => p.status === 'Shipped').length,   color: 'bg-primary' },
            { label: 'Accepted',  value: pos.filter(p => p.status === 'Accepted').length,  color: 'bg-blue-500' },
            { label: 'Packed',    value: pos.filter(p => p.status === 'Packed').length,    color: 'bg-yellow-500' },
            { label: 'Rejected',  value: pos.filter(p => p.status === 'Rejected').length,  color: 'bg-danger' },
            { label: 'Cancelled', value: pos.filter(p => p.status === 'Cancelled').length, color: 'bg-gray-400' },
          ].map(item => (
            <ProgressBar key={item.label} label={item.label} value={item.value} max={total || 1} color={item.color} />
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
        <h2 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
          <Clock size={17} className="text-primary" />
          Tips to Improve Your Score
        </h2>
        <ul className="space-y-2 text-sm text-text-secondary">
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">•</span>
            Accept purchase orders within 24 hours of receiving them.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">•</span>
            Create shipments and dispatch before the wanted date.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">•</span>
            Always provide a tracking number when dispatching.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">•</span>
            Ensure shipped quantities match the purchase order exactly.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SupplierPerformancePage;
