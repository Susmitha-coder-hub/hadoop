import React, { useState } from 'react';
import { SettingsCard, SettingsSection, Toggle } from '../../components/settings/SettingsComponents';
import { Users, Shield, UserPlus, Eye, Edit2, Trash2, Key, Activity } from 'lucide-react';

const RolesPermissions = () => {
  const [roles, setRoles] = useState([
    { name: 'Admin', users: 3, permissions: 45, color: 'text-rose-500' },
    { name: 'Warehouse Manager', users: 12, permissions: 32, color: 'text-amber-500' },
    { name: 'Inventory Specialist', users: 24, permissions: 18, color: 'text-indigo-500' },
    { name: 'Staff Picker', users: 156, permissions: 8, color: 'text-emerald-500' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-text-primary px-1">Role Matrix</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary text-xs font-bold rounded-xl border border-primary/20 hover:bg-primary/20 transition-all">
          <UserPlus size={14} />
          Create Custom Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {roles.map((role) => (
          <SettingsCard key={role.name} className="relative overflow-hidden">
            <div className={cn("text-xs font-bold mb-4 flex items-center gap-2", role.color)}>
              <Shield size={14} />
              {role.name}
            </div>
            <div className="text-2xl font-bold mb-1">{role.users}</div>
            <div className="text-[10px] text-text-secondary uppercase mb-4 tracking-widest font-bold">Active Users</div>
            
             <div className="flex items-center justify-between pt-4 border-t border-border">
                <span className="text-[10px] font-bold text-slate-400">{role.permissions} PERMS</span>
                <div className="flex gap-1">
                  <button className="p-1.5 hover:bg-background rounded-lg text-text-secondary transition-colors"><Eye size={14} /></button>
                  <button className="p-1.5 hover:bg-background rounded-lg text-text-secondary transition-colors"><Edit2 size={14} /></button>
                </div>
             </div>
          </SettingsCard>
        ))}
      </div>

      <SettingsCard title="Permission Granularity" icon={Key}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-4 pt-1 px-4 text-[10px] font-bold uppercase text-text-secondary tracking-widest">Resource</th>
                <th className="pb-4 pt-1 px-4 text-[10px] font-bold uppercase text-text-secondary tracking-widest">Admin</th>
                <th className="pb-4 pt-1 px-4 text-[10px] font-bold uppercase text-text-secondary tracking-widest">Manager</th>
                <th className="pb-4 pt-1 px-4 text-[10px] font-bold uppercase text-text-secondary tracking-widest">Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { name: 'Inventory View', perms: [true, true, true] },
                { name: 'Manual Stock Adjust', perms: [true, true, false] },
                { name: 'Warehouse Layout Edit', perms: [true, false, false] },
                { name: 'User Management', perms: [true, false, false] },
                { name: 'Report Generation', perms: [true, true, true] },
                { name: 'API Key Access', perms: [true, false, false] },
              ].map((row) => (
                 <tr key={row.name} className="hover:bg-background transition-colors">
                  <td className="py-4 px-4">
                    <div className="text-sm font-medium">{row.name}</div>
                  </td>
                  {row.perms.map((p, i) => (
                    <td key={i} className="py-4 px-4 text-center">
                       <div className={cn(
                         "w-5 h-5 rounded-md flex items-center justify-center mx-auto",
                          p ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-background text-slate-300 border border-border"
                       )}>
                         {p ? <Activity size={12} /> : <Trash2 size={12} className="opacity-20" />}
                       </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Page Access Restrictions" icon={Shield}>
          <div className="space-y-4">
             {['Dashboard', 'Inventory', 'Orders', 'Analytics', 'Settings'].map(page => (
               <div key={page} className="flex items-center justify-between">
                 <span className="text-sm font-medium">{page} Module</span>
                 <Toggle enabled={page !== 'Settings'} onChange={() => {}} />
               </div>
             ))}
          </div>
        </SettingsCard>

        <SettingsCard title="Activity Monitoring" icon={Activity}>
           <div className="space-y-4">
             <div className="text-xs font-bold text-text-secondary uppercase mb-2">Login Tracking</div>
             <Toggle label="Log All User Actions" enabled={true} onChange={() => {}} />
             <Toggle label="Geofenced Access Only" enabled={false} onChange={() => {}} />
             <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800">
               <button className="text-xs font-bold text-primary hover:underline">View Access Logs History →</button>
             </div>
           </div>
        </SettingsCard>
      </div>
    </div>
  );
};

import { cn } from '../../components/settings/SettingsComponents';

export default RolesPermissions;
