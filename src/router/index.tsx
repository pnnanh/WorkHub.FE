/**
 * Application Router
 */

import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ROUTES from '../config/routes.config';
import PrivateRoute from './PrivateRoute';
import { UserRole } from '../core/types/auth.types';
import AppLayout from '../shared/components/layout/AppLayout';
import { Loading } from '../shared/components/feedback';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../modules/auth/pages';
import { DashboardPage } from '../modules/dashboard/pages';
import {
  UnauthorizedPage,
  ForbiddenPage,
  NotFoundPage,
  ServerErrorPage,
  ErrorBoundary,
} from '../shared/components/errors';

// Lazy-loaded pages for real route-level code splitting
const ProfilePage = lazy(() => import('../modules/users/pages').then((m) => ({ default: m.ProfilePage })));
const UsersListPage = lazy(() => import('../modules/users/pages').then((m) => ({ default: m.UsersListPage })));
const UserDetailPage = lazy(() => import('../modules/users/pages').then((m) => ({ default: m.UserDetailPage })));

const OrganizationsPage = lazy(() =>
  import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationsPage }))
);
const OrganizationPage = lazy(() => import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationPage })));
const OrganizationSettingsPage = lazy(() =>
  import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationSettingsPage }))
);

const TeamsPage = lazy(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamsPage })));
const TeamDetailPage = lazy(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamDetailPage })));

const TasksPage = lazy(() => import('../modules/tasks/pages').then((m) => ({ default: m.TasksPage })));
const TaskDetailPage = lazy(() => import('../modules/tasks/pages').then((m) => ({ default: m.TaskDetailPage })));
const MyTasksPage = lazy(() => import('../modules/tasks/pages').then((m) => ({ default: m.MyTasksPage })));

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
const SettingsPage = lazy(() => import('../modules/settings/pages/SettingsPage'));
// DashboardPage is eagerly imported above — it is the default post-login landing page
const SystemHealthPage = lazy(() => import('../modules/admin/pages/SystemHealthPage'));
const UiComponentsDemoPage = lazy(() => import('../modules/admin/pages/UiComponentsDemoPage'));
const AdminDashboardPage = lazy(() => import('../modules/admin/pages/AdminDashboardPage'));
const InvitationResponsePage = lazy(() =>
  import('../modules/organizations/pages').then((m) => ({ default: m.InvitationResponsePage }))
);

const LazyComponent = ({ Component }: { Component: React.LazyExoticComponent<React.ComponentType> }) => (
  <Suspense fallback={<Loading fullScreen />}>
    <Component />
  </Suspense>
);

/** Wraps a lazy route with its own ErrorBoundary so a crash in one module
 *  does not unmount the entire app shell. Use for high-risk realtime modules. */
const SafeLazyComponent = ({ Component }: { Component: React.LazyExoticComponent<React.ComponentType> }) => (
  <ErrorBoundary>
    <Suspense fallback={<Loading fullScreen />}>
      <Component />
    </Suspense>
  </ErrorBoundary>
);

const AppRouter: React.FC = () => (
  <BrowserRouter>
    <ErrorBoundary>
      <Routes>
        {/* Public Auth Routes */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />

        {/* Protected Routes */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            {/* Dashboard */}
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

            {/* My Profile */}
            <Route path={ROUTES.PROFILE} element={<LazyComponent Component={ProfilePage} />} />

            {/* Admin Only Routes */}
            <Route element={<PrivateRoute requiredRoles={[UserRole.Admin]} />}>
              {/* Admin Hub */}
              <Route path={ROUTES.ADMIN} element={<LazyComponent Component={AdminDashboardPage} />} />

              {/* User Management */}
              <Route path={ROUTES.USERS} element={<LazyComponent Component={UsersListPage} />} />
              <Route path={ROUTES.USER_DETAIL} element={<LazyComponent Component={UserDetailPage} />} />

              {/* Organization List & Settings */}
              <Route path={ROUTES.ORGANIZATIONS} element={<LazyComponent Component={OrganizationsPage} />} />
              <Route path={ROUTES.ORGANIZATION_SETTINGS} element={<LazyComponent Component={OrganizationSettingsPage} />} />

              {/* Audit Log */}
              <Route path={ROUTES.AUDIT_LOG} element={<LazyComponent Component={AuditLogPage} />} />

              {/* System Health */}
              <Route path={ROUTES.SYSTEM_HEALTH} element={<LazyComponent Component={SystemHealthPage} />} />

              {/* UI Components Demo */}
              <Route path={ROUTES.UI_COMPONENTS_DEMO} element={<LazyComponent Component={UiComponentsDemoPage} />} />
            </Route>

            {/* Organization Detail (accessible to members) */}
            <Route path={ROUTES.ORGANIZATION_DETAIL} element={<LazyComponent Component={OrganizationPage} />} />

            {/* Team Management */}
            <Route path={ROUTES.TEAMS} element={<LazyComponent Component={TeamsPage} />} />
            <Route path={ROUTES.TEAM_DETAIL} element={<LazyComponent Component={TeamDetailPage} />} />

            {/* Task Management */}
            <Route path={ROUTES.TASKS} element={<LazyComponent Component={TasksPage} />} />
            <Route path={ROUTES.MY_TASKS} element={<LazyComponent Component={MyTasksPage} />} />
            <Route path={ROUTES.TASK_DETAIL} element={<LazyComponent Component={TaskDetailPage} />} />

            {/* Calendar & Events */}
            <Route path={ROUTES.CALENDAR} element={<LazyComponent Component={CalendarPage} />} />
            <Route path={ROUTES.CALENDAR_EVENT_DETAIL} element={<LazyComponent Component={EventDetailPage} />} />

            {/* Meetings */}
            <Route path={ROUTES.MEETINGS} element={<LazyComponent Component={MeetingsPage} />} />
            <Route path={ROUTES.MEETING_DETAIL} element={<LazyComponent Component={MeetingDetailPage} />} />

            {/* Chat */}
            <Route path={ROUTES.CHAT} element={<SafeLazyComponent Component={ChatPage} />} />
            <Route path={ROUTES.CHAT_ROOM} element={<SafeLazyComponent Component={ChatPage} />} />

            {/* Notifications */}
            <Route path={ROUTES.NOTIFICATIONS} element={<SafeLazyComponent Component={NotificationCenter} />} />

            {/* File Storage */}
            <Route path={ROUTES.FILES} element={<SafeLazyComponent Component={FilesPage} />} />

            {/* Settings */}
            <Route path={ROUTES.SETTINGS} element={<LazyComponent Component={SettingsPage} />} />
          </Route>
        </Route>

        {/* Root Redirect */}
        <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />

        {/* Invitation deeplink — protected, requires login */}
        <Route element={<PrivateRoute />}>
          <Route
            path={ROUTES.INVITATION_RESPONSE}
            element={<LazyComponent Component={InvitationResponsePage} />}
          />
        </Route>

        {/* Error Pages */}
        <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
        <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
        <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
        <Route path={ROUTES.SERVER_ERROR} element={<ServerErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  </BrowserRouter>
);

export default AppRouter;
