import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const SettingsCard = ({ children, className, title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn("glass-card p-6 mb-6 relative overflow-hidden group", className)}
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors duration-500" />
    
    {(title || Icon) && (
      <div className="flex items-center gap-3 mb-6">
        {Icon && (
          <div className="p-2 rounded-lg bg-primary/10 text-primary neon-border">
            <Icon size={20} />
          </div>
        )}
        <div>
          {title && <h3 className="text-lg font-semibold text-text-primary">{title}</h3>}
          {description && <p className="text-sm text-text-secondary">{description}</p>}
        </div>
      </div>
    )}
    
    <div className="relative z-10">{children}</div>
  </motion.div>
);

export const SettingsSection = ({ title, children, className }) => (
  <div className={cn("mb-10", className)}>
    {title && (
      <h2 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-6 px-1 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(20,184,166,0.5)]" />
        {title}
      </h2>
    )}
    <div className="space-y-4">{children}</div>
  </div>
);

export const Toggle = ({ enabled, onChange, label, description }) => (
  <div className="flex items-center justify-between py-2">
    <div className="flex flex-col">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {description && <span className="text-xs text-text-secondary">{description}</span>}
    </div>
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50",
        enabled ? "bg-primary shadow-[0_0_12px_rgba(20,184,166,0.4)]" : "bg-border/50 border border-border"
      )}
    >
      <motion.span
        animate={{ x: enabled ? 22 : 4 }}
        className="inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform"
      />
    </button>
  </div>
);

export const SettingInput = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1.5 mb-4">
    {label && <label className="text-xs font-semibold text-text-secondary ml-1">{label}</label>}
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
          <Icon size={16} />
        </div>
      )}
      <input
        className={cn(
          "glass-input w-full",
          Icon ? "pl-10" : "pl-4"
        )}
        {...props}
      />
    </div>
  </div>
);

export const SettingsSlider = ({ label, value, min = 0, max = 100, step = 1, onChange, unit = "" }) => (
  <div className="space-y-3 py-2">
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      <span className="text-sm font-bold text-primary font-mono">{value}{unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
    />
  </div>
);

export const StatusIndicator = ({ status, label }) => {
  const colors = {
    online: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]",
    offline: "bg-slate-400",
    warning: "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]",
    error: "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]",
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/50 border border-border">
      <div className={cn("w-2 h-2 rounded-full animate-pulse", colors[status] || colors.offline)} />
      <span className="text-xs font-semibold uppercase tracking-wider">{label || status}</span>
    </div>
  );
};

export const GradientButton = ({ children, className, ...props }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className={cn(
      "px-6 py-2.5 bg-primary text-white font-semibold rounded-xl shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_25px_rgba(20,184,166,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
    {...props}
  >
    {children}
  </motion.button>
);
