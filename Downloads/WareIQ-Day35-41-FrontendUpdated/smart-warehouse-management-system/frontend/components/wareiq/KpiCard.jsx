import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function KpiCard({ title, value, helper, icon: Icon, tone = "primary", trend }) {
  const toneClassNames = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
    sidebar: "bg-sidebar/10 text-sidebar"
  };

  const TrendIcon = Number(trend) >= 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <article className="rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-textSecondary">{title}</p>
          <p className="mt-2 text-2xl font-bold text-textPrimary">{value}</p>
        </div>
        {Icon ? (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${toneClassNames[tone] || toneClassNames.primary}`}>
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm">
        {trend !== undefined ? (
          <span className={`inline-flex items-center gap-1 font-bold ${Number(trend) >= 0 ? "text-success" : "text-danger"}`}>
            <TrendIcon className="h-4 w-4" />
            {Math.abs(Number(trend))}%
          </span>
        ) : null}
        {helper ? <span className="truncate text-textSecondary">{helper}</span> : null}
      </div>
    </article>
  );
}
