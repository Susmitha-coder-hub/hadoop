export const SCAN_UPDATE_EVENT = 'wareiq:scan-update';

const STORAGE_KEY = 'wareiq:recent-scans';
const MAX_RECENT_SCANS = 8;

export const getRecentScanUpdates = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const recordScanUpdate = (scan) => {
  const payload = {
    id: `${Date.now()}-${scan.barcode || scan.sku || 'scan'}`,
    timestamp: new Date().toISOString(),
    ...scan,
  };
  const nextScans = [payload, ...getRecentScanUpdates()].slice(0, MAX_RECENT_SCANS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextScans));
  window.dispatchEvent(new CustomEvent(SCAN_UPDATE_EVENT, { detail: payload }));
  return payload;
};

export const addScanUpdateListener = (callback) => {
  const handleScan = (event) => callback(event.detail);
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) callback(getRecentScanUpdates()[0]);
  };

  window.addEventListener(SCAN_UPDATE_EVENT, handleScan);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(SCAN_UPDATE_EVENT, handleScan);
    window.removeEventListener('storage', handleStorage);
  };
};
