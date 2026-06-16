import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, PackageCheck, RotateCcw, ScanLine } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import BarcodeScannerLayout from "./BarcodeScannerLayout";
import ScanValidationBadge from "./ScanValidationBadge";

const inventoryScanSchema = z.object({
  barcode: z.string().trim().min(3, "Barcode or SKU must be at least 3 characters"),
  quantity: z.coerce.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1").max(10000, "Quantity is too high")
});

const knownProducts = [
  { barcode: "WH-TEA-001", name: "Organic Assam Tea", category: "Grocery", currentQuantity: 420 },
  { barcode: "WH-OIL-014", name: "Cold Pressed Groundnut Oil", category: "Grocery", currentQuantity: 86 },
  { barcode: "WH-BAT-120", name: "Industrial Battery Pack", category: "Electronics", currentQuantity: 34 },
  { barcode: "WH-TAP-451", name: "Packing Tape Roll", category: "Packaging", currentQuantity: 920 }
];

export default function InventoryScanFlow() {
  const [scanStatus, setScanStatus] = useState("idle");
  const [scanMessage, setScanMessage] = useState("");
  const [lastScan, setLastScan] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(inventoryScanSchema),
    defaultValues: {
      barcode: "",
      quantity: 1
    }
  });

  const recentScans = useMemo(
    () => [
      { sku: "WH-TEA-001", quantity: 24, time: "09:42 AM", result: "Stored" },
      { sku: "WH-TAP-451", quantity: 60, time: "09:38 AM", result: "Stored" },
      { sku: "WH-OIL-014", quantity: 12, time: "09:31 AM", result: "Stored" }
    ],
    []
  );

  const submitScan = async (values) => {
    setScanStatus("scanning");
    setScanMessage("Checking SKU master and bin rules");

    await new Promise((resolve) => setTimeout(resolve, 450));

    const matchedProduct = knownProducts.find((product) => product.barcode.toLowerCase() === values.barcode.toLowerCase());

    if (!matchedProduct) {
      setScanStatus("error");
      setScanMessage("Barcode not found in the SKU master");
      setLastScan(null);
      return;
    }

    setScanStatus("success");
    setScanMessage(`${matchedProduct.name} received successfully`);
    setLastScan({
      ...matchedProduct,
      receivedQuantity: values.quantity,
      updatedQuantity: matchedProduct.currentQuantity + values.quantity
    });
  };

  const resetScan = () => {
    reset();
    setScanStatus("idle");
    setScanMessage("");
    setLastScan(null);
  };

  return (
    <BarcodeScannerLayout title="Inventory Receiving" subtitle="Scan inbound stock into live warehouse inventory.">
      <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
        <form onSubmit={handleSubmit(submitScan)} className="border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-r">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-textPrimary">Inbound Scan</h2>
              <p className="mt-1 text-sm text-textSecondary">Use scanner input or type SKU manually.</p>
            </div>
            <ScanValidationBadge status={scanStatus} />
          </div>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-semibold text-textPrimary">Barcode or SKU</span>
              <div className="mt-2 flex overflow-hidden rounded-md border border-border bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <div className="flex w-11 items-center justify-center border-r border-border bg-background text-textSecondary">
                  <ScanLine className="h-5 w-5" />
                </div>
                <input
                  {...register("barcode")}
                  autoComplete="off"
                  placeholder="WH-TEA-001"
                  className="min-h-12 w-full border-0 bg-transparent px-3 text-base font-semibold text-textPrimary outline-none placeholder:text-textSecondary/60"
                />
              </div>
              {errors.barcode ? <span className="mt-1 flex items-center gap-1 text-sm font-medium text-danger"><AlertCircle className="h-4 w-4" />{errors.barcode.message}</span> : null}
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-textPrimary">Quantity</span>
              <input
                {...register("quantity")}
                type="number"
                inputMode="numeric"
                min="1"
                className="mt-2 min-h-12 w-full rounded-md border border-border bg-surface px-3 text-base font-semibold text-textPrimary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
              {errors.quantity ? <span className="mt-1 flex items-center gap-1 text-sm font-medium text-danger"><AlertCircle className="h-4 w-4" />{errors.quantity.message}</span> : null}
            </label>
          </div>

          <div className="mt-5 grid grid-cols-[1fr_auto] gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-bold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:bg-primary/50"
            >
              <ScanLine className="h-5 w-5" />
              {isSubmitting ? "Scanning" : "Scan Item"}
            </button>
            <button
              type="button"
              onClick={resetScan}
              className="inline-flex min-h-12 w-12 items-center justify-center rounded-md border border-border bg-surface text-textSecondary transition hover:bg-background hover:text-textPrimary"
              aria-label="Reset scan form"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          {scanMessage ? (
            <div className={`mt-5 rounded-md border p-3 ${scanStatus === "success" ? "border-success/20 bg-success/10 text-success" : "border-danger/20 bg-danger/10 text-danger"}`}>
              <div className="flex items-start gap-2 text-sm font-semibold">
                {scanStatus === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>{scanMessage}</span>
              </div>
            </div>
          ) : null}
        </form>

        <aside className="p-4 sm:p-5">
          <h3 className="text-sm font-bold uppercase tracking-normal text-textSecondary">Scan Result</h3>
          {lastScan ? (
            <div className="mt-3 rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-success/10 text-success">
                  <PackageCheck className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-textPrimary">{lastScan.name}</p>
                  <p className="text-sm text-textSecondary">{lastScan.barcode}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-md bg-surface p-3">
                  <dt className="text-textSecondary">Received</dt>
                  <dd className="mt-1 text-lg font-bold text-textPrimary">{lastScan.receivedQuantity}</dd>
                </div>
                <div className="rounded-md bg-surface p-3">
                  <dt className="text-textSecondary">New Stock</dt>
                  <dd className="mt-1 text-lg font-bold text-textPrimary">{lastScan.updatedQuantity}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-dashed border-border bg-background p-5 text-sm text-textSecondary">
              Scan a known SKU such as WH-TEA-001, WH-OIL-014, WH-BAT-120, or WH-TAP-451.
            </div>
          )}

          <div className="mt-5">
            <h3 className="text-sm font-bold uppercase tracking-normal text-textSecondary">Recent Scans</h3>
            <div className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border">
              {recentScans.map((scan) => (
                <div key={`${scan.sku}-${scan.time}`} className="flex items-center justify-between gap-3 bg-surface px-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-textPrimary">{scan.sku}</p>
                    <p className="text-textSecondary">{scan.quantity} units</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-success">{scan.result}</p>
                    <p className="text-textSecondary">{scan.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </BarcodeScannerLayout>
  );
}
