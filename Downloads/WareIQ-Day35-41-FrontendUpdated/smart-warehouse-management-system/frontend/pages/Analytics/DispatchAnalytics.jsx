import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import AnalyticsCard from "./AnalyticsCard";
import { dispatchSplit } from "./analyticsData";

const colors = ["#3F9142", "#D97706", "#B91C1C"];

export default function DispatchAnalytics() {
  return (
    <AnalyticsCard title="Dispatch Health">
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={dispatchSplit} dataKey="value" nameKey="name" innerRadius={56} outerRadius={86} paddingAngle={3}>
                {dispatchSplit.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderColor: "#E7E5E4", borderRadius: 8, color: "#1C1917" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col justify-center gap-3">
          {dispatchSplit.map((item, index) => (
            <div key={item.name} className="flex items-center justify-between rounded-md bg-background p-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: colors[index] }} />
                <span className="text-sm font-bold text-textPrimary">{item.name}</span>
              </div>
              <span className="text-sm font-bold text-textPrimary">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </AnalyticsCard>
  );
}
