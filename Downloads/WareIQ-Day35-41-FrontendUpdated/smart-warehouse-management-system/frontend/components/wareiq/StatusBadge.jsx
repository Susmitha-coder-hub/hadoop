const statusClassNames = {
  Active: "bg-success/10 text-success border-success/20",
  "Low Stock": "bg-warning/10 text-warning border-warning/20",
  "Out of Stock": "bg-danger/10 text-danger border-danger/20",
  Pending: "bg-warning/10 text-warning border-warning/20",
  Approved: "bg-primary/10 text-primary border-primary/20",
  Packed: "bg-sidebar/10 text-sidebar border-sidebar/20",
  Dispatched: "bg-primary/10 text-primary border-primary/20",
  Delivered: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-danger/10 text-danger border-danger/20",
  Draft: "bg-background text-textSecondary border-border",
  Scheduled: "bg-primary/10 text-primary border-primary/20",
  Completed: "bg-success/10 text-success border-success/20",
  Failed: "bg-danger/10 text-danger border-danger/20"
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-bold ${statusClassNames[status] || "bg-background text-textSecondary border-border"}`}>
      {status}
    </span>
  );
}
