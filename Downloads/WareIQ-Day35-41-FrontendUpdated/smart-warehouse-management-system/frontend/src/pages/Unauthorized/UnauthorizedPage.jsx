import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UnauthorizedPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <ShieldAlert className="w-16 h-16 text-danger mb-4" />
      <h1 className="text-3xl font-bold text-text-primary mb-2">Access Denied</h1>
      <p className="text-text-secondary mb-8">You do not have permission to view this page.</p>
      <button 
        onClick={() => navigate('/dashboard')}
        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
      >
        Go to Dashboard
      </button>
    </div>
  );
};

export default UnauthorizedPage;
