import { Eye, Trash2 } from "lucide-react";

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Picking: "bg-blue-100 text-blue-800",
  Packed: "bg-indigo-100 text-indigo-800",
  Dispatched: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function OrdersTable({ orders, selectedOrder, onView, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background text-left text-xs font-semibold text-textSecondary">
            <th className="px-4 py-3">Order #</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3 text-right">Qty</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const isSelected = selectedOrder?.id === order.id;
            return (
              <tr
                key={order.id}
                className={`transition hover:bg-background cursor-pointer ${isSelected ? "bg-primary/5" : ""}`}
                onClick={() => onView(order)}
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-textPrimary">
                  {order.order_number || `#${order.id}`}
                </td>
                <td className="px-4 py-3 text-textPrimary">
                  {order.customer_name || "—"}
                </td>
                <td className="px-4 py-3 text-textSecondary">
                  {order.product_name || "—"}
                </td>
                <td className="px-4 py-3 text-right text-textPrimary">
                  {order.quantity}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusColors[order.status] || "bg-gray-100 text-gray-800"}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-textSecondary">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onView(order)}
                      className="rounded p-1.5 text-textSecondary hover:bg-primary/10 hover:text-primary transition"
                      title="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(order)}
                      className="rounded p-1.5 text-textSecondary hover:bg-red-100 hover:text-danger transition"
                      title="Delete order"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}