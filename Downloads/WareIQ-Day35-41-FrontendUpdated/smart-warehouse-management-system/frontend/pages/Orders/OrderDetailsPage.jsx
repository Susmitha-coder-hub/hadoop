import { Truck } from "lucide-react";

const STATUS_FLOW = ["Pending", "Picking", "Packed", "Dispatched"];
const CANCELLED = "Cancelled";

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Picking: "bg-blue-100 text-blue-800",
  Packed: "bg-indigo-100 text-indigo-800",
  Dispatched: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function OrderDetailsPage({ order, onStatusChange, onDispatch, actionLoading }) {
  if (!order) return null;

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const nextStatus = currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1
    ? STATUS_FLOW[currentIdx + 1]
    : null;

  const isTerminal = order.status === "Dispatched" || order.status === "Cancelled";

  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm space-y-4">
      {/* Title row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-textPrimary">
            Order #{order.order_number || order.id}
          </h2>
          <p className="text-xs text-textSecondary mt-0.5">
            Created {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusColors[order.status] || "bg-gray-100 text-gray-800"}`}>
          {order.status}
        </span>
      </div>

      {/* Detail grid */}
      <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Customer" value={order.customer_name || "—"} />
        <Detail label="Product" value={order.product_name || "—"} />
        <Detail label="Quantity" value={order.quantity} />
        <Detail label="Total Items" value={order.total_items || "—"} />
        <Detail label="Picker" value={order.picker ? `#${order.picker}` : "Unassigned"} />
        <Detail label="Last Updated" value={new Date(order.updated_at).toLocaleString()} />
      </div>

      {/* Pick list */}
      {order.pick_list && order.pick_list.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-textSecondary mb-2">Pick List</p>
          <div className="space-y-1">
            {order.pick_list.map((item, i) => (
              <div key={i} className="flex justify-between rounded bg-background px-3 py-1.5 text-xs">
                <span className="text-textPrimary">Product ID: {item.product_id}</span>
                <span className="text-textSecondary">Qty: {item.quantity ?? 1}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      {!isTerminal && (
        <div className="flex flex-wrap gap-3 pt-2">
          {/* Advance status */}
          {nextStatus && nextStatus !== "Dispatched" && (
            <button
              onClick={() => onStatusChange(nextStatus)}
              disabled={actionLoading}
              className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primaryHover disabled:opacity-50"
            >
              {actionLoading ? "Updating…" : `Mark as ${nextStatus}`}
            </button>
          )}

          {/* Dispatch button — only when Packed */}
          {order.status === "Packed" && (
            <button
              onClick={onDispatch}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
            >
              <Truck className="h-4 w-4" />
              Confirm Dispatch
            </button>
          )}

          {/* Cancel */}
          <button
            onClick={() => onStatusChange(CANCELLED)}
            disabled={actionLoading}
            className="rounded-md border border-danger px-4 py-2 text-sm font-bold text-danger hover:bg-red-50 disabled:opacity-50"
          >
            Cancel Order
          </button>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs text-textSecondary">{label}</p>
      <p className="font-semibold text-textPrimary">{value}</p>
    </div>
  );
}