import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pageCount, onPageChange, totalItems, pageSize }) {
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-surface px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-textSecondary">
        Showing <span className="font-semibold text-textPrimary">{startItem}</span> to <span className="font-semibold text-textPrimary">{endItem}</span> of <span className="font-semibold text-textPrimary">{totalItems}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-textSecondary transition hover:bg-background hover:text-textPrimary disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="rounded-md border border-border bg-background px-3 py-2 font-semibold text-textPrimary">
          {page} / {pageCount || 1}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(pageCount, page + 1))}
          disabled={page >= pageCount}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-textSecondary transition hover:bg-background hover:text-textPrimary disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
