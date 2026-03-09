/**
 * 500 Server Error Page
 * Displayed when an internal server error occurs
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const ServerErrorPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoToDashboard = () => {
    navigate(ROUTES.DASHBOARD);
  };

  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        {/* Error Icon */}
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-destructive/10 mb-6">
          <svg
            className="h-12 w-12 text-destructive"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Error Code */}
        <h1 className="text-6xl font-bold text-foreground mb-4">500</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Internal Server Error
        </h2>

        {/* Error Description */}
        <p className="text-muted-foreground mb-8">
          Something went wrong on our end. We're working to fix the issue. Please
          try again later or contact support if the problem persists.
        </p>

        {/* Support Information */}
        <div className="bg-muted rounded-lg p-4 mb-8">
          <p className="text-sm text-foreground mb-2">Need help?</p>
          <p className="text-sm text-muted-foreground">
            Contact support at{' '}
            <a
              href="mailto:support@workhub.com"
              className="text-primary hover:text-primary/80 hover:underline"
            >
              support@workhub.com
            </a>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleReload}
            className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors"
          >
            Reload Page
          </button>
          <button
            onClick={handleGoToDashboard}
            className="px-6 py-3 bg-card text-card-foreground font-medium rounded-lg border border-border hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServerErrorPage;
