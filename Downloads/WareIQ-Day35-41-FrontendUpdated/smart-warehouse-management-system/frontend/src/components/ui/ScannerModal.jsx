import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Play, Square, Zap } from 'lucide-react';
import Modal from './Modal';
import BarcodeScanner from '../common/BarcodeScanner';
import { showToast } from '../../utils/toast';

const ScannerModal = ({ isOpen, onClose, onScan }) => {
  const [error, setError] = useState(null);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isHandlingScan, setIsHandlingScan] = useState(false);
  const isHandlingScanRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onCloseRef.current = onClose;
    onScanRef.current = onScan;
  }, [onClose, onScan]);

  const handleError = useCallback((err) => {
    console.error('Scanner Error:', err);
    const message = err.name === 'NotAllowedError'
      ? 'Camera access denied. Please enable it in your browser settings.'
      : 'Failed to access camera. Make sure no other app is using it.';

    setError(message);
    showToast.error(message);
  }, []);

  const toggleCamera = useCallback(() => {
    setError(null);
    setIsCameraOn((current) => !current);
  }, []);

  const startCamera = useCallback(() => {
    setError(null);
    setIsCameraOn(true);
  }, []);

  const resetScannerState = useCallback(() => {
    setError(null);
    setIsCameraOn(true);
    isHandlingScanRef.current = false;
    setIsHandlingScan(false);
  }, []);

  const handleClose = useCallback(() => {
    resetScannerState();
    onClose();
  }, [onClose, resetScannerState]);

  const handleDetected = useCallback(async (code) => {
    if (isHandlingScanRef.current) return;
    isHandlingScanRef.current = true;
    setIsHandlingScan(true);
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
    try {
      await Promise.resolve(onScanRef.current(code));
      resetScannerState();
      onCloseRef.current();
    } catch (err) {
      handleError(err);
    } finally {
      isHandlingScanRef.current = false;
      setIsHandlingScan(false);
    }
  }, [handleError, resetScannerState]);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Scan Product Barcode">
      <div className="space-y-6">
        {error ? (
          <div className="p-8 text-center bg-danger/5 rounded-2xl border border-danger/10">
            <Camera className="mx-auto mb-4 text-danger" size={48} />
            <p className="text-text-primary font-medium">{error}</p>
            <button
              type="button"
              onClick={startCamera}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover"
            >
              <Play className="h-4 w-4" />
              Retry Camera
            </button>
          </div>
        ) : (
          <div className="relative">
            <BarcodeScanner onDetected={handleDetected} onError={handleError} active={isOpen && isCameraOn} />
            
            <div className="mt-4 flex items-center justify-between px-2">
              <div className="flex items-center gap-2 text-text-secondary text-sm">
                {isCameraOn ? (
                  <Zap size={16} className="text-warning fill-warning" />
                ) : (
                  <CameraOff size={16} className="text-text-secondary" />
                )}
                <span>{isHandlingScan ? 'Processing scan' : isCameraOn ? 'Align barcode within the frame' : 'Camera scanning stopped'}</span>
              </div>
              <button 
                type="button"
                onClick={toggleCamera}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm font-bold text-text-secondary transition hover:bg-background hover:text-text-primary"
                title={isCameraOn ? 'Stop camera scanning' : 'Start camera scanning'}
              >
                {isCameraOn ? <Square size={16} /> : <Play size={16} />}
                {isCameraOn ? 'Stop Camera' : 'Start Camera'}
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-center border-t border-border pt-4">
          <button 
            onClick={handleClose}
            className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ScannerModal;
