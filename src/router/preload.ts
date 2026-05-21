/**
 * Route preloading utilities
 * Prefetch route components when user hovers over navigation links
 */

import { ComponentType } from 'react';
import { DashboardPage } from '../modules/dashboard/pages';

// Cache of preloaded components
const preloadedComponents = new Set<string>();

/**
 * Preload a lazy component
 */
export function preloadComponent(
  componentLoader: () => Promise<{ default: ComponentType }>,
  key: string
): void {
  // Skip if already preloaded
  if (preloadedComponents.has(key)) {
    return;
  }

  // Mark as being preloaded
  preloadedComponents.add(key);

  // Trigger the lazy load
  componentLoader().catch(() => {
    // Remove from cache on failure so it can be retried
    preloadedComponents.delete(key);
  });
}

/**
 * Preload routes by name
 */
export const preloadRoute = {
  dashboard: () => preloadComponent(() => Promise.resolve({ default: DashboardPage }), 'dashboard'),
  profile: () => preloadComponent(() => import('../modules/users/pages').then((m) => ({ default: m.ProfilePage })), 'profile'),
  users: () => preloadComponent(() => import('../modules/users/pages').then((m) => ({ default: m.UsersListPage })), 'users'),
  userDetail: () => preloadComponent(() => import('../modules/users/pages').then((m) => ({ default: m.UserDetailPage })), 'userDetail'),
  
  organizations: () => preloadComponent(() => import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationsPage })), 'organizations'),
  organization: () => preloadComponent(() => import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationPage })), 'organization'),
  organizationSettings: () => preloadComponent(() => import('../modules/organizations/pages').then((m) => ({ default: m.OrganizationSettingsPage })), 'organizationSettings'),
  
  teams: () => preloadComponent(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamsPage })), 'teams'),
  team: () => preloadComponent(() => import('../modules/teams/pages').then((m) => ({ default: m.TeamDetailPage })), 'team'),
  
  tasks: () => preloadComponent(() => import('../modules/tasks/pages').then((m) => ({ default: m.TasksPage })), 'tasks'),
  myTasks: () => preloadComponent(() => import('../modules/tasks/pages').then((m) => ({ default: m.MyTasksPage })), 'myTasks'),
  task: () => preloadComponent(() => import('../modules/tasks/pages').then((m) => ({ default: m.TaskDetailPage })), 'task'),
  
  calendar: () => preloadComponent(() => import('../modules/calendar/pages').then((m) => ({ default: m.CalendarPage })), 'calendar'),
  event: () => preloadComponent(() => import('../modules/calendar/pages').then((m) => ({ default: m.EventDetailPage })), 'event'),
  
  meetings: () => preloadComponent(() => import('../modules/meetings/pages').then((m) => ({ default: m.MeetingsPage })), 'meetings'),
  meeting: () => preloadComponent(() => import('../modules/meetings/pages').then((m) => ({ default: m.MeetingDetailPage })), 'meeting'),
  
  chat: () => preloadComponent(() => import('../modules/chat/pages/ChatPage').then((m) => ({ default: m.ChatPage })), 'chat'),
  notifications: () => preloadComponent(() => import('../modules/notifications/pages/NotificationCenter').then((m) => ({ default: m.NotificationCenter })), 'notifications'),
  files: () => preloadComponent(() => import('../modules/files-storage/pages/FilesPage').then((m) => ({ default: m.FilesPage })), 'files'),
  auditLog: () => preloadComponent(() => import('../modules/auditlog/pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage })), 'auditLog'),
  settings: () => preloadComponent(() => import('../modules/settings/pages/SettingsPage'), 'settings'),
};

/**
 * Preload common routes on idle
 */
export function preloadCommonRoutes(): void {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      preloadRoute.dashboard();
      preloadRoute.profile();
      preloadRoute.tasks();
      preloadRoute.calendar();
      preloadRoute.notifications();
    });
  } else {
    setTimeout(() => {
      preloadRoute.dashboard();
      preloadRoute.profile();
      preloadRoute.tasks();
      preloadRoute.calendar();
      preloadRoute.notifications();
    }, 2000);
  }
}
