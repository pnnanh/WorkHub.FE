/**
 * 401 Unauthorized Error Page
 * Displayed when user attempts to access a resource without authentication
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoToLogin = () => {
    navigate(ROUTES.LOGIN);
  };

  const handleGoBack = () => {
    navigate(-1);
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
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        {/* Error Code */}
        <h1 className="text-6xl font-bold text-foreground mb-4">401</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Authentication Required
        </h2>

        {/* Error Description */}
        <p className="text-muted-foreground mb-8">
          You need to be logged in to access this page. Please sign in with your
          credentials to continue.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleGoToLogin}
            className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors"
          >
            Go to Login
          </button>
          <button
            onClick={handleGoBack}
            className="px-6 py-3 bg-card text-card-foreground font-medium rounded-lg border border-border hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
