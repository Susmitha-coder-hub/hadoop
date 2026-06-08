import { useEffect, useState, useCallback } from 'react';
import {
  BarChart2, Download, TrendingUp, AlertTriangle, Boxes,
  FileText, Users, RefreshCw, Activity, Package, Truck,
  RotateCcw, Clock, CheckCircle, Target, Award
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import TableWrapper from '../../components/ui/TableWrapper';
import StatusBadge from '../../components/ui/StatusBadge';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { wareiqApi } from '../../services/wareiqApi';

const TABS = [
  { id: 'warehouse_performance', label: 'Performance Report', icon: Activity },  // Day 41
  { id: 'invoices',             label: 'Invoices',           icon: FileText },
  { id: 'purchase_orders',      label: 'Purchase Orders',    icon: Boxes },
  { id: 'forecast',             label: 'Demand Forecast',    icon: TrendingUp },
  { id: 'dead_stock',           label: 'Dead Stock',         icon: AlertTriangle },
  { id: 'supplier_performance', label: 'Supplier KPIs',      icon: Users },
];

// ─── Day 41: Warehouse Performance Report helpers ────────────────────────────
function PerfGauge({ value, max = 100, color = 'bg-primary' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full bg-surface rounded-full h-2 mt-1">
      <div className={`${color} h-2 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function PerfKpi({ icon: Icon, label, value, unit = '', color = 'text-primary', trend }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-textSecondary mb-1">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}<span className="text-sm font-normal text-textSecondary ml-1">{unit}</span></p>
          {trend && <p className={`text-xs mt-1 ${trend > 0 ? 'text-success' : 'text-danger'}`}>{trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last period</p>}
        </div>
        <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center">
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
    </Card>
  );
}

function WarehousePerformanceTab({ orders, products, invoices }) {
  const totalOrders     = orders.length;
  const dispatched      = orders.filter(o => o.status === 'Dispatched').length;
  const pending         = orders.filter(o => o.status === 'Pending').length;
  const cancelled       = orders.filter(o => o.status === 'Cancelled').length;
  const fulfillmentRate = totalOrders > 0 ? ((dispatched / totalOrders) * 100).toFixed(1) : '0.0';

  const totalRevenue    = invoices.reduce((s, i) => s + parseFloat(i.total_amount || 0), 0);
  const avgOrderValue   = dispatched > 0 ? (totalRevenue / dispatched) : 0;

  const lowStockItems   = products.filter(p => p.quantity <= (p.reorder_level || 0) && p.quantity > 0).length;
  const outOfStock      = products.filter(p => p.quantity === 0 || p.status === 'Out of Stock').length;
  const inStock         = products.filter(p => p.quantity > 0 && p.status === 'In Stock').length;
  const stockHealth     = products.length > 0 ? ((inStock / products.length) * 100).toFixed(1) : '0.0';

  const totalInventoryValue = products.reduce((s, p) => s + (parseFloat(p.unit_price || 0) * (p.quantity || 0)), 0);

  // Category breakdown
  const byCategory = products.reduce((acc, p) => {
    const cat = p.category || 'Uncategorised';
    if (!acc[cat]) acc[cat] = { count: 0, qty: 0, value: 0 };
    acc[cat].count++;
    acc[cat].qty   += p.quantity || 0;
    acc[cat].value += (p.unit_price || 0) * (p.quantity || 0);
    return acc;
  }, {});

  // Order status breakdown
  const orderStatuses = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Top KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <PerfKpi icon={Target}       label="Order Fulfillment Rate" value={`${fulfillmentRate}%`}  color="text-primary" />
        <PerfKpi icon={CheckCircle}  label="Dispatched Orders"      value={dispatched}             color="text-success" />
        <PerfKpi icon={Package}      label="Stock Health"           value={`${stockHealth}%`}      color="text-blue-500" />
        <PerfKpi icon={Award}        label="Total Inventory Value"  value={`₹${(totalInventoryValue/1000).toFixed(1)}k`} color="text-purple-500" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <PerfKpi icon={Truck}        label="Avg Order Value"        value={`₹${avgOrderValue.toFixed(0)}`} color="text-primary" />
        <PerfKpi icon={Clock}        label="Pending Orders"         value={pending}                color="text-warning" />
        <PerfKpi icon={AlertTriangle} label="Low Stock Items"       value={lowStockItems}          color="text-orange-500" />
        <PerfKpi icon={RotateCcw}    label="Out of Stock"           value={outOfStock}             color="text-danger" />
      </div>

      {/* Order Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-textPrimary mb-4 flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" /> Order Status Breakdown
          </h3>
          <div className="space-y-3">
            {Object.entries(orderStatuses).sort((a, b) => b[1] - a[1]).map(([status, count]) => (
              <div key={status}>
                <div className="flex justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={status} />
                  </div>
                  <span className="font-semibold text-textPrimary">{count} <span className="text-textSecondary font-normal">({totalOrders > 0 ? ((count/totalOrders)*100).toFixed(0) : 0}%)</span></span>
                </div>
                <PerfGauge
                  value={count} max={totalOrders}
                  color={status === 'Dispatched' ? 'bg-success' : status === 'Cancelled' ? 'bg-danger' : status === 'Pending' ? 'bg-warning' : 'bg-primary'}
                />
              </div>
            ))}
            {Object.keys(orderStatuses).length === 0 && <p className="text-sm text-textSecondary text-center py-4">No order data.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-textPrimary mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" /> Inventory by Category
          </h3>
          <div className="space-y-3">
            {Object.entries(byCategory).sort((a, b) => b[1].value - a[1].value).slice(0, 6).map(([cat, info]) => (
              <div key={cat}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-textPrimary truncate">{cat}</span>
                  <span className="text-textSecondary shrink-0 ml-2">{info.qty} units · ₹{(info.value/1000).toFixed(1)}k</span>
                </div>
                <PerfGauge value={info.value} max={totalInventoryValue || 1} color="bg-primary" />
              </div>
            ))}
            {Object.keys(byCategory).length === 0 && <p className="text-sm text-textSecondary text-center py-4">No product data.</p>}
          </div>
        </Card>
      </div>

      {/* Revenue Summary */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-textPrimary mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-primary" /> Revenue & Dispatch Summary
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: 'text-success' },
            { label: 'Total Invoices', value: invoices.length, color: 'text-primary' },
            { label: 'Cancelled Orders', value: cancelled, color: 'text-danger' },
            { label: 'Total Products', value: products.length, color: 'text-textPrimary' },
          ].map(({ label, value, color }) => (
            <div key={label} className="p-3 bg-surface rounded-xl">
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-textSecondary mt-1">{label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('warehouse_performance');
  const [data, setData]     = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors]   = useState({});

  // For warehouse_performance we need all three datasets
  const [allOrders,   setAllOrders]   = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allInvoices, setAllInvoices] = useState([]);
  const [loadingPerf, setLoadingPerf] = useState(false);

  const fetchPerformanceData = useCallback(async () => {
    setLoadingPerf(true);
    try {
      const [ords, prods, invs] = await Promise.all([
        wareiqApi.orders().catch(() => []),
        wareiqApi.products().catch(() => []),
        wareiqApi.invoices().catch(() => []),
      ]);
      setAllOrders(Array.isArray(ords) ? ords : ords?.results || []);
      setAllProducts(Array.isArray(prods) ? prods : prods?.results || []);
      setAllInvoices(Array.isArray(invs) ? invs : invs?.results || []);
    } catch (e) { console.error(e); }
    finally { setLoadingPerf(false); }
  }, []);

  const fetchTab = useCallback(async (tab) => {
    if (tab === 'warehouse_performance') { fetchPerformanceData(); return; }
    setLoading(l => ({ ...l, [tab]: true }));
    setErrors(e => ({ ...e, [tab]: null }));
    try {
      let result;
      switch (tab) {
        case 'invoices': result = await wareiqApi.invoices(); break;
        case 'purchase_orders': result = await wareiqApi.purchaseOrders(); break;
        case 'forecast': result = await wareiqApi.demandForecast(); break;
        case 'dead_stock': result = await wareiqApi.deadStock(); break;
        case 'supplier_performance': {
          const sups = await wareiqApi.suppliers();
          result = Array.isArray(sups) ? sups : sups?.results || [];
          break;
        }
        default: result = [];
      }
      setData(d => ({ ...d, [tab]: Array.isArray(result) ? result : result?.results || result?.data || [] }));
    } catch (e) {
      setErrors(er => ({ ...er, [tab]: 'Failed to load data.' }));
    } finally {
      setLoading(l => ({ ...l, [tab]: false }));
    }
  }, [fetchPerformanceData]);

  useEffect(() => { fetchTab(activeTab); }, [activeTab, fetchTab]);

  const handleDownloadCsv = async (endpoint, filename) => {
    try { await wareiqApi.downloadCsv(endpoint, filename); } catch (e) { console.error(e); }
  };

  const rows = data[activeTab] || [];
  const isLoading = activeTab === 'warehouse_performance' ? loadingPerf : loading[activeTab];
  const err = errors[activeTab];

  const renderTable = () => {
    if (activeTab === 'warehouse_performance') {
      if (loadingPerf) return <div className="flex justify-center py-16"><Loader /></div>;
      return <WarehousePerformanceTab orders={allOrders} products={allProducts} invoices={allInvoices} />;
    }
    if (isLoading) return <div className="flex justify-center py-16"><Loader /></div>;
    if (err) return <div className="p-6 text-center text-danger text-sm">{err}</div>;
    if (rows.length === 0) return <EmptyState icon={BarChart2} title="No data available" subtitle="Try refreshing or check back later." />;

    switch (activeTab) {
      case 'invoices':
        return (
          <TableWrapper>
            <thead><tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
              <th className="px-4 py-3">Invoice #</th><th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Subtotal</th><th className="px-4 py-3">Tax</th>
              <th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Issued</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map(inv => (
                <tr key={inv.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-primary">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">#{inv.order}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">₹{parseFloat(inv.subtotal||0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">₹{parseFloat(inv.tax_amount||0).toFixed(2)}</td>
                  <td className="px-4 py-3 font-semibold text-sm text-textPrimary">₹{parseFloat(inv.total_amount||0).toFixed(2)}</td>
                  <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                  <td className="px-4 py-3 text-xs text-textSecondary">{inv.issued_at ? new Date(inv.issued_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        );

      case 'purchase_orders':
        return (
          <TableWrapper>
            <thead><tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
              <th className="px-4 py-3">PO #</th><th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Supplier</th><th className="px-4 py-3">Qty Ordered</th>
              <th className="px-4 py-3">Qty Received</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Expected</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map(po => (
                <tr key={po.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-textSecondary">#{po.order_number||po.id}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{po.product_name||po.product}</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">{po.supplier_name||po.supplier}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{po.quantity}</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">{po.actual_quantity_received ?? '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={po.status} /></td>
                  <td className="px-4 py-3 text-xs text-textSecondary">{po.expected_delivery_date ? new Date(po.expected_delivery_date).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        );

      case 'forecast':
        return (
          <TableWrapper>
            <thead><tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
              <th className="px-4 py-3">Product</th><th className="px-4 py-3">7-Day</th>
              <th className="px-4 py-3">14-Day</th><th className="px-4 py-3">30-Day</th><th className="px-4 py-3">Trend</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map((f, i) => (
                <tr key={i} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-textPrimary">{f.product_name||f.name||`Product #${f.product_id}`}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{f.forecast_7d??f.day_7??'—'}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{f.forecast_14d??f.day_14??'—'}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{f.forecast_30d??f.day_30??'—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${f.trend==='up'?'bg-success/10 text-success':f.trend==='down'?'bg-danger/10 text-danger':'bg-surface text-textSecondary'}`}>
                      {f.trend??'stable'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        );

      case 'dead_stock':
        return (
          <TableWrapper>
            <thead><tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
              <th className="px-4 py-3">Product</th><th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Qty</th><th className="px-4 py-3">Days No Movement</th><th className="px-4 py-3">Stock Value</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map((p,i) => (
                <tr key={i} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-textPrimary">{p.name}</td>
                  <td className="px-4 py-3 text-sm font-mono text-textSecondary">{p.sku}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{p.quantity}</td>
                  <td className="px-4 py-3 text-sm text-danger font-semibold">{p.days_no_movement??'—'}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">₹{parseFloat((p.unit_price||0)*(p.quantity||0)).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        );

      case 'supplier_performance':
        return (
          <TableWrapper>
            <thead><tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
              <th className="px-4 py-3">Supplier</th><th className="px-4 py-3">On-Time Delivery</th>
              <th className="px-4 py-3">Fill Rate</th><th className="px-4 py-3">Avg Lead Time</th><th className="px-4 py-3">Score</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map(s => (
                <tr key={s.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-textPrimary">{s.name}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{parseFloat(s.on_time_delivery_rate||0).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">{parseFloat(s.fill_rate||0).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-sm text-textSecondary">{parseFloat(s.average_lead_time_days||0).toFixed(1)} days</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold text-sm ${parseFloat(s.performance_score||0)>=80?'text-success':parseFloat(s.performance_score||0)>=60?'text-warning':'text-danger'}`}>
                      {parseFloat(s.performance_score||0).toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        );

      default: return null;
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Warehouse performance, invoices, purchase orders, forecasts, and supplier KPIs"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => fetchTab(activeTab)}>
              <RefreshCw className="w-4 h-4" />Refresh
            </Button>
            {activeTab === 'invoices' && (
              <Button size="sm" onClick={() => handleDownloadCsv('/export/invoices/', 'wareiq_invoices.csv')}>
                <Download className="w-4 h-4" />CSV
              </Button>
            )}
            {activeTab === 'purchase_orders' && (
              <Button size="sm" onClick={() => handleDownloadCsv('/export/purchase-orders/', 'wareiq_purchase_orders.csv')}>
                <Download className="w-4 h-4" />CSV
              </Button>
            )}
          </div>
        }
      />

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  active ? 'border-primary text-primary' : 'border-transparent text-textSecondary hover:text-textPrimary hover:border-border'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === 'warehouse_performance' && (
                  <span className="ml-1 text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-semibold">NEW</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Summary Cards for non-performance tabs */}
      {activeTab !== 'warehouse_performance' && !isLoading && rows.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {activeTab === 'invoices' && (
            <>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-textPrimary">{rows.length}</div><div className="text-xs text-textSecondary mt-1">Total Invoices</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-success">₹{rows.reduce((s,i)=>s+parseFloat(i.total_amount||0),0).toLocaleString('en-IN',{maximumFractionDigits:0})}</div><div className="text-xs text-textSecondary mt-1">Total Revenue</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-primary">{rows.filter(i=>i.status==='Issued').length}</div><div className="text-xs text-textSecondary mt-1">Issued</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-warning">{rows.filter(i=>i.status==='Overdue').length}</div><div className="text-xs text-textSecondary mt-1">Overdue</div></Card>
            </>
          )}
          {activeTab === 'purchase_orders' && (
            <>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-textPrimary">{rows.length}</div><div className="text-xs text-textSecondary mt-1">Total POs</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-warning">{rows.filter(p=>p.status==='Pending').length}</div><div className="text-xs text-textSecondary mt-1">Pending</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-success">{rows.filter(p=>p.status==='Received').length}</div><div className="text-xs text-textSecondary mt-1">Received</div></Card>
              <Card className="p-4 text-center"><div className="text-2xl font-bold text-primary">{rows.filter(p=>p.status==='Shipped').length}</div><div className="text-xs text-textSecondary mt-1">In Transit</div></Card>
            </>
          )}
        </div>
      )}

      {/* Main Content */}
      <Card className={activeTab === 'warehouse_performance' ? 'p-5' : ''}>
        {renderTable()}
      </Card>
    </div>
  );
}
