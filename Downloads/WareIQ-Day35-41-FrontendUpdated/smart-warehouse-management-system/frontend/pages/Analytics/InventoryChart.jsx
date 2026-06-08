import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AnalyticsCard from "./AnalyticsCard";
import { inventoryByCategory } from "./analyticsData";

export default function InventoryChart() {
  return (
    <AnalyticsCard title="Stock Levels by Category">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={inventoryByCategory} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="#E7E5E4" vertical={false} />
            <XAxis dataKey="category" tick={{ fill: "#57534E", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#57534E", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "#F5F5F4" }} contentStyle={{ borderColor: "#E7E5E4", borderRadius: 8, color: "#1C1917" }} />
            <Bar dataKey="stock" name="Available Stock" fill="#0F766E" radius={[6, 6, 0, 0]} />
            <Bar dataKey="lowStock" name="Low Stock SKUs" fill="#D97706" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsCard>
  );
}
