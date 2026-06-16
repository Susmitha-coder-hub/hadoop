import { useState } from "react";

const STATUS_CHOICES = ["Pending", "Picking", "Packed", "Dispatched", "Cancelled"];

export default function CreateOrderForm({ onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    order_number: "",
    customer_name: "",
    product_name: "",
    quantity: 1,
    status: "Pending",
  });

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      quantity: parseInt(form.quantity, 10) || 1,
    });
  };

  const inputClass =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary";
  const labelClass = "block text-xs font-semibold text-textSecondary mb-1";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelClass}>Order Number</label>
        <input
          className={inputClass}
          placeholder="ORD-001 (leave blank to auto)"
          value={form.order_number}
          onChange={set("order_number")}
        />
      </div>

      <div>
        <label className={labelClass}>Customer Name</label>
        <input
          className={inputClass}
          placeholder="Customer name"
          value={form.customer_name}
          onChange={set("customer_name")}
          required
        />
      </div>

      <div>
        <label className={labelClass}>Product Name</label>
        <input
          className={inputClass}
          placeholder="Product description"
          value={form.product_name}
          onChange={set("product_name")}
        />
      </div>

      <div>
        <label className={labelClass}>Quantity</label>
        <input
          type="number"
          min="1"
          className={inputClass}
          value={form.quantity}
          onChange={set("quantity")}
          required
        />
      </div>

      <div>
        <label className={labelClass}>Initial Status</label>
        <select
          className={inputClass}
          value={form.status}
          onChange={set("status")}
        >
          {STATUS_CHOICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-textSecondary hover:bg-surface"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primaryHover disabled:opacity-50"
        >
          {loading ? "Creating…" : "Create Order"}
        </button>
      </div>
    </form>
  );
}