import { useEffect, useRef } from 'react';
import Quagga from '@ericblade/quagga2';

const BarcodeScanner = ({ onDetected, onError, active = true }) => {
  const scannerRef = useRef(null);
  const hasDetectedRef = useRef(false);
  const candidateRef = useRef({ code: "", count: 0 });

  useEffect(() => {
    if (!active || !scannerRef.current) return undefined;

    let isMounted = true;
    let hasStarted = false;
    hasDetectedRef.current = false;
    candidateRef.current = { code: "", count: 0 };

    const handleDetected = (result) => {
      const code = result?.codeResult?.code?.trim().replace(/\s+/g, "").toUpperCase();
      if (!code || hasDetectedRef.current) return;
      if (code.length < 3) return;

      const current = candidateRef.current;
      const count = current.code === code ? current.count + 1 : 1;
      candidateRef.current = { code, count };
      if (count < 2) return;

      hasDetectedRef.current = true;
      onDetected(code);
    };

    const config = {
      inputStream: {
        type: 'LiveStream',
        constraints: {
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 },
          facingMode: 'environment',
          aspectRatio: { min: 1, max: 2 },
        },
        target: scannerRef.current,
      },
      locator: {
        patchSize: 'medium',
        halfSample: true,
      },
      numOfWorkers: navigator.hardwareConcurrency || 4,
      decoder: {
        readers: ['code_128_reader', 'ean_reader', 'ean_8_reader', 'upc_reader', 'upc_e_reader'],
      },
      locate: true,
    };

    Quagga.offDetected(handleDetected);
    Quagga.onDetected(handleDetected);

    const clearScannerTarget = () => {
      if (!scannerRef.current) return;

      scannerRef.current.querySelectorAll('video').forEach((video) => {
        if (video.srcObject) {
          video.srcObject.getTracks().forEach((track) => {
            track.stop();
            track.enabled = false;
          });
          video.srcObject = null; // release camera lock
        }
      });
      scannerRef.current.querySelectorAll('video, canvas').forEach((el) => el.remove());
    };

    Quagga.init(config, (err) => {
      if (!isMounted) {
        if (!err) {
          try { Quagga.stop(); } catch {
            // Quagga may already be stopped during fast modal close/open cycles.
          }
          clearScannerTarget();
        }
        return;
      }

      if (err) {
        if (onError) onError(err);
        return;
      }

      Quagga.start();
      hasStarted = true;
    });

    return () => {
      isMounted = false;
      Quagga.offDetected(handleDetected);
      if (hasStarted) {
        try { Quagga.stop(); } catch {
          // Quagga may already be stopped during cleanup.
        }
      }
      clearScannerTarget();
    };
  }, [active, onDetected, onError]);

  return (
    <div
      ref={scannerRef}
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-border [&_canvas]:absolute [&_canvas]:inset-0 [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover [&_video]:absolute [&_video]:inset-0 [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
    >
      {!active ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-sm font-semibold text-white/70">
          Camera scanning is stopped
        </div>
      ) : null}
      {/* Viewfinder lines */}
      <div className="absolute inset-0 border-2 border-primary/30 m-8 rounded-lg pointer-events-none">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-primary/50 animate-pulse" />
      </div>
    </div>
  );
};

export default BarcodeScanner;
