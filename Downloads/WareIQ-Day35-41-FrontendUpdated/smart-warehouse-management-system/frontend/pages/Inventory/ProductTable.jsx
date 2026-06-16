import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Trash2 } from "lucide-react";
import { getProductStockStatus, getStockBadgeClassName } from "../../src/utils/productStatus";

export default function ProductTable({ products, sortKey, sortDirection, onSort, onView, onEdit, onDelete }) {
  const columns = [
    { key: "name", label: "Product" },
    { key: "sku", label: "SKU" },
    { key: "zone", label: "Zone" },
    { key: "bin_location", label: "Bin" },
    { key: "quantity", label: "Quantity" },
    { key: "needs_reorder", label: "Stock Status" },
    { key: "updated_at", label: "Last Updated" },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-background text-xs uppercase tracking-normal text-textSecondary">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="border-b border-border px-4 py-3 font-bold">
                  <button type="button" onClick={() => onSort(column.key)} className="inline-flex items-center gap-1 transition hover:text-textPrimary">
                    {column.label}
                    {sortKey === column.key ? sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUpDown className="h-3.5 w-3.5" />}
                  </button>
                </th>
              ))}
              <th className="border-b border-border px-4 py-3 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => {
              const stockStatus = getProductStockStatus(product);
              return (
                <tr key={product.id} className="transition hover:bg-background">
                  <td className="px-4 py-3">
                    <p className="font-bold text-textPrimary">{product.name}</p>
                    <p className="mt-0.5 text-xs text-textSecondary">{product.barcode}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-textPrimary">{product.sku}</td>
                  <td className="px-4 py-3 text-textSecondary">{product.zone || "Unassigned"}</td>
                  <td className="px-4 py-3 text-textSecondary">{product.bin_location || "Unassigned"}</td>
                  <td className="px-4 py-3 font-bold text-textPrimary">{product.quantity}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${getStockBadgeClassName(stockStatus)}`}>
                      {stockStatus === "Active" ? "OK" : stockStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-textSecondary">
                    {product.updated_at ? new Date(product.updated_at).toLocaleDateString("en-IN") : "Not updated"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <IconButton label="View product" onClick={() => onView(product)} icon={Eye} />
                      <IconButton label="Edit product" onClick={() => onEdit(product)} icon={Pencil} />
                      <IconButton label="Delete product" onClick={() => onDelete(product)} icon={Trash2} danger />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function IconButton({ label, onClick, icon: Icon, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface transition hover:bg-background ${danger ? "text-danger" : "text-textSecondary hover:text-textPrimary"}`}
      aria-label={label}
      title={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

