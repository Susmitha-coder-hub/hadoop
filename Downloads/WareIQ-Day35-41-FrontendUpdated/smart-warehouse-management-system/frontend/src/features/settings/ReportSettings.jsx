import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { BarChart, FileText, Send, Clock, Download, PieChart, TrendingUp, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const ReportSettings = () => {
  const [reports, setReports] = useState({
    autoGen: true,
    frequency: 'daily',
    format: 'pdf',
    emailDelivery: true,
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Auto-Reporting" icon={BarChart}>
          <div className="space-y-6">
            <Toggle 
              label="Automatic Report Generation" 
              description="System will auto-compile KPIs periodically"
              enabled={reports.autoGen}
              onChange={(val) => setReports({...reports, autoGen: val})}
            />
            <div className="space-y-3">
               <label className="text-xs font-bold text-text-secondary uppercase px-1">Delivery Frequency</label>
               <div className="flex gap-2">
                 {['Daily', 'Weekly', 'Monthly'].map(f => (
                   <button 
                    key={f}
                    onClick={() => setReports({...reports, frequency: f.toLowerCase()})}
                    className={cn(
                      "flex-1 py-2 rounded-xl border text-xs font-bold transition-all",
                      reports.frequency === f.toLowerCase() ? "bg-primary/10 border-primary text-primary" : "border-border"
                    )}
                   >
                     {f}
                   </button>
                 ))}
               </div>
            </div>
            <Toggle 
              label="Email PDF Summaries" 
              enabled={reports.emailDelivery}
              onChange={(val) => setReports({...reports, emailDelivery: val})}
            />
          </div>
        </SettingsCard>

        <SettingsCard title="KPI Customization" icon={TrendingUp}>
          <div className="space-y-4 pt-2">
             <div className="text-[10px] text-text-secondary uppercase font-bold mb-2">Tracked Metrics</div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               {['Order Accuracy', 'Pick Speed', 'Dead Stock %', 'Capacity Util'].map(m => (
                 <div key={m} className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                   <span className="text-xs">{m}</span>
                   <Toggle enabled={true} onChange={() => {}} />
                 </div>
               ))}
             </div>
             <div className="pt-4 mt-2 border-t border-border">
                <SettingsSlider label="Target Precision" defaultValue={95} unit="%" />
             </div>
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SettingsCard title="Template Gallery" icon={FileText} className="lg:col-span-2">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: 'Stock Analysis', icon: PieChart, type: 'Visual' },
                { name: 'Operations Audit', icon: FileText, type: 'Standard' },
                { name: 'Employee Perf', icon: TrendingUp, type: 'Personal' },
                { name: 'Financial Summary', icon: Calendar, type: 'Finance' },
              ].map(t => (
                <div key={t.name} className="flex items-center justify-between p-4 rounded-2xl border border-border hover:neon-border transition-all group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-primary/10 transition-colors">
                      <t.icon size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{t.name}</div>
                      <div className="text-[10px] text-text-secondary uppercase">{t.type} Template</div>
                    </div>
                  </div>
                  <button className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <Clock size={16} />
                  </button>
                </div>
              ))}
           </div>
        </SettingsCard>

        <SettingsCard title="Export Quality" icon={Download}>
           <div className="space-y-6 pt-2">
              <div className="space-y-3">
                <label className="text-xs font-bold text-text-secondary uppercase">Resolution</label>
                <div className="flex gap-2">
                   {['72dpi', '150dpi', '300dpi'].map(dpi => (
                     <button key={dpi} className={cn(
                       "flex-1 py-1 text-[10px] font-bold rounded-lg border",
                       dpi === '300dpi' ? "bg-primary text-white border-primary" : "border-border"
                     )}>{dpi}</button>
                   ))}
                </div>
              </div>
              <Toggle label="Include Metadata" enabled={true} />
              <Toggle label="Brand Logos" enabled={true} />
              <GradientButton className="w-full text-xs py-2 bg-emerald-600 shadow-none hover:bg-emerald-700">Download Latest Report</GradientButton>
           </div>
        </SettingsCard>
      </div>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default ReportSettings;
