import { SearchX } from "lucide-react";

export default function EmptyState({ title = "No records found", description = "Try changing your filters or search term." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface px-4 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-background text-textSecondary">
        <SearchX className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-bold text-textPrimary">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-textSecondary">{description}</p>
    </div>
  );
}
