import React from 'react';

const StatusBadge = ({ status, children, className = '' }) => {
  const statusStyles = {
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    danger: 'bg-danger/10 text-danger border-danger/20',
    info: 'bg-primary/10 text-primary border-primary/20',
    neutral: 'bg-text-secondary/10 text-text-secondary border-text-secondary/20',
  };

  const style = statusStyles[status] || statusStyles.neutral;

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${style} ${className}`}>
      {children}
    </span>
  );
};

export default StatusBadge;
