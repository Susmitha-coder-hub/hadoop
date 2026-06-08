import React from 'react';
import { Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-md bg-surface p-8 rounded-2xl shadow-soft border border-border">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-primary mb-2">WareIQ</h1>
          <p className="text-text-secondary">Smart Warehouse Management</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
