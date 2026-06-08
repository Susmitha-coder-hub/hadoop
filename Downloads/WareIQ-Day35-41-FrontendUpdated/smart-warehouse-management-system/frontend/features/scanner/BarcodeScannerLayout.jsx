import { motion } from "framer-motion";
import { BatteryMedium, MapPin, ScanLine, Signal } from "lucide-react";

export default function BarcodeScannerLayout({ title, subtitle, activeZone = "Receiving Bay A", children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="min-h-screen bg-background px-3 py-4 text-textPrimary sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <header className="rounded-lg border border-border bg-sidebar p-4 text-white shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-medium text-white/75">
                <ScanLine className="h-4 w-4 shrink-0" />
                <span>WareIQ Scanner Console</span>
              </div>
              <h1 className="mt-3 truncate text-2xl font-bold tracking-normal">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm leading-5 text-white/70">{subtitle}</p> : null}
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-md border border-white/10 bg-white/10 px-2 py-1.5 text-white/85">
              <Signal className="h-4 w-4" />
              <BatteryMedium className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-md border border-white/10 bg-white/10 px-3 py-2 text-sm text-white/80">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{activeZone}</span>
          </div>
        </header>

        <main className="rounded-lg border border-border bg-surface shadow-sm">
          {children}
        </main>
      </div>
    </motion.section>
  );
}
