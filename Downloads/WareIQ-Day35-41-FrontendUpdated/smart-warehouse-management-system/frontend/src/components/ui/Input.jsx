import React from 'react';

const Input = ({ label, error, icon: Icon, className = '', ...props }) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="text-sm font-semibold text-text-secondary ml-1">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary">
            <Icon size={18} />
          </div>
        )}
        <input
          className={`
            w-full bg-background border border-border rounded-xl py-2.5 transition-all
            focus:ring-4 focus:ring-primary/5 focus:border-primary/30 outline-none
            ${Icon ? 'pl-11 pr-4' : 'px-4'}
            ${error ? 'border-danger focus:ring-danger/5 focus:border-danger' : ''}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-danger font-medium ml-1">{error}</p>}
    </div>
  );
};

export default Input;
