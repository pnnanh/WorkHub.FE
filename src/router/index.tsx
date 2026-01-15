/**
 * Application Router
 */

import React, { lazy, Suspense } from 'react';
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

// Lazy-loaded pages for real route-level code splitting
const ProfilePage = lazy(() => import('../modules/users/pages').then((m) => ({ default: m.ProfilePage })));
const UsersListPage = lazy(() => import('../modules/users/pages').then((m) => ({ default: m.UsersListPage })));

const OrganizationsPage = lazy(() =>
  import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationsPage }))
);
const OrganizationPage = lazy(() => import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationPage })));

const TeamsPage = lazy(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamsPage })));
const TeamDetailPage = lazy(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamDetailPage })));

const TasksPage = lazy(() => import('../modules/tasks/pages').then((m) => ({ default: m.TasksPage })));
const TaskDetailPage = lazy(() => import('../modules/tasks/pages').then((m) => ({ default: m.TaskDetailPage })));

const CalendarPage = lazy(() => import('../modules/calendar/pages').then((m) => ({ default: m.CalendarPage })));
const EventDetailPage = lazy(() => import('../modules/calendar/pages').then((m) => ({ default: m.EventDetailPage })));

const MeetingsPage = lazy(() => import('../modules/meetings/pages').then((m) => ({ default: m.MeetingsPage })));
const MeetingDetailPage = lazy(() => import('../modules/meetings/pages').then((m) => ({ default: m.MeetingDetailPage })));

const ChatPage = lazy(() => import('../modules/chat/pages/ChatPage').then((m) => ({ default: m.ChatPage })));
const NotificationCenter = lazy(() =>
  import('../modules/notifications/pages/NotificationCenter').then((m) => ({ default: m.NotificationCenter }))
);
const FilesPage = lazy(() => import('../modules/files-storage/pages/FilesPage').then((m) => ({ default: m.FilesPage })));
const AuditLogPage = lazy(() => import('../modules/auditlog/pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage })));

// Temporary placeholder pages until feature modules are implemented
const DashboardPage: React.FC = () => <div className="p-6">Dashboard</div>;
const NotFoundPage: React.FC = () => <div className="p-6">Page not found</div>;

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

const LazyComponent = ({ Component }: { Component: React.LazyExoticComponent<React.ComponentType> }) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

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
          <Route path={ROUTES.PROFILE} element={<LazyComponent Component={ProfilePage} />} />
          <Route path={ROUTES.USERS} element={<LazyComponent Component={UsersListPage} />} />
          <Route path={ROUTES.ORGANIZATIONS} element={<LazyComponent Component={OrganizationsPage} />} />
          <Route path={ROUTES.ORGANIZATION_DETAIL} element={<LazyComponent Component={OrganizationPage} />} />
          <Route path={ROUTES.TEAMS} element={<LazyComponent Component={TeamsPage} />} />
          <Route path={ROUTES.TEAM_DETAIL} element={<LazyComponent Component={TeamDetailPage} />} />
          <Route path={ROUTES.TASKS} element={<LazyComponent Component={TasksPage} />} />
          <Route path={ROUTES.TASK_DETAIL} element={<LazyComponent Component={TaskDetailPage} />} />
          <Route path={ROUTES.CALENDAR} element={<LazyComponent Component={CalendarPage} />} />
          <Route path={ROUTES.CALENDAR + '/:id'} element={<LazyComponent Component={EventDetailPage} />} />
          <Route path={ROUTES.MEETINGS} element={<LazyComponent Component={MeetingsPage} />} />
          <Route path={ROUTES.MEETING_DETAIL} element={<LazyComponent Component={MeetingDetailPage} />} />
          <Route path={ROUTES.CHAT} element={<LazyComponent Component={ChatPage} />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<LazyComponent Component={NotificationCenter} />} />
          <Route path={ROUTES.FILES} element={<LazyComponent Component={FilesPage} />} />
          <Route path={ROUTES.AUDIT_LOG} element={<LazyComponent Component={AuditLogPage} />} />
          <Route path={ROUTES.SETTINGS} element={<div className="p-6">Settings</div>} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
