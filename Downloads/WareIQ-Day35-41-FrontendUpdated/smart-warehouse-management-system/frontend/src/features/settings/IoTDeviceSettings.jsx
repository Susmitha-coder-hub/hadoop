import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider, StatusIndicator } from '../../components/settings/SettingsComponents';
import { Cpu, Wifi, Radio, Thermometer, Droplets, RefreshCw, Activity, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const IoTDeviceSettings = () => {
  const [devices, setDevices] = useState([
    { id: 'R-01', name: 'RFID Reader - Zone A', type: 'Scanner', status: 'online', battery: 85 },
    { id: 'T-04', name: 'Temp Sensor - Cold Storage', type: 'Sensor', status: 'online', battery: 92 },
    { id: 'H-02', name: 'Humidity Sensor - Dry Area', type: 'Sensor', status: 'warning', battery: 12 },
    { id: 'G-09', name: 'Smart Gateway Hub', type: 'Gateway', status: 'online', battery: 100 },
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {devices.map((device) => (
          <SettingsCard key={device.id} className="relative group">
            <div className="absolute top-4 right-4">
               <StatusIndicator status={device.status} />
            </div>
            <div className="p-2 rounded-xl bg-white w-fit mb-4 text-text-secondary group-hover:text-primary transition-colors">
              {device.type === 'Scanner' ? <Radio size={24} /> : device.type === 'Gateway' ? <Wifi size={24} /> : <Thermometer size={24} />}
            </div>
            <h3 className="text-sm font-bold truncate">{device.name}</h3>
            <p className="text-[10px] text-text-secondary uppercase mb-4 tracking-widest">{device.id}</p>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-text-secondary">
                <span>BATTERY</span>
                <span className={device.battery < 20 ? "text-rose-500" : "text-emerald-500"}>{device.battery}%</span>
              </div>
              <div className="w-full h-1 bg-white rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${device.battery}%` }}
                  className={cn("h-full", device.battery < 20 ? "bg-rose-500" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]")}
                />
              </div>
            </div>
          </SettingsCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Sensor Calibration" description="Fine-tune device accuracy and reporting intervals" icon={Activity}>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-border">
                <div className="flex items-center gap-2 text-rose-500 mb-2">
                  <Thermometer size={16} />
                  <span className="text-xs font-bold uppercase">Temperature</span>
                </div>
                <SettingInput label="Offset (°C)" type="number" defaultValue="0.0" step="0.1" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-border">
                <div className="flex items-center gap-2 text-blue-500 mb-2">
                  <Droplets size={16} />
                  <span className="text-xs font-bold uppercase">Humidity</span>
                </div>
                <SettingInput label="Offset (%)" type="number" defaultValue="0" />
              </div>
            </div>
            <SettingsSlider label="Device Sync Interval" defaultValue={300} min={60} max={1800} unit=" sec" onChange={() => {}} />
            <Toggle label="Enable Live Health Monitoring" enabled={true} onChange={() => {}} />
          </div>
        </SettingsCard>

        <SettingsCard title="RFID Reader Config" icon={Radio}>
          <div className="space-y-4">
            <SettingInput label="Reader Sensitivity" type="range" min="1" max="10" defaultValue="7" />
            <div className="flex gap-4">
              <div className="flex-1">
                <SettingInput label="Transmission Power" placeholder="18 dBm" />
              </div>
              <div className="flex-1">
                <SettingInput label="Read Zone Limit (m)" placeholder="5.0" />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-border flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">Auto-Scan Cleanup</div>
                <div className="text-[10px] text-text-secondary uppercase">Remove ghost tags after 2s</div>
              </div>
              <Toggle enabled={true} onChange={() => {}} />
            </div>
          </div>
        </SettingsCard>
      </div>

      <SettingsCard title="Advanced IoT Data" icon={Layers}>
         <div className="flex flex-col md:flex-row gap-6">
           <div className="flex-1 space-y-4">
             <SettingInput label="MQTT Broker URL" defaultValue="mqtt://iot-broker.wareiq.internal" />
             <SettingInput label="Device API Key" type="password" value="••••••••••••••••" readOnly />
           </div>
           <div className="w-full md:w-64 aspect-square bg-white rounded-2xl p-4 flex flex-col items-center justify-center border border-border shadow-sm">
              <div className="relative w-32 h-32 mb-4">
                <motion.div 
                  className="absolute inset-0 border-2 border-primary rounded-full"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <div className="absolute inset-2 border border-primary/30 rounded-full flex items-center justify-center">
                  <Wifi size={40} className="text-primary animate-pulse" />
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Signal Optimization Active</span>
           </div>
         </div>
      </SettingsCard>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default IoTDeviceSettings;
