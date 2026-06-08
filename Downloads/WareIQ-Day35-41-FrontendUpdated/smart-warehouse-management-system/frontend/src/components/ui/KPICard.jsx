import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const KPICard = ({ title, value, trend, trendValue, icon: Icon, color = 'primary' }) => {
  return (
    <div className="bg-surface p-6 rounded-2xl border border-border shadow-soft group hover:border-primary/20 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-secondary mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-text-primary tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl bg-${color}/10 text-${color} border border-${color}/20 group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          <span className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
            trend === 'up' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
          }`}>
            {trend === 'up' ? <ArrowUpRight size={14} className="mr-0.5" /> : <ArrowDownRight size={14} className="mr-0.5" />}
            {trendValue}
          </span>
          <span className="text-xs text-text-secondary">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
