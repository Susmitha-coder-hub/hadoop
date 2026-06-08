import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, ClipboardList, PackageX, RotateCcw, ScanLine, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import BarcodeScannerLayout from "./BarcodeScannerLayout";
import ScanValidationBadge from "./ScanValidationBadge";

const dispatchScanSchema = z.object({
  barcode: z.string().trim().min(3, "Barcode or SKU must be at least 3 characters")
});

const orderManifest = [
  { sku: "WH-TEA-001", name: "Organic Assam Tea", required: 4 },
  { sku: "WH-OIL-014", name: "Cold Pressed Groundnut Oil", required: 2 },
  { sku: "WH-TAP-451", name: "Packing Tape Roll", required: 6 }
];

export default function DispatchScanFlow() {
  const [packedItems, setPackedItems] = useState(() => orderManifest.reduce((items, item) => ({ ...items, [item.sku]: 0 }), {}));
  const [scanStatus, setScanStatus] = useState("idle");
  const [scanMessage, setScanMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(dispatchScanSchema),
    defaultValues: {
      barcode: ""
    }
  });

  const progress = useMemo(() => {
    const totalRequired = orderManifest.reduce((total, item) => total + item.required, 0);
    const totalPacked = orderManifest.reduce((total, item) => total + Math.min(packedItems[item.sku], item.required), 0);
    return Math.round((totalPacked / totalRequired) * 100);
  }, [packedItems]);

  const isReadyToDispatch = progress === 100;

  const submitScan = async ({ barcode }) => {
    setScanStatus("scanning");
    setScanMessage("Matching scan against order manifest");

    await new Promise((resolve) => setTimeout(resolve, 400));

    const matchedItem = orderManifest.find((item) => item.sku.toLowerCase() === barcode.toLowerCase());

    if (!matchedItem) {
      setScanStatus("error");
      setScanMessage("Scanned item is not part of this order");
      return;
    }

    if (packedItems[matchedItem.sku] >= matchedItem.required) {
      setScanStatus("warning");
      setScanMessage(`${matchedItem.name} is already fully packed`);
      return;
    }

    setPackedItems((items) => ({
      ...items,
      [matchedItem.sku]: items[matchedItem.sku] + 1
    }));
    setScanStatus("success");
    setScanMessage(`${matchedItem.name} added to packed items`);
    reset();
  };

  const clearPacking = () => {
    setPackedItems(orderManifest.reduce((items, item) => ({ ...items, [item.sku]: 0 }), {}));
    setScanStatus("idle");
    setScanMessage("");
    reset();
  };

  return (
    <BarcodeScannerLayout title="Dispatch Verification" subtitle="Validate packed items before dispatch handoff." activeZone="Packing Station 03">
      <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={handleSubmit(submitScan)} className="border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-r">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-textPrimary">Order WQ-2048</h2>
              <p className="mt-1 text-sm text-textSecondary">Priority dispatch to Mumbai FC.</p>
            </div>
            <ScanValidationBadge status={scanStatus} />
          </div>

          <div className="mt-5 rounded-lg border border-border bg-background p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-textPrimary">
                <ClipboardList className="h-4 w-4 text-primary" />
                <span>Packing Progress</span>
              </div>
              <span className="text-sm font-bold text-primary">{progress}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <label className="mt-5 block">
            <span className="text-sm font-semibold text-textPrimary">Scan Packed Item</span>
            <div className="mt-2 flex overflow-hidden rounded-md border border-border bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <div className="flex w-11 items-center justify-center border-r border-border bg-background text-textSecondary">
                <ScanLine className="h-5 w-5" />
              </div>
              <input
                {...register("barcode")}
                autoComplete="off"
                placeholder="WH-OIL-014"
                className="min-h-12 w-full border-0 bg-transparent px-3 text-base font-semibold text-textPrimary outline-none placeholder:text-textSecondary/60"
              />
            </div>
            {errors.barcode ? <span className="mt-1 flex items-center gap-1 text-sm font-medium text-danger"><AlertCircle className="h-4 w-4" />{errors.barcode.message}</span> : null}
          </label>

          <div className="mt-5 grid grid-cols-[1fr_auto] gap-3">
            <button
              type="submit"
              disabled={isSubmitting || isReadyToDispatch}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-bold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:bg-primary/50"
            >
              <ScanLine className="h-5 w-5" />
              {isReadyToDispatch ? "Packed Complete" : isSubmitting ? "Validating" : "Validate Scan"}
            </button>
            <button
              type="button"
              onClick={clearPacking}
              className="inline-flex min-h-12 w-12 items-center justify-center rounded-md border border-border bg-surface text-textSecondary transition hover:bg-background hover:text-textPrimary"
              aria-label="Reset packing progress"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          {scanMessage ? (
            <div className={`mt-5 rounded-md border p-3 ${scanStatus === "error" ? "border-danger/20 bg-danger/10 text-danger" : scanStatus === "warning" ? "border-warning/20 bg-warning/10 text-warning" : "border-success/20 bg-success/10 text-success"}`}>
              <div className="flex items-start gap-2 text-sm font-semibold">
                {scanStatus === "error" ? <PackageX className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>{scanMessage}</span>
              </div>
            </div>
          ) : null}

          {isReadyToDispatch ? (
            <div className="mt-5 flex items-center gap-3 rounded-md border border-success/20 bg-success/10 p-3 text-success">
              <Truck className="h-5 w-5 shrink-0" />
              <p className="text-sm font-bold">Order is ready for dispatch handoff.</p>
            </div>
          ) : null}
        </form>

        <aside className="p-4 sm:p-5">
          <h3 className="text-sm font-bold uppercase tracking-normal text-textSecondary">Order Manifest</h3>
          <div className="mt-3 overflow-hidden rounded-lg border border-border">
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-background text-xs uppercase tracking-normal text-textSecondary">
                  <tr>
                    <th className="border-b border-border px-3 py-3 font-bold">Item</th>
                    <th className="border-b border-border px-3 py-3 font-bold">Required</th>
                    <th className="border-b border-border px-3 py-3 font-bold">Packed</th>
                    <th className="border-b border-border px-3 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {orderManifest.map((item) => {
                    const packedQuantity = packedItems[item.sku];
                    const complete = packedQuantity >= item.required;
                    return (
                      <tr key={item.sku} className="transition hover:bg-background">
                        <td className="px-3 py-3">
                          <p className="font-bold text-textPrimary">{item.name}</p>
                          <p className="mt-0.5 text-textSecondary">{item.sku}</p>
                        </td>
                        <td className="px-3 py-3 font-semibold text-textPrimary">{item.required}</td>
                        <td className="px-3 py-3 font-semibold text-textPrimary">{packedQuantity}</td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-md px-2 py-1 text-xs font-bold ${complete ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                            {complete ? "Complete" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </div>
    </BarcodeScannerLayout>
  );
}
