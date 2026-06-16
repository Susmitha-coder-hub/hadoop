import { useEffect } from 'react';

const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key, ctrlKey, shiftKey, metaKey } = event;
      
      Object.entries(shortcuts).forEach(([shortcut, callback]) => {
        const keys = shortcut.split('+').map(k => k.trim().toLowerCase());
        
        const isCtrl = keys.includes('ctrl') || keys.includes('cmd');
        const isShift = keys.includes('shift');
        const targetKey = keys.find(k => k !== 'ctrl' && k !== 'cmd' && k !== 'shift');
        
        if (
          (isCtrl === (ctrlKey || metaKey)) &&
          (isShift === shiftKey) &&
          (key.toLowerCase() === targetKey)
        ) {
          event.preventDefault();
          callback();
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};

export default useKeyboardShortcuts;
