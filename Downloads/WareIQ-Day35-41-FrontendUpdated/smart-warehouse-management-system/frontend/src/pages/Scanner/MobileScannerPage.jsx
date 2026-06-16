import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Scan, Check, X, Package } from 'lucide-react';
import { wareiqApi } from '../../services/wareiqApi';

export default function MobileScannerPage() {
  const { sessionKey } = useParams();
  const [session, setSession] = useState(null);
  const [barcode, setBarcode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const data = await wareiqApi.getScannerSession(sessionKey);
        setSession(data);
      } catch {
        setError('Invalid or expired scanner session.');
      } finally {
        setLoadingSession(false);
      }
    };
    if (sessionKey) loadSession();
  }, [sessionKey]);

  const handleScan = async () => {
    if (!barcode.trim()) return;
    setScanning(true); setResult(null); setError('');
    try {
      const data = await wareiqApi.mobileScannerScan({
        sessionKey,
        secret: session?.secret || '',
        barcode: barcode.trim(),
      });
      setResult(data);
      setBarcode('');
    } catch (e) {
      setError(e?.response?.data?.detail || 'Scan failed. Check barcode and try again.');
    } finally { setScanning(false); }
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session && error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <X className="w-12 h-12 text-danger mx-auto mb-3" />
          <h2 className="text-xl font-bold text-textPrimary mb-2">Session Invalid</h2>
          <p className="text-textSecondary text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-surface border-b border-border p-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
          <Scan className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-bold text-textPrimary text-sm">WareIQ Mobile Scanner</h1>
          <p className="text-xs text-textSecondary">{session?.mode || 'Inventory'} mode</p>
        </div>
      </div>

      {/* Scan Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {/* Result */}
        {result && (
          <div className="w-full max-w-sm p-4 bg-success/10 border border-success/20 rounded-2xl text-center animate-in fade-in">
            <Check className="w-8 h-8 text-success mx-auto mb-2" />
            <p className="font-semibold text-textPrimary">{result.product?.name || 'Item scanned'}</p>
            <p className="text-sm text-textSecondary mt-1">{result.message || 'Scan recorded'}</p>
          </div>
        )}

        {error && (
          <div className="w-full max-w-sm p-4 bg-danger/10 border border-danger/20 rounded-2xl text-center">
            <X className="w-6 h-6 text-danger mx-auto mb-2" />
            <p className="text-sm text-danger">{error}</p>
          </div>
        )}

        <div className="w-full max-w-sm space-y-4">
          <div className="text-center">
            <Package className="w-16 h-16 text-primary/20 mx-auto mb-3" />
            <p className="text-textSecondary text-sm">Point your device at a barcode or type it below</p>
          </div>

          <input
            type="text"
            className="w-full px-4 py-4 text-center text-xl font-mono rounded-2xl bg-surface border border-border text-textPrimary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            placeholder="Scan or type barcode..."
            value={barcode}
            onChange={e => setBarcode(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleScan(); }}
            autoFocus
          />

          <button
            onClick={handleScan}
            disabled={scanning || !barcode.trim()}
            className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {scanning ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Scan className="w-5 h-5" />Scan</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
