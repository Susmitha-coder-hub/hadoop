import React from 'react';
import { Archive } from 'lucide-react';

const EmptyState = ({ title, description, icon: Icon = Archive, action }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white/30 backdrop-blur-sm rounded-3xl border border-dashed border-border">
      <div className="w-16 h-16 bg-background rounded-2xl flex items-center justify-center text-text-secondary mb-4 shadow-inner">
        <Icon size={32} />
      </div>
      <h3 className="text-xl font-bold text-text-primary mb-2">{title}</h3>
      <p className="text-text-secondary max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
