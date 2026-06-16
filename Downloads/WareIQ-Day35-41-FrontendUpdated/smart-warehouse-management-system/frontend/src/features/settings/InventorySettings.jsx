import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { Package, AlertTriangle, RefreshCcw, Target, Hash, Calendar, Layers } from 'lucide-react';

const InventorySettings = () => {
  const [settings, setSettings] = useState({
    lowStockThreshold: 200,
    reorderQty: 1000,
    autoReorder: false,
    expiryWarningDays: 30,
    cycleCountingFreq: 7,
    accuracyTarget: 99.5,
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard 
          title="Stock Thresholds" 
          description="Configure reorder points and automated restocking"
          icon={Package}
        >
          <div className="space-y-6">
            <SettingsSlider 
              label="Low Stock Alert Threshold" 
              value={settings.lowStockThreshold} 
              max={1000} 
              unit=" units"
              onChange={(val) => setSettings({...settings, lowStockThreshold: val})} 
            />
            <SettingsSlider 
              label="Standard Reorder Quantity" 
              value={settings.reorderQty} 
              max={5000} 
              unit=" units"
              onChange={(val) => setSettings({...settings, reorderQty: val})} 
            />
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
              <Toggle 
                label="Automatic Reordering" 
                description="System will auto-generate POs when stock is low"
                enabled={settings.autoReorder}
                onChange={(val) => setSettings({...settings, autoReorder: val})}
              />
            </div>
          </div>
        </SettingsCard>

        <SettingsCard 
          title="Inventory Cycle Counting" 
          description="Physical stock verification frequency"
          icon={RefreshCcw}
        >
          <div className="space-y-6">
            <SettingsSlider 
              label="Audit Frequency (Days)" 
              value={settings.cycleCountingFreq} 
              min={1} 
              max={30} 
              unit=" days"
              onChange={(val) => setSettings({...settings, cycleCountingFreq: val})} 
            />
            <SettingsSlider 
              label="Stock Accuracy Target" 
              value={settings.accuracyTarget} 
              min={90} 
              max={100} 
              step={0.1}
              unit="%"
              onChange={(val) => setSettings({...settings, accuracyTarget: val})} 
            />
            <div className="pt-4 border-t border-border">
               <div className="flex items-center gap-3 text-sm text-text-secondary">
                 <Target size={16} className="text-primary" />
                 Last full audit completed 4 days ago
               </div>
            </div>
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SettingsCard title="Expiry Alerts" icon={Calendar}>
          <div className="space-y-4">
             <SettingInput label="Warning Horizon" type="number" value={settings.expiryWarningDays} unit="days" />
             <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">
               Items expiring within this range will be flagged for priority picking.
             </p>
          </div>
        </SettingsCard>

        <SettingsCard title="Dead Stock Removal" icon={AlertTriangle}>
          <div className="space-y-4">
             <SettingInput label="Threshold (Months)" type="number" defaultValue="6" />
             <Toggle label="Auto-flag Dead Stock" enabled={true} onChange={() => {}} />
          </div>
        </SettingsCard>

        <SettingsCard title="SKU Management" icon={Hash}>
          <div className="space-y-4">
             <SettingInput label="SKU Pattern" placeholder="WIQ-{{CAT}}-{{NUM}}" />
             <Toggle label="Check for Duplicates" enabled={true} onChange={() => {}} />
          </div>
        </SettingsCard>
      </div>

      <SettingsCard title="Advanced Tracking" icon={Layers}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {['LIFO Tracking', 'FIFO Tracking', 'Serial Number Tracking', 'Batch Management'].map(item => (
            <div key={item} className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
              <span className="text-xs font-semibold">{item}</span>
              <Toggle enabled={true} onChange={() => {}} />
            </div>
          ))}
        </div>
      </SettingsCard>
    </div>
  );
};

export default InventorySettings;
