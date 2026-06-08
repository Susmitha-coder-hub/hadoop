import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, GradientButton } from '../../components/settings/SettingsComponents';
import { FileText, DollarSign, Percent, Globe, Receipt, FileSearch, Printer, Download, Eye } from 'lucide-react';
import { cn } from '../../components/settings/SettingsComponents';
import { toast } from 'react-hot-toast';

const DispatchInvoiceSettings = () => {
  const [billing, setBilling] = useState({
    autoInvoice: true,
    taxEnabled: true,
    taxRate: 10,
    currency: 'USD',
    invoiceSuffix: 'INV',
  });

  const handleDownload = (docName) => {
    toast.loading(`Preparing ${docName}...`, { duration: 1500 });
    
    setTimeout(() => {
      // Create a dummy PDF blob
      const blob = new Blob(['%PDF-1.4\n1 0 obj\n<< /Title (Dummy PDF) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF'], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${docName.toLowerCase().replace(/\s+/g, '_')}_template.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`${docName} downloaded successfully!`);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SettingsCard title="Invoice Generation" icon={FileText}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                <Toggle 
                  label="Auto-generate Invoices" 
                  description="Create invoice on order dispatch"
                  enabled={billing.autoInvoice}
                  onChange={(val) => setBilling({...billing, autoInvoice: val})}
                />
                <div className="space-y-3">
                  <label className="text-xs font-bold text-text-secondary uppercase">Invoice Template</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Modern', 'Legacy', 'Minimal'].map(t => (
                      <button key={t} className={cn(
                        "py-2 px-1 rounded-lg border text-[10px] font-bold transition-all",
                        t === 'Modern' ? "bg-primary/10 border-primary text-primary" : "border-border bg-background"
                      )}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <SettingInput label="Invoice Prefix" defaultValue="WIQ" />
                <SettingInput label="Starting Number" type="number" defaultValue="10001" />
              </div>
            </div>
          </SettingsCard>

          <SettingsCard title="Templates & Documents" icon={Receipt}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: 'Dispatch Slip', size: '2.4 MB' },
                { name: 'Packing List', size: '1.2 MB' },
                { name: 'Return Label', size: '0.8 MB' },
                { name: 'Commercial Invoice', size: '3.1 MB' },
              ].map(doc => (
                <div key={doc.name} className="p-4 rounded-2xl bg-background border border-border group hover:neon-border transition-all flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-surface text-text-secondary group-hover:text-primary transition-colors">
                      <FileSearch size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{doc.name}</div>
                      <div className="text-[10px] text-text-secondary">{doc.size}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDownload(doc.name)}
                    className="p-2 hover:bg-surface rounded-lg text-text-secondary hover:text-primary transition-all"
                  >
                    <Download size={16} />
                  </button>
                </div>
              ))}
            </div>
          </SettingsCard>
        </div>

        <div className="space-y-6">
          <SettingsCard title="Tax & Currency" icon={DollarSign}>
            <div className="space-y-6">
               <div className="flex items-center justify-between">
                 <span className="text-sm font-medium">Enable Tax</span>
                 <Toggle enabled={billing.taxEnabled} onChange={(val) => setBilling({...billing, taxEnabled: val})} />
               </div>
               {billing.taxEnabled && (
                 <SettingInput label="Tax Rate (%)" type="number" value={billing.taxRate} icon={Percent} />
               )}
               <div className="space-y-2">
                 <label className="text-xs font-bold text-text-secondary uppercase px-1">Global Currency</label>
                 <div className="flex items-center gap-3 glass-input bg-white border-border">
                    <Globe size={16} className="text-text-secondary" />
                    <select className="bg-transparent text-sm w-full outline-none">
                      <option>USD ($)</option>
                      <option>AUD ($)</option>
                      <option>EUR (€)</option>
                      <option>INR (₹)</option>
                    </select>
                 </div>
               </div>
            </div>
          </SettingsCard>

          <SettingsCard title="Return Policy" icon={Printer}>
            <div className="space-y-4">
               <SettingInput label="Return Window (Days)" type="number" defaultValue="30" />
               <Toggle label="Auto-Approve Returns" enabled={false} />
            </div>
          </SettingsCard>
        </div>
      </div>

      <SettingsCard title="Mock Invoice Preview" description="How your customers see their invoice" className="relative group overflow-hidden">
        <div className="blur-[1px] group-hover:blur-0 transition-all duration-700 opacity-20 group-hover:opacity-40">
           <div className="bg-white text-black p-8 min-h-[300px] border border-black/10">
              <div className="flex justify-between mb-8">
                 <div className="text-2xl font-bold">INVOICE</div>
                 <div className="text-right text-xs">
                    WareIQ Logistics Hub<br />
                    124 Industry Ave, Melbourne
                 </div>
              </div>
              <div className="h-2 w-full bg-background mb-4" />
              <div className="h-2 w-3/4 bg-background mb-4" />
              <div className="h-2 w-1/2 bg-background mb-8" />
           </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent">
           <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl scale-110">
              <GradientButton className="flex items-center gap-2" onClick={() => toast.success('Live Preview is coming soon!')}>
                <Eye size={18} />
                Preview Live Template
              </GradientButton>
           </div>
        </div>
      </SettingsCard>
    </div>
  );
};

export default DispatchInvoiceSettings;
