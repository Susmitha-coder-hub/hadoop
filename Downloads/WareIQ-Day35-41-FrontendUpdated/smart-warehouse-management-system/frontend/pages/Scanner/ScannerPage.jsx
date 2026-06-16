import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, ClipboardCheck, Keyboard, PackagePlus, QrCode, RefreshCw, ScanLine } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import KpiCard from "../../components/wareiq/KpiCard";
import SectionHeader from "../../components/wareiq/SectionHeader";
import ScannerModal from "../../src/components/ui/ScannerModal";
import { wareiqApi } from "../../src/services/wareiqApi";
import { createQrSvg } from "../../src/utils/qrCode";
import { getRecentScanUpdates, recordScanUpdate } from "../../src/utils/scanRealtime";
import { showToast } from "../../src/utils/toast";

const modeOptions = [
  {
    id: "receive",
    label: "Receive Stock",
    helper: "Adds scanned items to inventory",
    icon: PackagePlus,
  },
  {
    id: "pick",
    label: "Pick / Dispatch",
    helper: "Confirms scanned pick and reduces stock",
    icon: ClipboardCheck,
  },
];

const productDetailFields = [
  ["Product", "name"],
  ["SKU", "sku"],
  ["Barcode", "barcode"],
  ["Zone", "zone"],
  ["Aisle / Row", "aisleRow"],
  ["Bin Location", "binLocation"],
  ["Quantity", "quantity"],
  ["Reorder Level", "reorderLevel"],
  ["Unit Price", "unitPrice"],
  ["Supplier", "supplierName"],
  ["Expiry Date", "expiryDate"],
];

const normalizeProductScan = (product) => ({
  ...product,
  productId: product.productId ?? product.product_id ?? product.id,
  binLocation: product.binLocation ?? product.bin_location,
  pickConfirmationStatus: product.pickConfirmationStatus ?? product.pick_confirmation_status,
  reorderLevel: product.reorderLevel ?? product.reorder_level,
  unitPrice: product.unitPrice ?? product.unit_price,
  supplierName: product.supplierName ?? product.supplier_name ?? product.supplier ?? "-",
  expiryDate: product.expiryDate ?? product.expiry_date,
  aisleRow: `${product.aisle || "-"} / ${product.row || "-"}`,
});

const formatDetailValue = (key, value) => {
  if (key === "unitPrice") return value ? `Rs. ${value}` : "Rs. 0";
  if (key === "expiryDate") return value || "Not set";
  return value ?? "-";
};

export default function ScannerPage() {
  const [mode, setMode] = useState("receive");
  const [quantity, setQuantity] = useState(1);
  const [manualBarcode, setManualBarcode] = useState("");
  const [orderId, setOrderId] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const [error, setError] = useState("");
  const [recentScans, setRecentScans] = useState(() => getRecentScanUpdates());
  const [scannerSession, setScannerSession] = useState(null);
  const [sessionError, setSessionError] = useState("");
  const [isSessionLoading, setIsSessionLoading] = useState(false);

  const activeMode = useMemo(() => modeOptions.find((item) => item.id === mode), [mode]);
  const lastQuantity = lastScan?.quantity ?? "-";
  const lastChange = lastScan?.quantityChange ? `${lastScan.quantityChange > 0 ? "+" : ""}${lastScan.quantityChange}` : "-";

  const mobileScannerUrl = useMemo(() => {
    if (!scannerSession?.session_key || !scannerSession?.secret) return "";
    return `${window.location.origin}/m/${scannerSession.session_key}?s=${encodeURIComponent(scannerSession.secret)}`;
  }, [scannerSession]);

  const mobileScannerQr = useMemo(() => {
    if (!mobileScannerUrl) return "";
    console.log("URL length:", mobileScannerUrl.length);
    try {
      return createQrSvg(mobileScannerUrl);
    } catch (e) {
      console.error("QR Error:", e.message);
      return "";
    }
  }, [mobileScannerUrl]);

  const createMobileSession = useCallback(async () => {
    setIsSessionLoading(true);
    setSessionError("");
    try {
      const session = await wareiqApi.createScannerSession({ mode, quantity, orderId });
      setScannerSession(session);
    } catch (err) {
      setSessionError(err.response?.data?.detail || err.message || "Unable to create mobile scanner QR");
    } finally {
      setIsSessionLoading(false);
    }
  }, [mode, orderId, quantity]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      createMobileSession();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [createMobileSession]);

  useEffect(() => {
    if (!scannerSession?.session_key) return;
    const syncSession = async () => {
      try {
        const session = await wareiqApi.updateScannerSession(scannerSession.session_key, { mode, quantity, orderId });
        setScannerSession(session);
        setSessionError("");
      } catch (err) {
        setSessionError(err.response?.data?.detail || err.message || "Unable to sync mobile scanner session");
      }
    };
    syncSession();
  }, [mode, orderId, quantity, scannerSession?.session_key]);

  const runBarcodeOperation = async (barcodeValue) => {
    const barcode = barcodeValue.trim();
    if (!barcode) {
      setError("Barcode is required");
      return;
    }

    const operationQuantity = Math.max(1, Number(quantity || 1));
    setIsProcessing(true);
    setError("");

    try {
      let scanResult;
      if (mode === "receive") {
        const product = normalizeProductScan(await wareiqApi.barcodeLookup(barcode));
        await wareiqApi.stockIn({
          productId: product.product_id,
          quantity: operationQuantity,
          note: `Barcode receiving scan ${barcode}`,
        });
        const updatedProduct = normalizeProductScan(await wareiqApi.barcodeLookup(barcode));
        scanResult = {
          ...updatedProduct,
          mode,
          action: "Stock Received",
          barcode,
          quantityChange: operationQuantity,
          status: "success",
        };
      } else {
        const updatedProduct = normalizeProductScan(await wareiqApi.confirmBarcodePick(barcode, orderId));
        scanResult = {
          ...updatedProduct,
          mode,
          action: "Pick Confirmed",
          barcode,
          quantityChange: -1,
          orderId: orderId || null,
          status: updatedProduct.pickConfirmationStatus,
        };
      }

      const recordedScan = recordScanUpdate(scanResult);
      setLastScan(recordedScan);
      setRecentScans(getRecentScanUpdates());
      setManualBarcode("");
      showToast.success(`${scanResult.action}: ${scanResult.sku}`);
    } catch (err) {
      const message = err.response?.data?.detail || err.message || "Unable to process barcode scan";
      setError(message);
      showToast.error(message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const submitManualScan = async (event) => {
    event.preventDefault();
    await runBarcodeOperation(manualBarcode);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="min-h-screen bg-background p-4 text-textPrimary sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <SectionHeader
          title="Barcode Scanning"
          description="Use barcode scans for live warehouse updates instead of sensor feeds."
          actions={
            <button type="button" onClick={() => setIsScannerOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover">
              <ScanLine className="h-4 w-4" />
              Open Camera Scanner
            </button>
          }
        />

        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard title="Last Updated SKU" value={lastScan?.sku || "-"} helper={lastScan?.action || "Waiting for scan"} icon={ScanLine} tone="primary" />
          <KpiCard title="Quantity Change" value={lastChange} helper="From latest barcode operation" icon={activeMode?.icon} tone={mode === "receive" ? "success" : "warning"} />
          <KpiCard title="Current Stock" value={lastQuantity} helper="Backend value after scan" icon={CheckCircle2} tone="success" />
        </div>

        {lastScan ? (
          <section className="rounded-lg border border-border bg-surface p-4 shadow-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-textPrimary">Last Scanned Product Details</h2>
                <p className="text-sm font-semibold text-textSecondary">{lastScan.name}</p>
              </div>
              <p className="text-sm font-bold text-success">{lastScan.action}</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {productDetailFields.map(([label, key]) => (
                <InfoBlock key={key} label={label} value={formatDetailValue(key, lastScan[key])} />
              ))}
            </div>
          </section>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
            <h2 className="text-lg font-bold text-textPrimary">Scan Operation</h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {modeOptions.map((item) => {
                const Icon = item.icon;
                const isActive = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`flex items-center gap-3 rounded-md border p-3 text-left transition ${isActive ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-textPrimary hover:border-primary/40"}`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold">{item.label}</span>
                      <span className="mt-0.5 block text-xs font-semibold text-textSecondary">{item.helper}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={submitManualScan} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-sm font-bold text-textPrimary">Barcode</span>
                <div className="mt-2 flex overflow-hidden rounded-md border border-border bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                  <div className="flex w-11 items-center justify-center border-r border-border text-textSecondary">
                    <Keyboard className="h-5 w-5" />
                  </div>
                  <input
                    value={manualBarcode}
                    onChange={(event) => setManualBarcode(event.target.value)}
                    className="h-11 w-full border-0 bg-transparent px-3 text-sm font-semibold text-textPrimary outline-none"
                    placeholder="890000000001"
                  />
                </div>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-bold text-textPrimary">Receive Qty</span>
                  <input
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    type="number"
                    min="1"
                    disabled={mode !== "receive"}
                    className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-bold text-textPrimary">Order ID</span>
                  <input
                    value={orderId}
                    onChange={(event) => setOrderId(event.target.value)}
                    type="number"
                    min="1"
                    disabled={mode !== "pick"}
                    className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
                    placeholder="Optional"
                  />
                </label>
              </div>

              {error ? (
                <div className="flex items-start gap-2 rounded-md border border-danger/20 bg-danger/10 p-3 text-sm font-semibold text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row">
                <button type="submit" disabled={isProcessing} className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:bg-primary/50">
                  <Keyboard className="h-4 w-4" />
                  {isProcessing ? "Processing" : "Submit Barcode"}
                </button>
                <button type="button" onClick={() => setIsScannerOpen(true)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">
                  <ScanLine className="h-4 w-4" />
                  Camera Scan
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-5">
            <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-textPrimary">
                    <QrCode className="h-5 w-5 text-primary" />
                    Mobile Scanner QR
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-textSecondary">Scan this QR on a phone to open the live barcode scanner for this login session.</p>
                </div>
                <button
                  type="button"
                  onClick={createMobileSession}
                  disabled={isSessionLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-bold text-textPrimary transition hover:border-primary/40 disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${isSessionLoading ? "animate-spin" : ""}`} />
                  Refresh QR
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-[180px_1fr]">
                <div className="flex h-[180px] w-[180px] items-center justify-center rounded-lg border border-border bg-white p-3">
                  {mobileScannerQr ? (
                    <img src={mobileScannerQr} alt="Mobile scanner session QR" className="h-full w-full" />
                  ) : (
                    <span className="text-center text-xs font-bold text-textSecondary">QR unavailable</span>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="rounded-md border border-border bg-background p-3">
                    <p className="text-xs font-bold uppercase tracking-normal text-textSecondary">Session Mode</p>
                    <p className="mt-1 text-sm font-bold text-textPrimary">{activeMode?.label} · Qty {mode === "receive" ? quantity || 1 : 1}</p>
                  </div>
                  <div className="rounded-md border border-border bg-background p-3">
                    <p className="text-xs font-bold uppercase tracking-normal text-textSecondary">Mobile Link</p>
                    <p className="mt-1 break-all text-xs font-semibold text-textPrimary">{mobileScannerUrl || "Creating session..."}</p>
                  </div>
                  {sessionError ? (
                    <div className="rounded-md border border-danger/20 bg-danger/10 p-3 text-sm font-semibold text-danger">{sessionError}</div>
                  ) : (
                    <p className="text-xs font-semibold text-textSecondary">The QR is renewed when a new scanner session is created and revoked during logout.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface shadow-sm">
              <div className="border-b border-border p-4">
                <h2 className="text-lg font-bold text-textPrimary">Realtime Barcode Updates</h2>
                <p className="mt-1 text-sm font-semibold text-textSecondary">Latest scan activity from this browser session.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-background text-xs uppercase tracking-normal text-textSecondary">
                    <tr>
                      <th className="border-b border-border px-4 py-3 font-bold">Action</th>
                      <th className="border-b border-border px-4 py-3 font-bold">SKU</th>
                      <th className="border-b border-border px-4 py-3 font-bold">Barcode</th>
                      <th className="border-b border-border px-4 py-3 font-bold">Change</th>
                      <th className="border-b border-border px-4 py-3 font-bold">Stock</th>
                      <th className="border-b border-border px-4 py-3 font-bold">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentScans.length ? recentScans.map((scan) => (
                      <tr key={scan.id} className="hover:bg-background">
                        <td className="px-4 py-3 font-bold text-textPrimary">{scan.action}</td>
                        <td className="px-4 py-3 font-semibold text-textPrimary">{scan.sku}</td>
                        <td className="px-4 py-3 text-textSecondary">{scan.barcode}</td>
                        <td className={`px-4 py-3 font-bold ${Number(scan.quantityChange) >= 0 ? "text-success" : "text-warning"}`}>{Number(scan.quantityChange) > 0 ? "+" : ""}{scan.quantityChange}</td>
                        <td className="px-4 py-3 font-semibold text-textPrimary">{scan.quantity}</td>
                        <td className="px-4 py-3 text-textSecondary">{new Date(scan.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="6" className="px-4 py-8 text-center text-sm font-semibold text-textSecondary">No barcode scans yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>

      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={runBarcodeOperation}
      />
    </motion.div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <p className="text-xs font-bold uppercase tracking-normal text-textSecondary">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-textPrimary">{value}</p>
    </div>
  );
}
