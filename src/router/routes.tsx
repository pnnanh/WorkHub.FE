/**
 * Route Definitions with Lazy Loading
 * Using React.lazy for code splitting and better performance
 */

import React, { lazy, Suspense } from 'react';
import ROUTES from '../config/routes.config';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../modules/auth/pages';

// Lazy load pages for better performance
const ProfilePage = lazy(() => import('../modules/users/pages').then(m => ({ default: m.ProfilePage })));
const UsersListPage = lazy(() => import('../modules/users/pages').then(m => ({ default: m.UsersListPage })));
const ChatPage = lazy(() => import('../modules/chat/pages/ChatPage').then(m => ({ default: m.ChatPage })));
const NotificationCenter = lazy(() => import('../modules/notifications/pages/NotificationCenter').then(m => ({ default: m.NotificationCenter })));
const FilesPage = lazy(() => import('../modules/files-storage/pages/FilesPage').then(m => ({ default: m.FilesPage })));
const AuditLogPage = lazy(() => import('../modules/auditlog/pages/AuditLogPage').then(m => ({ default: m.AuditLogPage })));

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Wrapper for lazy loaded components
const LazyComponent = ({ Component }: { Component: React.LazyExoticComponent<React.ComponentType<any>> }) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

type RouteItem = {
  path: string;
  element: React.ReactNode;
};

export const publicRoutes: RouteItem[] = [
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  { path: ROUTES.REGISTER, element: <RegisterPage /> },
  { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
  { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
  { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
];

export const privateRoutes: RouteItem[] = [
  { path: ROUTES.DASHBOARD, element: <div className="p-6">Dashboard</div> },
  { path: ROUTES.PROFILE, element: <LazyComponent Component={ProfilePage} /> },
  { path: ROUTES.USERS, element: <LazyComponent Component={UsersListPage} /> },
  { path: ROUTES.ORGANIZATIONS, element: <div className="p-6">Organizations</div> },
  { path: ROUTES.TEAMS, element: <div className="p-6">Teams</div> },
  { path: ROUTES.TASKS, element: <div className="p-6">Tasks</div> },
  { path: ROUTES.CALENDAR, element: <div className="p-6">Calendar</div> },
  { path: ROUTES.MEETINGS, element: <div className="p-6">Meetings</div> },
  { path: ROUTES.CHAT, element: <LazyComponent Component={ChatPage} /> },
  { path: ROUTES.NOTIFICATIONS, element: <LazyComponent Component={NotificationCenter} /> },
  { path: ROUTES.FILES, element: <LazyComponent Component={FilesPage} /> },
  { path: ROUTES.AUDIT_LOG, element: <LazyComponent Component={AuditLogPage} /> },
  { path: ROUTES.SETTINGS, element: <div className="p-6">Settings</div> },
];
