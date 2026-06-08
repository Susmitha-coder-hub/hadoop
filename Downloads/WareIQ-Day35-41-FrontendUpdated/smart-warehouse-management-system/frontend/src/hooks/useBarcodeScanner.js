import { useState, useCallback } from 'react';
import { showToast } from '../utils/toast';

const useBarcodeScanner = () => {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const openScanner = useCallback(() => {
    setIsScannerOpen(true);
  }, []);

  const closeScanner = useCallback(() => {
    setIsScannerOpen(false);
  }, []);

  const handleScan = useCallback((code) => {
    setScanResult(code);
    setIsScannerOpen(false);
    // Tactile feedback (vibration) if supported
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
    showToast.success(`Item Scanned successfully: ${code}`);
  }, []);

  return {
    isScannerOpen,
    scanResult,
    openScanner,
    closeScanner,
    handleScan,
    setScanResult
  };
};

export default useBarcodeScanner;
