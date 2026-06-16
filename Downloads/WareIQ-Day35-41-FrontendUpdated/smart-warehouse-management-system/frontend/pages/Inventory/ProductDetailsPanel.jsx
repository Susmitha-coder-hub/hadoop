import { Package, X } from "lucide-react";
import StatusBadge from "../../components/wareiq/StatusBadge";
import { getProductStockStatus } from "../../src/utils/productStatus";

export default function ProductDetailsPanel({ product, onClose }) {
  if (!product) {
    return null;
  }
  const stockStatus = getProductStockStatus(product);

  return (
    <aside className="rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Package className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-textPrimary">{product.name}</h2>
            <p className="mt-1 text-sm font-semibold text-textSecondary">{product.sku}</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="rounded-md p-1.5 text-textSecondary transition hover:bg-background hover:text-textPrimary" aria-label="Close product details">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Detail label="SKU" value={product.sku} />
        <Detail label="Barcode" value={product.barcode || product.sku} />
        <Detail label="Zone" value={product.zone || "Unassigned"} />
        <Detail label="Aisle / Row" value={`${product.aisle || 1} / ${product.row || 1}`} />
        <Detail label="Bin location" value={product.bin_location || "Unassigned"} />
        <Detail label="Quantity on hand" value={product.quantity} strong />
        <Detail label="Reorder level" value={product.reorder_level ?? 0} />
        <Detail label="Unit price" value={product.unit_price ? `Rs. ${product.unit_price}` : "Rs. 0.00"} />
        <div className="rounded-md bg-background p-3">
          <p className="text-sm font-semibold text-textSecondary">Status</p>
          <div className="mt-2"><StatusBadge status={stockStatus} /></div>
        </div>
        <Detail label="Last updated" value={product.updated_at ? new Date(product.updated_at).toLocaleString("en-IN") : product.lastUpdated} />
      </div>
    </aside>
  );
}

function Detail({ label, value, strong }) {
  return (
    <div className="rounded-md bg-background p-3">
      <p className="text-sm font-semibold text-textSecondary">{label}</p>
      <p className={`mt-1 ${strong ? "text-xl font-bold text-textPrimary" : "text-sm font-bold text-textPrimary"}`}>
        {value ?? "—"}
      </p>
    </div>
  );
}
