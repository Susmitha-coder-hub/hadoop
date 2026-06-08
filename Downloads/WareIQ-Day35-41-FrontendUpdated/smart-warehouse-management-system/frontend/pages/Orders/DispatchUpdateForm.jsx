import { useState } from "react";

export default function DispatchUpdateForm({ order, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    carrier: "",
    tracking_number: "",
    destination: "",
    tax_rate: "0",
  });

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      carrier: form.carrier,
      tracking_number: form.tracking_number,
      destination: form.destination,
      tax_rate: parseFloat(form.tax_rate) || 0,
    });
  };

  const inputClass =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary";
  const labelClass = "block text-xs font-semibold text-textSecondary mb-1";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelClass}>Carrier</label>
        <input
          className={inputClass}
          placeholder="e.g. FedEx, DHL"
          value={form.carrier}
          onChange={set("carrier")}
        />
      </div>

      <div>
        <label className={labelClass}>Tracking Number</label>
        <input
          className={inputClass}
          placeholder="Tracking #"
          value={form.tracking_number}
          onChange={set("tracking_number")}
        />
      </div>

      <div>
        <label className={labelClass}>Destination</label>
        <input
          className={inputClass}
          placeholder="Delivery address"
          value={form.destination}
          onChange={set("destination")}
        />
      </div>

      <div>
        <label className={labelClass}>Tax Rate (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          step="0.01"
          className={inputClass}
          value={form.tax_rate}
          onChange={set("tax_rate")}
        />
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
          disabled={loading || order?.status === "Dispatched" || order?.status === "Cancelled"}
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primaryHover disabled:opacity-50"
        >
          {loading ? "Dispatching…" : "Confirm Dispatch"}
        </button>
      </div>
    </form>
  );
}