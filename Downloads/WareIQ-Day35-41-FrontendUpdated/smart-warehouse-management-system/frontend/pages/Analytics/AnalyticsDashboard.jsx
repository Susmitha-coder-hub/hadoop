import { motion } from "framer-motion";
import { CalendarDays, Download } from "lucide-react";
import SectionHeader from "../../components/wareiq/SectionHeader";
import AnalyticsCard from "./AnalyticsCard";
import { reports } from "./analyticsData";
import DashboardKPIs from "./DashboardKPIs";
import DispatchAnalytics from "./DispatchAnalytics";
import InventoryChart from "./InventoryChart";
import OrdersTrendChart from "./OrdersTrendChart";
import ReportsTable from "./ReportsTable";

export default function AnalyticsDashboard() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="min-h-screen bg-background p-4 text-textPrimary sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <SectionHeader
          title="Reports & Analytics"
          description="Operational visibility across inventory accuracy, fulfillment, and dispatch SLA."
          actions={
            <>
              <button type="button" className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">
                <CalendarDays className="h-4 w-4" />
                Last 7 Days
              </button>
              <button type="button" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover">
                <Download className="h-4 w-4" />
                Export
              </button>
            </>
          }
        />

        <DashboardKPIs />

        <div className="grid gap-5 xl:grid-cols-2">
          <InventoryChart />
          <OrdersTrendChart />
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <DispatchAnalytics />
          <AnalyticsCard title="Operations Snapshot">
            <div className="grid gap-3 sm:grid-cols-2">
              <Metric label="Ghost inventory exceptions" value="14" tone="warning" />
              <Metric label="Stockout risks" value="7" tone="danger" />
              <Metric label="Cycle counts completed" value="186" tone="success" />
              <Metric label="Average pick time" value="4.8 min" tone="primary" />
            </div>
          </AnalyticsCard>
        </div>

        <ReportsTable reports={reports} />
      </div>
    </motion.div>
  );
}

function Metric({ label, value, tone }) {
  const classNames = {
    primary: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
    danger: "text-danger bg-danger/10"
  };

  return (
    <div className="rounded-md bg-background p-4">
      <p className="text-sm font-semibold text-textSecondary">{label}</p>
      <p className={`mt-3 inline-flex rounded-md px-3 py-1.5 text-xl font-bold ${classNames[tone]}`}>{value}</p>
    </div>
  );
}
