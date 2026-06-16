import { motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({ open, title, description, confirmLabel = "Confirm", onConfirm, onClose, loading }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-textPrimary/45 px-4 py-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="w-full max-w-md rounded-lg border border-border bg-surface shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-danger/10 text-danger">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-textPrimary">{title}</h2>
              <p className="mt-1 text-sm leading-5 text-textSecondary">{description}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-textSecondary transition hover:bg-background hover:text-textPrimary" aria-label="Close modal">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex justify-end gap-3 p-4">
          <button type="button" onClick={onClose} className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-bold text-textPrimary transition hover:bg-background">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className="rounded-md bg-danger px-4 py-2 text-sm font-bold text-white transition hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Processing" : confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
