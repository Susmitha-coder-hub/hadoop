import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import Button from './Button';

const ErrorStateUI = ({ 
  title = "Something went wrong", 
  message = "We encountered an error while loading this content.", 
  onRetry 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-danger/5 rounded-2xl border border-danger/10 animate-in fade-in zoom-in duration-300">
      <div className="p-4 rounded-full bg-danger/10 text-danger mb-6">
        <AlertTriangle size={48} strokeWidth={1.5} />
      </div>
      
      <div className="space-y-2 max-w-sm mx-auto mb-8">
        <h3 className="text-xl font-bold text-text-primary">{title}</h3>
        <p className="text-text-secondary leading-relaxed">
          {message}
        </p>
      </div>

      {onRetry && (
        <Button onClick={onRetry} variant="secondary">
          <RefreshCcw size={18} />
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorStateUI;
