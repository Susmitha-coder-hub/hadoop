import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AnalyticsCard from "./AnalyticsCard";
import { ordersTrend } from "./analyticsData";

export default function OrdersTrendChart() {
  return (
    <AnalyticsCard title="Orders Trend">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={ordersTrend} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="#E7E5E4" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "#57534E", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#57534E", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderColor: "#E7E5E4", borderRadius: 8, color: "#1C1917" }} />
            <Line type="monotone" dataKey="orders" name="Orders" stroke="#0F766E" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="fulfilled" name="Fulfilled" stroke="#3F9142" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsCard>
  );
}
