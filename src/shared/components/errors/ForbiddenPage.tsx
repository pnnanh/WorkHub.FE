/**
 * 403 Forbidden Error Page
 * Displayed when authenticated user lacks permissions to access a resource
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const ForbiddenPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoToDashboard = () => {
    navigate(ROUTES.DASHBOARD);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        {/* Error Icon */}
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-yellow-500/10 mb-6">
          <svg
            className="h-12 w-12 text-yellow-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
        </div>

        {/* Error Code */}
        <h1 className="text-6xl font-bold text-foreground mb-4">403</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Access Forbidden
        </h2>

        {/* Error Description */}
        <p className="text-muted-foreground mb-8">
          You don't have permission to access this resource. If you believe this
          is an error, please contact your administrator.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleGoToDashboard}
            className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors"
          >
            Go to Dashboard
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

export default ForbiddenPage;
