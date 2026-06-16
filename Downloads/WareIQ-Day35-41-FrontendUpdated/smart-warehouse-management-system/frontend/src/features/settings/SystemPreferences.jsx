import React, { useState } from 'react';
import { SettingsCard, SettingsSection, SettingInput, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { Settings, Globe, Clock, DollarSign, List, RefreshCcw, Smartphone, Power } from 'lucide-react';

const SystemPreferences = () => {
  const [prefs, setPrefs] = useState({
    language: 'English (US)',
    timezone: 'UTC +10:00 (Sydney)',
    currency: 'USD ($)',
    autoRefresh: 30,
    pageSize: 20,
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Localization" icon={Globe}>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
               <label className="text-xs font-bold text-text-secondary uppercase">System Language</label>
               <select 
                className="glass-input w-full bg-white text-sm"
                value={prefs.language}
                onChange={(e) => setPrefs({...prefs, language: e.target.value})}
               >
                 <option>English (US)</option>
                 <option>English (UK)</option>
                 <option>Spanish</option>
                 <option>German</option>
                 <option>Chinese (Simplified)</option>
               </select>
            </div>
            <div className="space-y-2">
               <label className="text-xs font-bold text-text-secondary uppercase">Timezone</label>
               <select 
                className="glass-input w-full bg-white text-sm"
                value={prefs.timezone}
                onChange={(e) => setPrefs({...prefs, timezone: e.target.value})}
               >
                 <option>UTC +10:00 (Sydney)</option>
                 <option>UTC +00:00 (London)</option>
                 <option>UTC -05:00 (New York)</option>
                 <option>UTC +05:30 (Mumbai)</option>
               </select>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title="Dashboard Behavior" icon={Settings}>
          <div className="space-y-6 pt-2">
             <SettingsSlider 
              label="Real-time Auto Refresh" 
              value={prefs.autoRefresh} 
              min={5} 
              max={300} 
              unit=" sec"
              onChange={(val) => setPrefs({...prefs, autoRefresh: val})} 
            />
            <div className="space-y-2">
               <label className="text-xs font-bold text-text-secondary uppercase">Startup Page</label>
               <select className="glass-input w-full bg-white text-sm">
                 <option>Operations Dashboard</option>
                 <option>Inventory Overview</option>
                 <option>Orders Feed</option>
                 <option>Analytics Hub</option>
               </select>
            </div>
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SettingsCard title="Table Settings" icon={List}>
           <div className="space-y-6 pt-2">
              <SettingsSlider 
                label="Pagination Size" 
                value={prefs.pageSize} 
                min={10} 
                max={100} 
                step={10}
                unit=" rows"
                onChange={(val) => setPrefs({...prefs, pageSize: val})} 
              />
              <Toggle label="Enable Sticky Headers" enabled={true} />
              <Toggle label="Show Batch Actions" enabled={true} />
           </div>
        </SettingsCard>

        <SettingsCard title="Device Features" icon={Smartphone}>
           <div className="space-y-4 pt-2">
              <Toggle label="Haptic Feedback" enabled={true} />
              <Toggle label="Proximity Wake" enabled={false} />
              <Toggle label="Low Power Mode" enabled={false} />
           </div>
        </SettingsCard>

        <SettingsCard title="System Startup" icon={Power}>
           <div className="space-y-4 pt-2">
              <Toggle label="Auto-Login on Boot" enabled={false} />
              <Toggle label="Clear Cache on Exit" enabled={true} />
              <div className="pt-2">
                <button className="w-full py-2 bg-rose-500/10 text-rose-500 text-xs font-bold rounded-xl border border-rose-500/20 hover:bg-rose-500/20 transition-all">
                  Factory Reset System
                </button>
              </div>
           </div>
        </SettingsCard>
      </div>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default SystemPreferences;
