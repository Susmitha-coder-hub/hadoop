import { Search } from "lucide-react";

const STATUS_OPTIONS = ["All", "Pending", "Picking", "Packed", "Dispatched", "Cancelled"];

export default function OrderFilters({ searchTerm, status, onSearchTermChange, onStatusChange }) {
  return (
    <div className="flex flex-wrap gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-sm">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textSecondary" />
        <input
          type="text"
          placeholder="Search by ID, customer, product…"
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Status pills */}
      <div className="flex flex-wrap gap-2 items-center">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onStatusChange(s)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition
              ${status === s
                ? "bg-primary text-white"
                : "bg-background border border-border text-textSecondary hover:bg-surface"
              }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}