import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';
import Button from '../../components/ui/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md animate-in fade-in zoom-in duration-500">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
          <FileQuestion size={120} className="text-primary relative mx-auto" strokeWidth={1.5} />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-6xl font-black text-text-primary">404</h1>
          <h2 className="text-2xl font-bold text-text-primary">Page Not Found</h2>
          <p className="text-text-secondary">
            Oops! The warehouse shelf you're looking for seems to be empty or moved to a different location.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-6">
          <Button variant="secondary" onClick={() => window.history.back()}>
            <ArrowLeft size={18} />
            Go Back
          </Button>
          <Link to="/dashboard">
            <Button>
              <Home size={18} />
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
