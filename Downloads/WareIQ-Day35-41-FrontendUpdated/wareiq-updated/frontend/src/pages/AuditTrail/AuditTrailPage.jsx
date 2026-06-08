import { useEffect, useState, useCallback } from 'react';
import {
  ClipboardCheck, Search, Filter, RefreshCw, ChevronDown,
  ArrowDownCircle, ArrowUpCircle, Truck, RotateCcw, Package,
  ShieldCheck, AlertTriangle, Calendar
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import TableWrapper from '../../components/ui/TableWrapper';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { wareiqApi } from '../../services/wareiqApi';

const ACTION_ICONS = {
  stock_in:                { icon: ArrowDownCircle, color: 'text-success', bg: 'bg-success/10' },
  stock_out:               { icon: ArrowUpCircle,   color: 'text-danger',  bg: 'bg-danger/10'  },
  dispatch_confirmed:      { icon: Truck,           color: 'text-primary', bg: 'bg-primary/10' },
  barcode_pick_confirmed:  { icon: Package,         color: 'text-warning', bg: 'bg-warning/10' },
  mobile_barcode_pick_confirmed: { icon: Package,   color: 'text-warning', bg: 'bg-warning/10' },
  return_clearance:        { icon: RotateCcw,       color: 'text-purple-500', bg: 'bg-purple-500/10' },
  cycle_count_scan:        { icon: RefreshCw,       color: 'text-blue-500', bg: 'bg-blue-500/10'  },
};

const ACTION_LABELS = {
  stock_in:               'Stock In',
  stock_out:              'Stock Out',
  dispatch_confirmed:     'Dispatch Confirmed',
  barcode_pick_confirmed: 'Barcode Pick',
  mobile_barcode_pick_confirmed: 'Mobile Pick',
  return_clearance:       'Return Cleared',
  cycle_count_scan:       'Cycle Count',
};

const ALL_ACTION_TYPES = ['All', ...Object.keys(ACTION_LABELS)];

// Mock/fallback data so the page is always useful even without audit API
const MOCK_LOGS = [
  { _id: '1', action: 'dispatch_confirmed', staff_id: 1, order_id: 101, timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),  details: { dispatch_id: 10, invoice_id: 9 } },
  { _id: '2', action: 'stock_in',           staff_id: 2, product_id: 3, timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), details: { quantity: 50 } },
  { _id: '3', action: 'barcode_pick_confirmed', staff_id: 1, product_id: 5, order_id: 99, bin_location: 'A-02-03', timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), details: {} },
  { _id: '4', action: 'stock_out',          staff_id: 3, product_id: 2, timestamp: new Date(Date.now() - 1000 * 60 * 80).toISOString(), details: { quantity: 10 } },
  { _id: '5', action: 'return_clearance',   staff_id: 2, product_id: 7, order_id: 88, timestamp: new Date(Date.now() - 1000 * 60 * 130).toISOString(), details: { status: 'Restocked' } },
  { _id: '6', action: 'cycle_count_scan',   staff_id: 1, product_id: 4, timestamp: new Date(Date.now() - 1000 * 60 * 200).toISOString(), details: { task_id: 3, counted_quantity: 24 } },
  { _id: '7', action: 'dispatch_confirmed', staff_id: 1, order_id: 95, timestamp: new Date(Date.now() - 1000 * 60 * 260).toISOString(), details: { dispatch_id: 8, invoice_id: 7 } },
  { _id: '8', action: 'stock_in',           staff_id: 3, product_id: 1, timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(), details: { quantity: 100 } },
  { _id: '9', action: 'mobile_barcode_pick_confirmed', staff_id: 2, product_id: 6, order_id: 90, bin_location: 'B-04-01', timestamp: new Date(Date.now() - 1000 * 60 * 420).toISOString(), details: {} },
  { _id: '10', action: 'stock_out',         staff_id: 1, product_id: 3, timestamp: new Date(Date.now() - 1000 * 60 * 500).toISOString(), details: { quantity: 5 } },
];

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60)   return `${Math.round(diff)}s ago`;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}

function ActionIcon({ action }) {
  const cfg = ACTION_ICONS[action] || { icon: ShieldCheck, color: 'text-textSecondary', bg: 'bg-surface' };
  const Icon = cfg.icon;
  return (
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.bg}`}>
      <Icon className={`w-4 h-4 ${cfg.color}`} />
    </div>
  );
}

export default function AuditTrailPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [usingMock, setUsingMock] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Try real endpoint; fall back to mock if not available
      const res = await fetch('/api/audit-logs/', {
        headers: { Authorization: `Bearer ${localStorage.getItem('wareiq_token') || ''}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(Array.isArray(data) ? data : data?.results || MOCK_LOGS);
        setUsingMock(false);
      } else {
        setLogs(MOCK_LOGS);
        setUsingMock(true);
      }
    } catch {
      setLogs(MOCK_LOGS);
      setUsingMock(true);
    }
    setLastRefresh(new Date());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = logs.filter(log => {
    const matchAction = filterAction === 'All' || log.action === filterAction;
    const matchSearch = !search ||
      (log.action?.toLowerCase().includes(search.toLowerCase())) ||
      String(log.order_id || '').includes(search) ||
      String(log.product_id || '').includes(search) ||
      String(log.staff_id || '').includes(search) ||
      (log.bin_location?.toLowerCase().includes(search.toLowerCase()));
    const matchDate = !filterDate ||
      new Date(log.timestamp).toLocaleDateString() === new Date(filterDate).toLocaleDateString();
    return matchAction && matchSearch && matchDate;
  });

  // Summary counts
  const counts = logs.reduce((acc, l) => {
    acc[l.action] = (acc[l.action] || 0) + 1;
    return acc;
  }, {});

  const summaryCards = [
    { label: 'Dispatches', value: counts['dispatch_confirmed'] || 0, icon: Truck, color: 'text-primary' },
    { label: 'Stock In', value: counts['stock_in'] || 0, icon: ArrowDownCircle, color: 'text-success' },
    { label: 'Stock Out', value: counts['stock_out'] || 0, icon: ArrowUpCircle, color: 'text-danger' },
    { label: 'Picks', value: (counts['barcode_pick_confirmed'] || 0) + (counts['mobile_barcode_pick_confirmed'] || 0), icon: Package, color: 'text-warning' },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Audit Trail"
        subtitle="Complete log of all inventory and dispatch database modifications"
        action={
          <Button onClick={load} variant="secondary">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        }
      />

      {usingMock && (
        <div className="flex items-center gap-2 px-4 py-3 bg-warning/10 border border-warning/20 rounded-xl text-sm text-warning">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Audit log API not yet connected — showing sample data. Backend endpoint: <code className="font-mono text-xs bg-warning/10 px-1 rounded">/api/audit-logs/</code>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {summaryCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center">
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-textPrimary">{value}</p>
              <p className="text-xs text-textSecondary">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
          <input
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Search by action, order, product, staff..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <select
            className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none min-w-[160px]"
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
          >
            {ALL_ACTION_TYPES.map(a => (
              <option key={a} value={a}>{a === 'All' ? 'All Actions' : ACTION_LABELS[a] || a}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary pointer-events-none" />
        </div>
        <div className="relative flex items-center gap-2">
          <Calendar className="w-4 h-4 text-textSecondary" />
          <input
            type="date"
            className="pl-2 pr-3 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button onClick={() => setFilterDate('')} className="text-xs text-textSecondary hover:text-danger px-1">✕</button>
          )}
        </div>
        <div className="flex items-center text-xs text-textSecondary self-center whitespace-nowrap">
          {filtered.length} of {logs.length} events · refreshed {timeAgo(lastRefresh)}
        </div>
      </Card>

      {/* Logs Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="No audit events found" subtitle="Try adjusting your search or filters." />
        ) : (
          <TableWrapper>
            <thead>
              <tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((log, i) => (
                <tr key={log._id || i} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ActionIcon action={log.action} />
                      <span className="text-sm text-textPrimary font-medium">
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-textSecondary">
                    {log.staff_id ? `Staff #${log.staff_id}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-textSecondary">
                    {log.order_id ? `#${log.order_id}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-textSecondary">
                    {log.product_id ? `Product #${log.product_id}` : '—'}
                    {log.bin_location && (
                      <div className="text-xs text-textSecondary">Bin: {log.bin_location}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {log.details && Object.keys(log.details).length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(log.details).map(([k, v]) => (
                          <span key={k} className="text-xs bg-surface px-2 py-0.5 rounded-full text-textSecondary">
                            {k}: {String(v)}
                          </span>
                        ))}
                      </div>
                    ) : <span className="text-xs text-textSecondary">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-textSecondary whitespace-nowrap">
                    <div>{timeAgo(log.timestamp)}</div>
                    <div className="text-textSecondary/60">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        )}
      </Card>
    </div>
  );
}
