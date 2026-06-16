import React, { useState } from 'react';
import { SettingsCard, SettingsSection, Toggle, StatusIndicator, GradientButton } from '../../components/settings/SettingsComponents';
import { Database, Cloud, Save, RefreshCw, HardDrive, ShieldCheck, Download, Upload } from 'lucide-react';
import { motion } from 'framer-motion';

const BackupDatabaseSettings = () => {
  const [backupConfig, setBackupConfig] = useState({
    autoBackup: true,
    frequency: 'daily',
    cloudStorage: true,
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Automatic Backups" icon={Save}>
          <div className="space-y-6">
            <Toggle 
              label="Enable Scheduled Backup" 
              description="Keep your data safe with automated snapshots"
              enabled={backupConfig.autoBackup}
              onChange={(val) => setBackupConfig({...backupConfig, autoBackup: val})}
            />
            <div className="space-y-3">
               <label className="text-xs font-bold text-text-secondary uppercase px-1">Frequency</label>
               <div className="flex gap-2">
                 {['Hourly', 'Daily', 'Weekly'].map(f => (
                   <button 
                    key={f}
                    onClick={() => setBackupConfig({...backupConfig, frequency: f.toLowerCase()})}
                    className={cn(
                      "flex-1 py-2 rounded-xl border text-xs font-bold transition-all",
                      backupConfig.frequency === f.toLowerCase() ? "bg-primary/10 border-primary text-primary" : "border-border"
                    )}
                   >
                     {f}
                   </button>
                 ))}
               </div>
            </div>
            <Toggle 
              label="Sync to Cloud storage" 
              enabled={backupConfig.cloudStorage}
              onChange={(val) => setBackupConfig({...backupConfig, cloudStorage: val})}
            />
          </div>
        </SettingsCard>

        <SettingsCard title="Database Health" icon={Database}>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white border border-border space-y-4">
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-3">
                   <div className="text-indigo-500"><Database size={20} /></div>
                   <span className="text-sm font-bold">PostgreSQL Main</span>
                 </div>
                 <StatusIndicator status="online" />
               </div>
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-3">
                   <div className="text-emerald-500"><HardDrive size={20} /></div>
                   <span className="text-sm font-bold">MongoDB Cache</span>
                 </div>
                 <StatusIndicator status="online" />
               </div>
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-3">
                   <div className="text-amber-500"><RefreshCw size={20} /></div>
                   <span className="text-sm font-bold">Redis Cluster</span>
                 </div>
                 <StatusIndicator status="warning" label="Syncing" />
               </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-background border border-border flex flex-col items-center">
                 <span className="text-[10px] text-text-secondary font-bold uppercase mb-1">Uptime</span>
                 <span className="text-lg font-bold text-emerald-500">99.98%</span>
              </div>
              <div className="p-3 rounded-xl bg-background border border-border flex flex-col items-center">
                 <span className="text-[10px] text-text-secondary font-bold uppercase mb-1">Latency</span>
                 <span className="text-lg font-bold text-primary">12ms</span>
              </div>
            </div>
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SettingsCard title="Manual Export" icon={Download} className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-150 transition-transform duration-700">
            <Download size={80} />
          </div>
          <div className="space-y-4 pt-2">
            <p className="text-xs text-text-secondary">Download a full snapshot of your warehouse data in JSON or CSV format.</p>
            <GradientButton className="w-full text-xs py-2 bg-primary shadow-none hover:bg-primary/90">Export All Data</GradientButton>
          </div>
        </SettingsCard>

        <SettingsCard title="Backup Restore" icon={Upload}>
          <div className="space-y-4 pt-2">
            <p className="text-xs text-text-secondary">Restore your system to a previous state using a valid backup file.</p>
            <button className="w-full py-2 border border-border rounded-xl text-xs font-bold hover:bg-background transition-all">
              Upload Restore File
            </button>
          </div>
        </SettingsCard>

        <SettingsCard title="Disaster Recovery" icon={ShieldCheck}>
          <div className="space-y-4 pt-2">
            <p className="text-xs text-text-secondary leading-relaxed">Cross-region replication is active. Your data is mirrored to AWS US-East.</p>
            <StatusIndicator status="online" label="Mirror Active" />
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default BackupDatabaseSettings;
