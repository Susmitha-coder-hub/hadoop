import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  isLoading = false,
  disabled = false,
  ...props 
}) => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/20',
    secondary: 'bg-surface text-text-primary border border-border hover:bg-background',
    danger: 'bg-danger text-white hover:bg-danger/90 shadow-lg shadow-danger/20',
    ghost: 'bg-transparent text-text-secondary hover:bg-background',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-6 py-2.5',
    lg: 'px-8 py-3.5 text-lg',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`
        inline-flex items-center justify-center font-semibold rounded-xl 
        transition-all duration-200 active:scale-95 disabled:opacity-50 
        disabled:pointer-events-none gap-2
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
