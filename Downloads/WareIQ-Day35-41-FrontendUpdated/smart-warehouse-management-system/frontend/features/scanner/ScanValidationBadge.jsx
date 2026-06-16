import { AlertTriangle, CheckCircle2, Loader2, ScanLine, XCircle } from "lucide-react";

const statusStyles = {
  idle: {
    label: "Ready to Scan",
    icon: ScanLine,
    className: "border-border bg-background text-textSecondary"
  },
  scanning: {
    label: "Validating Scan",
    icon: Loader2,
    className: "border-primary/20 bg-primary/10 text-primary"
  },
  success: {
    label: "Scan Successful",
    icon: CheckCircle2,
    className: "border-success/20 bg-success/10 text-success"
  },
  valid: {
    label: "Valid SKU",
    icon: CheckCircle2,
    className: "border-success/20 bg-success/10 text-success"
  },
  warning: {
    label: "Quantity Mismatch",
    icon: AlertTriangle,
    className: "border-warning/20 bg-warning/10 text-warning"
  },
  error: {
    label: "Item Not in Order",
    icon: XCircle,
    className: "border-danger/20 bg-danger/10 text-danger"
  }
};

export default function ScanValidationBadge({ status = "idle", label }) {
  const config = statusStyles[status] || statusStyles.idle;
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold ${config.className}`}>
      <Icon className={`h-4 w-4 ${status === "scanning" ? "animate-spin" : ""}`} />
      <span>{label || config.label}</span>
    </div>
  );
}
