import { Grid3X3, Layers, Maximize2, Tag, Warehouse, Zap } from 'lucide-react';
import { SettingInput, SettingsCard, SettingsSlider, StatusIndicator, Toggle } from '../../components/settings/SettingsComponents';
import WarehouseLayout3D from './WarehouseLayout3D';

const WarehouseConfig = ({ config, loading, error }) => {
  const zones = config?.zone_map || [];

  if (loading) {
    return <SettingsCard title="General Configuration" icon={Warehouse}>Loading warehouse settings from backend...</SettingsCard>;
  }

  if (error) {
    return <SettingsCard title="General Configuration" icon={Warehouse}><p className="text-sm text-rose-500">{error}</p></SettingsCard>;
  }

  return (
    <div className="space-y-6">
      <SettingsCard title="General Configuration" icon={Warehouse}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SettingInput label="Inventory Footprint" value={config?.name || ''} readOnly />
          <div className="grid grid-cols-2 gap-4">
            <SettingInput label="Zone Count" type="number" value={config?.zones || 0} readOnly />
            <SettingInput label="Total Bins" type="number" value={config?.bins || 0} readOnly />
          </div>
        </div>
      </SettingsCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SettingsCard title="Warehouse Layout Preview" description="Interactive 3D model from live product locations" icon={Grid3X3}>
            <div className="relative">
              <WarehouseLayout3D zones={zones} />
              <div className="absolute right-4 top-4 flex gap-2">
                <StatusIndicator status="online" label="Backend Synced" />
              </div>
            </div>
          </SettingsCard>
        </div>

        <div className="space-y-6">
          <SettingsCard title="Storage Metrics" icon={Maximize2}>
            <SettingsSlider label="Current Stock Capacity" value={config?.max_capacity || 0} unit="%" onChange={() => {}} />
            <p className="text-xs text-text-secondary mt-2">
              Calculated from live stock quantity against reorder-level baseline.
            </p>
          </SettingsCard>

          <SettingsCard title="Smart Integrations" icon={Zap}>
            <div className="space-y-3">
              <Toggle label="Active Scanner Sessions" enabled={(config?.active_scanner_sessions || 0) > 0} onChange={() => {}} />
              <Toggle label="Bin Locations Available" enabled={!!config?.has_bin_locations} onChange={() => {}} />
              <Toggle label="Forecast Data Available" enabled={!!config?.has_forecast_data} onChange={() => {}} />
            </div>
          </SettingsCard>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SettingsCard title="Shelving Structure" icon={Layers}>
          <div className="space-y-4">
            <div className="flex justify-between p-3 rounded-xl bg-background border border-border">
              <span className="text-sm">Max aisle index</span>
              <span className="text-sm font-bold">{config?.racks_per_zone || 0}</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-background border border-border">
              <span className="text-sm">Max row index</span>
              <span className="text-sm font-bold">{config?.shelves_per_rack || 0}</span>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title="Identification Labels" icon={Tag}>
          <div className="space-y-4">
            <SettingInput label="Barcode Format" value={config?.barcode_format || ''} readOnly />
            <div className="grid grid-cols-2 gap-4">
              <SettingInput label="Detected SKU Prefix" value={config?.sku_prefix || ''} readOnly />
              <SettingInput label="Detected SKU Suffix" value={config?.sku_suffix || ''} readOnly />
            </div>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default WarehouseConfig;
