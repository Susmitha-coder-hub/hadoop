import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { Bell, Mail, MessageSquare, Monitor, AlertCircle, Truck, ShieldAlert, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';

const NotificationSettings = () => {
  const [channels, setChannels] = useState({
    email: true,
    sms: false,
    push: true,
    slack: true,
  });

  const [alerts, setAlerts] = useState({
    lowStock: true,
    sensorBreach: true,
    dispatch: true,
    escalation: true,
    sounds: true,
  });

  const notificationTypes = [
    { id: 'lowStock', label: 'Low Stock Alerts', icon: AlertCircle, color: 'text-amber-500' },
    { id: 'sensorBreach', label: 'Sensor Breach / Security', icon: ShieldAlert, color: 'text-rose-500' },
    { id: 'dispatch', label: 'Order Dispatch Success', icon: Truck, color: 'text-emerald-500' },
    { id: 'escalation', label: 'Management Escalations', icon: AlertCircle, color: 'text-indigo-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <SettingsCard title="Email" icon={Mail} className="lg:col-span-1">
          <Toggle enabled={channels.email} onChange={(val) => setChannels({...channels, email: val})} />
        </SettingsCard>
        <SettingsCard title="SMS" icon={Smartphone} className="lg:col-span-1">
          <Toggle enabled={channels.sms} onChange={(val) => setChannels({...channels, sms: val})} />
        </SettingsCard>
        <SettingsCard title="Push" icon={Monitor} className="lg:col-span-1">
          <Toggle enabled={channels.push} onChange={(val) => setChannels({...channels, push: val})} />
        </SettingsCard>
        <SettingsCard title="Integration" icon={MessageSquare} className="lg:col-span-1">
          <Toggle enabled={channels.slack} onChange={(val) => setChannels({...channels, slack: val})} />
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SettingsCard title="Trigger Rules" description="What should trigger a notification?" icon={Bell}>
            <div className="space-y-4">
              {notificationTypes.map((type) => (
                <div key={type.id} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-border hover:neon-border transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={cn("p-2 rounded-lg bg-current/10 shadow-sm transition-all", type.color)}>
                      <type.icon size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{type.label}</div>
                      <div className="text-xs text-text-secondary">Instant notification when triggered</div>
                    </div>
                  </div>
                  <Toggle enabled={alerts[type.id]} onChange={(val) => setAlerts({...alerts, [type.id]: val})} />
                </div>
              ))}
            </div>
          </SettingsCard>
        </div>

        <div className="space-y-6">
          <SettingsCard title="Alert Customization" icon={Volume2}>
            <div className="space-y-6">
              <Toggle label="Sound Effects" enabled={alerts.sounds} onChange={(val) => setAlerts({...alerts, sounds: val})} />
              <SettingsSlider label="Alert Volume" defaultValue={80} unit="%" onChange={() => {}} />
              <div className="pt-4 border-t border-border">
                <label className="text-xs font-semibold text-text-secondary ml-1 mb-2 block uppercase tracking-tighter">Notification Sound</label>
                <select className="glass-input w-full bg-white text-sm">
                  <option>Futuristic Ping</option>
                  <option>Warehouse Alarm</option>
                  <option>Soft Pulse</option>
                  <option>Tech Alert</option>
                </select>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard title="Escalation Timer" icon={Clock}>
            <div className="space-y-4">
              <SettingsSlider label="Auto-Ack Timer (Min)" defaultValue={15} min={1} max={120} unit=" min" onChange={() => {}} />
              <p className="text-[10px] text-text-secondary leading-relaxed uppercase font-bold">
                Unacknowledged severe alerts will be escalated after this duration.
              </p>
            </div>
          </SettingsCard>
        </div>
      </div>

      <SettingsCard title="Preview Notification" className="overflow-hidden">
        <motion.div 
          initial={{ x: 300, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          className="flex items-center gap-4 p-4 rounded-xl bg-slate-900 border border-primary/30 shadow-[0_0_20px_rgba(20,184,166,0.2)] max-w-sm ml-auto"
        >
          <div className="p-2 rounded-lg bg-primary/20 text-primary">
            <Package size={20} />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold text-white">WareIQ Notification</div>
            <div className="text-[10px] text-slate-400 leading-tight">Stock level for SKU-4092 is below threshold (12 units remaining).</div>
          </div>
          <div className="text-[10px] text-slate-500">Just now</div>
        </motion.div>
      </SettingsCard>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';
import { Smartphone as User, User as UserIcon } from 'lucide-react'; // Fix for imports in my mental state
import { Clock } from 'lucide-react';

export default NotificationSettings;
