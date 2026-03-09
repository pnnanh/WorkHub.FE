/**
 * 404 Not Found Error Page
 * Displayed when user navigates to a non-existent route
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-primary/10 mb-6">
          <svg
            className="h-12 w-12 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* Error Code */}
        <h1 className="text-6xl font-bold text-foreground mb-4">404</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Page Not Found
        </h2>

        {/* Error Description */}
        <p className="text-muted-foreground mb-2">
          The page you're looking for doesn't exist or has been moved.
        </p>
        {location.pathname && (
          <p className="text-sm text-muted-foreground mb-8 font-mono break-all">
            {location.pathname}
          </p>
        )}

        {/* Quick Links */}
        <div className="mb-8">
          <p className="text-sm text-muted-foreground mb-3">Here are some helpful links:</p>
          <div className="flex flex-wrap justify-center gap-3 text-sm">
            <button
              onClick={() => navigate(ROUTES.DASHBOARD)}
              className="text-primary hover:text-primary/80 hover:underline"
            >
              Dashboard
            </button>
            <span className="text-muted">•</span>
            <button
              onClick={() => navigate(ROUTES.TASKS)}
              className="text-primary hover:text-primary/80 hover:underline"
            >
              Tasks
            </button>
            <span className="text-muted">•</span>
            <button
              onClick={() => navigate(ROUTES.CALENDAR)}
              className="text-primary hover:text-primary/80 hover:underline"
            >
              Calendar
            </button>
            <span className="text-muted">•</span>
            <button
              onClick={() => navigate(ROUTES.TEAMS)}
              className="text-primary hover:text-primary/80 hover:underline"
            >
              Teams
            </button>
          </div>
        </div>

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
            className="px-6 py-3 bg-card text-card-foreground font-medium rounded-lg border border-border hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors">
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
