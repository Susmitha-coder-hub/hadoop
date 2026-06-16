import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, GradientButton } from '../../components/settings/SettingsComponents';
import { Webhook, Key, Link2, Puzzle, Activity, Globe, Zap, Code } from 'lucide-react';
import { motion } from 'framer-motion';

const APIIntegrationSettings = () => {
  const [integrations, setIntegrations] = useState([
    { name: 'Shopify Store', status: 'online', type: 'E-commerce' },
    { name: 'QuickBooks', status: 'online', type: 'Accounting' },
    { name: 'FedEx Shipping', status: 'warning', type: 'Logistics' },
    { name: 'Slack Notifications', status: 'online', type: 'Communication' },
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="API Access Keys" icon={Key}>
          <div className="space-y-4">
             <div className="space-y-2">
               <label className="text-xs font-bold text-text-secondary uppercase px-1">Production API Key</label>
               <div className="flex gap-2">
                 <input 
                  type="password" 
                  value="pk_live_51MszH8WareIQ_992jk01" 
                  readOnly 
                  className="glass-input flex-1 font-mono text-xs opacity-70"
                />
                <button className="px-4 py-2 bg-white rounded-xl text-xs font-bold border border-border hover:bg-primary/10 transition-all">Copy</button>
               </div>
             </div>
             <div className="space-y-2">
               <label className="text-xs font-bold text-text-secondary uppercase px-1">Secret Key</label>
               <div className="flex gap-2">
                 <input 
                  type="password" 
                  value="sk_live_v8s3z2k1L9N0P2xR4q7H" 
                  readOnly 
                  className="glass-input flex-1 font-mono text-xs opacity-70"
                />
                <button className="px-4 py-2 bg-white rounded-xl text-xs font-bold border border-border hover:bg-primary/10 transition-all">Reveal</button>
               </div>
             </div>
             <GradientButton className="w-full text-xs py-2 bg-primary/20 text-primary hover:bg-primary/30 shadow-none border border-primary/30 mt-2">
               Rotate API Keys
             </GradientButton>
          </div>
        </SettingsCard>

        <SettingsCard title="Active Integrations" icon={Puzzle}>
           <div className="space-y-3">
             {integrations.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-white border border-border hover:neon-border transition-all cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white border border-border shadow-sm">
                      <Link2 size={16} className="text-text-secondary" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{item.name}</div>
                      <div className="text-[10px] text-text-secondary uppercase font-bold tracking-tight">{item.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", item.status === 'online' ? "bg-emerald-500" : "bg-amber-500 animate-pulse")} />
                    <button className="p-1.5 hover:bg-white rounded-lg text-text-secondary"><Activity size={14} /></button>
                  </div>
                </div>
             ))}
             <button className="w-full py-2.5 mt-2 border border-dashed border-border rounded-xl text-[10px] font-bold uppercase tracking-widest text-text-secondary hover:text-primary hover:border-primary transition-all">
                + Add New Integration
             </button>
           </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SettingsCard title="Webhook Weblets" icon={Webhook} className="lg:col-span-2">
          <div className="space-y-4">
             <div className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-hidden border border-border">
               <div className="flex gap-2 mb-2 opacity-30">
                 <div className="w-2 h-2 rounded-full bg-rose-500" />
                 <div className="w-2 h-2 rounded-full bg-amber-500" />
                 <div className="w-2 h-2 rounded-full bg-emerald-500" />
               </div>
               <div>POST /api/webhooks/order-created</div>
               <div className="opacity-60">{`{ "event": "order.dispatch", "id": "ORD-9921" }`}</div>
               <motion.div animate={{ opacity: [0, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="inline-block w-1 h-3 bg-emerald-500 ml-1" />
             </div>
             <div className="space-y-4">
               <SettingInput label="Webhook URL" defaultValue="https://app.custom-erp.com/webhooks" />
               <div className="grid grid-cols-2 gap-4">
                  <Toggle label="Retry on Failure" enabled={true} />
                  <Toggle label="HMAC Signing" enabled={true} />
               </div>
             </div>
          </div>
        </SettingsCard>

        <SettingsCard title="API Usage" icon={Zap}>
          <div className="space-y-6 pt-2">
             <div className="text-center">
               <div className="text-3xl font-bold text-primary">84.2k</div>
               <div className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">Requests / Month</div>
             </div>
             <div className="h-2 w-full bg-background rounded-full overflow-hidden">
               <div className="h-full bg-primary w-[84%]" />
             </div>
             <p className="text-[10px] text-text-secondary leading-relaxed uppercase font-bold">
               Usage is currently at 84% of your Free Tier limit.
             </p>
             <button className="w-full py-2 bg-background text-xs font-bold rounded-xl hover:bg-primary/5 transition-all">Upgrade Plan</button>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default APIIntegrationSettings;
