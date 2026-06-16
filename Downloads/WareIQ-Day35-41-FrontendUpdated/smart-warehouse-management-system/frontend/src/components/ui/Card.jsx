import React from 'react';

const Card = ({ children, className = '', title, subtitle, headerAction }) => {
  return (
    <div className={`bg-surface border border-border shadow-soft rounded-2xl overflow-hidden ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-surface/50">
          <div>
            {title && <h3 className="text-lg font-bold text-text-primary">{title}</h3>}
            {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;
