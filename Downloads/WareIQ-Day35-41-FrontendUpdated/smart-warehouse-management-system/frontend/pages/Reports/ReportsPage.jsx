import { motion } from "framer-motion";
import { CalendarDays, Download, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import SectionHeader from "../../components/wareiq/SectionHeader";
import KpiCard from "../../components/wareiq/KpiCard";
import ReportsTable from "../Analytics/ReportsTable";
import { wareiqApi } from "../../src/services/wareiqApi";

const ML_BASE = "http://localhost:8002";

const reportEndpoints = {
  stock: { endpoint: "/export/stock-valuation/", filename: "wareiq_stock_valuation.csv" },
  purchase: { endpoint: "/export/purchase-orders/", filename: "wareiq_purchase_orders.csv" },
  invoices: { endpoint: "/export/invoices/", filename: "wareiq_invoices.csv" },
};

export default function ReportsPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  // ── Forecast state ──
  const [selectedProduct, setSelectedProduct] = useState("");
  const [window, setWindow] = useState(7);
  const [forecast, setForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");

  useEffect(() => {
    let active = true;
    const loadReports = async () => {
      try {
        const [productRows, orderRows] = await Promise.all([
          wareiqApi.products(),
          wareiqApi.orders(),
        ]);
        if (!active) return;
        setProducts(productRows);
        setOrders(orderRows);
        setError("");
      } catch (err) {
        if (active) setError(err.response?.data?.detail || err.message || "Unable to load reports");
      }
    };
    loadReports();
    return () => { active = false; };
  }, []);

  const reports = useMemo(() => {
    const generatedAt = new Date().toLocaleString("en-IN", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).replace(",", "");
    return [
      { id: "stock", name: "Stock Valuation", owner: "Warehouse Ops", type: "Inventory", status: products.length ? "Completed" : "Pending", generatedAt },
      { id: "purchase", name: "Purchase Orders", owner: "Planning", type: "Inventory", status: "Completed", generatedAt },
      { id: "invoices", name: "Invoices", owner: "Accounting", type: "Orders", status: orders.length ? "Completed" : "Pending", generatedAt },
    ];
  }, [orders.length, products.length]);

  const lowStockCount = products.filter(
    (p) => p.status === "Low Stock" || p.status === "Out of Stock"
  ).length;
  const dispatchedOrders = orders.filter((o) => o.status === "Dispatched").length;

  const downloadReport = (report) => {
    const target = reportEndpoints[report.id];
    if (target) wareiqApi.downloadCsv(target.endpoint, target.filename);
  };

  const exportAll = () => {
    Object.values(reportEndpoints).forEach((t) => wareiqApi.downloadCsv(t.endpoint, t.filename));
  };

  const fetchForecast = async () => {
    if (!selectedProduct) { setForecastError("Please select a product."); return; }
    setForecastLoading(true);
    setForecastError("");
    setForecast(null);
    try {
      const res = await fetch(`${ML_BASE}/predict/demand/${selectedProduct}?window=${window}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Prediction failed");
      }
      const data = await res.json();
      setForecast(data);
    } catch (err) {
      setForecastError(err.message || "ML service unreachable. Make sure it is running on port 8002.");
    } finally {
      setForecastLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
      className="min-h-screen bg-background p-4 text-textPrimary sm:p-6 lg:p-8"
    >
      <div className="mx-auto max-w-7xl space-y-5">
        <SectionHeader
          title="Reports & Analytics"
          description="Operational visibility across inventory accuracy, fulfillment, and dispatch SLA."
          actions={
            <>
              <button type="button" className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">
                <CalendarDays className="h-4 w-4" />
                Live Data
              </button>
              <button type="button" onClick={exportAll} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover">
                <Download className="h-4 w-4" />
                Export
              </button>
            </>
          }
        />

        {error ? (
          <div className="rounded-lg border border-border bg-surface p-6 text-sm font-bold text-danger shadow-sm">{error}</div>
        ) : null}

        {/* ── KPI Cards ── */}
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard title="Tracked SKUs" value={products.length} helper="Loaded from inventory API" icon={Download} tone="primary" trend={0} />
          <KpiCard title="Low Stock Items" value={lowStockCount} helper="Needs replenishment review" icon={Download} tone="warning" trend={0} />
          <KpiCard title="Dispatched Orders" value={dispatchedOrders} helper="Loaded from orders API" icon={Download} tone="success" trend={0} />
        </div>

        {/* ── Demand Forecast Panel ── */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm space-y-5">
          {/* Header */}
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-textPrimary">AI Demand Forecast</h2>
            <span className="ml-auto text-xs text-textSecondary bg-background border border-border px-2 py-0.5 rounded-full">
              Linear Regression · ML Service
            </span>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-textSecondary">Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm text-textPrimary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select product...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (ID: {p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-textSecondary">Forecast Window</label>
              <select
                value={window}
                onChange={(e) => setWindow(Number(e.target.value))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm text-textPrimary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value={7}>Next 7 Days</option>
                <option value={14}>Next 14 Days</option>
                <option value={30}>Next 30 Days</option>
              </select>
            </div>

            <button
              type="button"
              onClick={fetchForecast}
              disabled={forecastLoading}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primaryHover disabled:opacity-50"
            >
              <TrendingUp className="h-4 w-4" />
              {forecastLoading ? "Predicting..." : "Run Forecast"}
            </button>
          </div>

          {/* Error */}
          {forecastError && (
            <div className="rounded-md border border-danger bg-background px-4 py-3 text-sm text-danger">
              {forecastError}
            </div>
          )}

          {/* Results */}
          {forecast && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-background p-4">
                  <p className="text-xs text-textSecondary">Product ID</p>
                  <p className="text-xl font-bold text-textPrimary">{forecast.product_id}</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <p className="text-xs text-textSecondary">Forecast Window</p>
                  <p className="text-xl font-bold text-textPrimary">{forecast.window_days} days</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <p className="text-xs text-textSecondary">Total Predicted Units</p>
                  <p className="text-xl font-bold text-primary">{forecast.total_predicted_units}</p>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-xs font-semibold text-textSecondary mb-3">Daily Predicted Demand</p>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={forecast.daily_breakdown} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      tickFormatter={(d) => d.slice(5)}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val) => [`${val} units`, "Predicted"]}
                      labelFormatter={(l) => `Date: ${l}`}
                    />
                    <Bar dataKey="predicted_units" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* AI Suggestions */}
              <div className="rounded-lg border border-border bg-background p-4 space-y-3">
                <p className="text-xs font-semibold text-textSecondary">AI Suggestions</p>
                {(() => {
                  const daily = forecast.daily_breakdown;
                  const total = forecast.total_predicted_units;
                  const avgDaily = total / forecast.window_days;
                  const peak = daily.reduce((a, b) => a.predicted_units > b.predicted_units ? a : b);
                  const low = daily.reduce((a, b) => a.predicted_units < b.predicted_units ? a : b);
                  const suggestions = [
                    {
                      icon: "📦",
                      bg: "bg-blue-50 border-blue-200",
                      color: "text-blue-700",
                      text: `Stock at least ${Math.ceil(total)} units before ${daily[0].date} to avoid stockout over the next ${forecast.window_days} days.`
                    },
                    {
                      icon: "📈",
                      bg: "bg-green-50 border-green-200",
                      color: "text-green-700",
                      text: `Peak demand expected on ${peak.date} with ${peak.predicted_units} units. Ensure stock is replenished before this date.`
                    },
                    {
                      icon: "📉",
                      bg: "bg-yellow-50 border-yellow-200",
                      color: "text-yellow-700",
                      text: `Lowest demand on ${low.date} with ${low.predicted_units} units. Schedule purchase orders or stock movements around this window.`
                    },
                    {
                      icon: "🔄",
                      bg: "bg-purple-50 border-purple-200",
                      color: "text-purple-700",
                      text: `Average daily demand is ${avgDaily.toFixed(1)} units. Maintain a safety buffer of at least ${Math.ceil(avgDaily * 3)} units (3-day cover).`
                    },
                  ];
                  return suggestions.map((s, i) => (
                    <div key={i} className={`flex items-start gap-3 rounded-md border px-4 py-3 ${s.bg}`}>
                      <span className="text-lg">{s.icon}</span>
                      <p className={`text-sm font-medium ${s.color}`}>{s.text}</p>
                    </div>
                  ));
                })()}
              </div>

            </div>
          )}
        </div>

        <ReportsTable reports={reports} onDownload={downloadReport} onExportAll={exportAll} />
      </div>
    </motion.div>
  );
}