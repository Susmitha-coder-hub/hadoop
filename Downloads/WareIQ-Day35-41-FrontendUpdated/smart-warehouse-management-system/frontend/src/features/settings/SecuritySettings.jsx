import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { Shield, Lock, Smartphone, Globe, Eye, EyeOff, AlertTriangle, Key, History } from 'lucide-react';

const SecuritySettings = () => {
  const [security, setSecurity] = useState({
    passwordPolicy: 'strong',
    sessionTimeout: 30,
    deviceAuth: true,
    ipRestriction: false,
    encryption: true,
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Auth Policies" icon={Shield}>
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-text-secondary uppercase px-1">Password Complexity</label>
              <div className="grid grid-cols-3 gap-2">
                {['Standard', 'Strong', 'Enterprise'].map(p => (
                  <button key={p} className={cn(
                    "py-2 rounded-xl border text-[10px] font-bold transition-all",
                    security.passwordPolicy === p.toLowerCase() 
                      ? "bg-primary/10 border-primary text-primary" 
                      : "border-border"
                  )}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <SettingsSlider 
              label="Auto Session Timeout (Min)" 
              value={security.sessionTimeout} 
              max={120} 
              unit=" min"
              onChange={(val) => setSecurity({...security, sessionTimeout: val})} 
            />
            <Toggle 
              label="Biometric Login Support" 
              description="Enable FaceID / TouchID for mobile"
              enabled={security.deviceAuth}
              onChange={(val) => setSecurity({...security, deviceAuth: val})}
            />
          </div>
        </SettingsCard>

        <SettingsCard title="Advanced Protection" icon={Lock}>
          <div className="space-y-6">
            <Toggle 
              label="IP Range Restriction" 
              description="Limit access to authorized warehouse networks"
              enabled={security.ipRestriction}
              onChange={(val) => setSecurity({...security, ipRestriction: val})}
            />
            {security.ipRestriction && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <SettingInput label="Allowed IP Subnet" placeholder="192.168.1.0/24" />
              </motion.div>
            )}
            <Toggle 
              label="End-to-End Data Encryption" 
              description="Encrypt all warehouse data at rest and in transit"
              enabled={security.encryption}
              onChange={(val) => setSecurity({...security, encryption: val})}
            />
            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 flex gap-4">
              <AlertTriangle className="text-rose-500 shrink-0" size={20} />
              <div className="text-[10px] text-text-secondary leading-normal">
                <span className="font-bold text-rose-500 uppercase block mb-1">Security Warning</span>
                Changing encryption settings will require a full system re-index and will temporarily impact performance.
              </div>
            </div>
          </div>
        </SettingsCard>
      </div>

      <SettingsCard title="Security Activity" icon={History}>
        <div className="space-y-4">
           {[
             { event: 'Failed Login Attempt', device: 'Unknown Android Phone', time: '12 mins ago', level: 'warning' },
             { event: 'Password Changed', device: 'MacBook Pro (Chrome)', time: '2 days ago', level: 'info' },
             { event: 'New IP Authorized', device: 'Admin Terminal', time: '5 days ago', level: 'success' },
           ].map((log, i) => (
         <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-border">
           <div className="flex items-center gap-4">
             <div className={cn(
               "w-2 h-2 rounded-full",
               log.level === 'warning' ? "bg-amber-500" : log.level === 'success' ? "bg-emerald-500" : "bg-blue-500"
             )} />
             <div>
               <div className="text-sm font-bold">{log.event}</div>
               <div className="text-[10px] text-text-secondary uppercase">{log.device}</div>
             </div>
           </div>
           <div className="text-xs text-text-secondary">{log.time}</div>
         </div>
           ))}
           <button className="w-full py-2.5 text-xs font-bold text-primary hover:bg-primary/5 rounded-xl transition-all">
             View Full Audit Log
           </button>
        </div>
      </SettingsCard>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default SecuritySettings;
