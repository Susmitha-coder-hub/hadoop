import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Keyboard, RotateCcw, ScanLine } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import BarcodeScanner from "../../src/components/common/BarcodeScanner";
import { wareiqApi } from "../../src/services/wareiqApi";

const scanDetailFields = [
  ["Action", "action"],
  ["SKU", "sku"],
  ["Product", "name"],
  ["Barcode", "barcode"],
  ["Stock", "quantity"],
  ["Change", "quantityChange"],
  ["Zone", "zone"],
  ["Aisle / Row", "aisleRow"],
  ["Bin", "binLocation"],
  ["Reorder Level", "reorderLevel"],
  ["Unit Price", "unitPrice"],
  ["Supplier", "supplierName"],
  ["Expiry Date", "expiryDate"],
];

const normalizeScanResult = (result) => ({
  ...result,
  binLocation: result.binLocation ?? result.bin_location,
  quantityChange: result.quantityChange ?? result.quantity_change,
  reorderLevel: result.reorderLevel ?? result.reorder_level,
  unitPrice: result.unitPrice ?? result.unit_price,
  supplierName: result.supplierName ?? result.supplier_name ?? result.supplier ?? "-",
  expiryDate: result.expiryDate ?? result.expiry_date,
  aisleRow: `${result.aisle || "-"} / ${result.row || "-"}`,
});

const formatDetailValue = (key, value) => {
  if (key === "quantityChange") return Number(value) > 0 ? `+${value}` : value;
  if (key === "unitPrice") return value ? `Rs. ${value}` : "Rs. 0";
  if (key === "expiryDate") return value || "Not set";
  return value ?? "-";
};

export default function MobileScannerPage() {
  const { sessionKey } = useParams();
  const [searchParams] = useSearchParams();
  const secret = searchParams.get("s") || "";
  const [manualBarcode, setManualBarcode] = useState("");
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanNonce, setScanNonce] = useState(0);
  const [lastScan, setLastScan] = useState(null);
  const [error, setError] = useState("");

  const isReady = useMemo(() => Boolean(sessionKey && secret), [secret, sessionKey]);

  const processBarcode = useCallback(async (barcodeValue) => {
    const barcode = barcodeValue.trim();
    if (!barcode || isProcessing) return;

    setIsProcessing(true);
    setError("");

    try {
      const result = normalizeScanResult(await wareiqApi.mobileScannerScan({ sessionKey, secret, barcode }));
      setLastScan(result);
      setManualBarcode("");
      setScanNonce((value) => value + 1);
      if ("vibrate" in navigator) navigator.vibrate(160);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Unable to scan product for this QR session");
      setScanNonce((value) => value + 1);
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, secret, sessionKey]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await processBarcode(manualBarcode);
  };

  const handleCameraError = useCallback((err) => {
    setError(err.name === "NotAllowedError" ? "Camera permission is blocked on this mobile browser." : "Unable to start the camera scanner.");
  }, []);

  return (
    <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="min-h-screen bg-background p-4 text-textPrimary">
      <div className="mx-auto max-w-xl space-y-4">
        <header className="rounded-lg border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary">
              <ScanLine className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-textPrimary">Mobile Barcode Scanner</h1>
              <p className="text-sm font-semibold text-textSecondary">Linked to the desktop scanner session.</p>
            </div>
          </div>
        </header>

        {!isReady ? (
          <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-sm font-semibold text-danger">
            This scanner QR is missing session details. Refresh the QR on the desktop Scanner page.
          </div>
        ) : (
          <>
            <section className="rounded-lg border border-border bg-surface p-3 shadow-sm">
              <BarcodeScanner
                key={scanNonce}
                active={isCameraOn && !isProcessing}
                onDetected={processBarcode}
                onError={handleCameraError}
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-textSecondary">{isProcessing ? "Processing scan" : "Align product barcode inside the frame"}</p>
                <button
                  type="button"
                  onClick={() => setIsCameraOn((value) => !value)}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-bold text-textPrimary"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isCameraOn ? "Pause" : "Resume"}
                </button>
              </div>
            </section>

            <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-4 shadow-sm">
              <label className="block">
                <span className="text-sm font-bold text-textPrimary">Manual Barcode</span>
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
              <button type="submit" disabled={isProcessing} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover disabled:opacity-60">
                <ScanLine className="h-4 w-4" />
                {isProcessing ? "Processing" : "Submit Barcode"}
              </button>
            </form>

            {error ? (
              <div className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 p-4 text-sm font-semibold text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            {lastScan ? (
              <section className="rounded-lg border border-border bg-surface p-4 shadow-sm">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="h-5 w-5" />
                  <h2 className="text-lg font-bold">Scan Complete</h2>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  {scanDetailFields.map(([label, key]) => (
                    <Info key={key} label={label} value={formatDetailValue(key, lastScan[key])} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </motion.main>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <p className="text-xs font-bold uppercase tracking-normal text-textSecondary">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-textPrimary">{value || "-"}</p>
    </div>
  );
}
