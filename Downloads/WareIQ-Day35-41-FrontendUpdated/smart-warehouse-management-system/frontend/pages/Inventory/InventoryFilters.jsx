import { Filter, Search } from "lucide-react";
import { productStatuses } from "./inventoryData";

export default function InventoryFilters({ searchTerm, category, status, categories = [], onSearchTermChange, onCategoryChange, onStatusChange }) {
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm md:grid-cols-[1fr_auto_auto]">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-textSecondary" />
        <input
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder="Search product name, SKU, or barcode"
          className="h-11 w-full rounded-md border border-border bg-surface pl-10 pr-3 text-sm font-medium text-textPrimary outline-none transition placeholder:text-textSecondary/70 focus:border-primary focus:ring-2 focus:ring-primary/10"
        />
      </label>
      <label className="flex items-center gap-2">
        <Filter className="hidden h-4 w-4 text-textSecondary md:block" />
        <select
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 md:w-44"
        >
          {categories.map((item) => (
            <option key={item} value={item}>{item === "All" ? "All zones" : item}</option>
          ))}
        </select>
      </label>
      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 md:w-40"
      >
        {productStatuses.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
    </div>
  );
}
