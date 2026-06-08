import { BarChart3, ClipboardCheck, PackageSearch, Truck } from "lucide-react";
import KpiCard from "../../components/wareiq/KpiCard";

export default function DashboardKPIs() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <KpiCard title="Inventory Accuracy" value="95.4%" helper="Target 95%" icon={PackageSearch} tone="success" trend={2} />
      <KpiCard title="Order Fill Rate" value="98.1%" helper="Target 98%" icon={ClipboardCheck} tone="primary" trend={1} />
      <KpiCard title="Dispatch SLA" value="91.7%" helper="On-time movement" icon={Truck} tone="sidebar" trend={-3} />
      <KpiCard title="Shrinkage Risk" value="1.8%" helper="Cycle count variance" icon={BarChart3} tone="warning" trend={-1} />
    </div>
  );
}
