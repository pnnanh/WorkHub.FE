/**
 * Application Router
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ROUTES from '../config/routes.config';
import PrivateRoute from './PrivateRoute';
import AppLayout from '../shared/components/layout/AppLayout';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../modules/auth/pages';
import { ProfilePage, UsersListPage } from '../modules/users/pages';

// Temporary placeholder pages until feature modules are implemented
const DashboardPage: React.FC = () => <div className="p-6">Dashboard</div>;
const NotFoundPage: React.FC = () => <div className="p-6">Page not found</div>;

const AppRouter: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
      <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
      <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />

      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTES.USERS} element={<UsersListPage />} />
          <Route path={ROUTES.ORGANIZATIONS} element={<div className="p-6">Organizations</div>} />
          <Route path={ROUTES.TEAMS} element={<div className="p-6">Teams</div>} />
          <Route path={ROUTES.TASKS} element={<div className="p-6">Tasks</div>} />
          <Route path={ROUTES.CALENDAR} element={<div className="p-6">Calendar</div>} />
          <Route path={ROUTES.MEETINGS} element={<div className="p-6">Meetings</div>} />
          <Route path={ROUTES.CHAT} element={<div className="p-6">Chat</div>} />
          <Route path={ROUTES.NOTIFICATIONS} element={<div className="p-6">Notifications</div>} />
          <Route path={ROUTES.FILES} element={<div className="p-6">Files</div>} />
          <Route path={ROUTES.AUDIT_LOG} element={<div className="p-6">Audit Log</div>} />
          <Route path={ROUTES.SETTINGS} element={<div className="p-6">Settings</div>} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
