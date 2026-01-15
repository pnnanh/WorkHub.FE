/**
 * Route Definitions (placeholder)
 * Replace placeholders with real pages as modules are implemented
 */

import React from 'react';
import ROUTES from '../config/routes.config';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../modules/auth/pages';
import { ProfilePage, UsersListPage } from '../modules/users/pages';
import { ChatPage } from '../modules/chat/pages/ChatPage';
import { NotificationCenter } from '../modules/notifications/pages/NotificationCenter';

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
  { path: ROUTES.PROFILE, element: <ProfilePage /> },
  { path: ROUTES.USERS, element: <UsersListPage /> },
  { path: ROUTES.ORGANIZATIONS, element: <div className="p-6">Organizations</div> },
  { path: ROUTES.TEAMS, element: <div className="p-6">Teams</div> },
  { path: ROUTES.TASKS, element: <div className="p-6">Tasks</div> },
  { path: ROUTES.CALENDAR, element: <div className="p-6">Calendar</div> },
  { path: ROUTES.MEETINGS, element: <div className="p-6">Meetings</div> },
  { path: ROUTES.CHAT, element: <ChatPage /> },
  { path: ROUTES.NOTIFICATIONS, element: <NotificationCenter /> },
  { path: ROUTES.FILES, element: <div className="p-6">Files</div> },
  { path: ROUTES.AUDIT_LOG, element: <div className="p-6">Audit Log</div> },
  { path: ROUTES.SETTINGS, element: <div className="p-6">Settings</div> },
];
