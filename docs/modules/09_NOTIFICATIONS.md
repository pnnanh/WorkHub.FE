# Notifications Module (Frontend Business Logic)

## 1. Scope and Responsibility

Notifications module provides inbox + realtime alerting:

- Notification center list
- Unread badge/count
- Mark read/read-all/delete/clear operations
- User notification settings

## 2. Route Mapping and Access

- `/notifications`

## 3. Real Code Map

- API: `src/modules/notifications/api/notification.api.ts`
- SignalR: `src/modules/notifications/signalr/notification.hub.ts`
- Pages: `NotificationCenter.tsx`
- Components: `NotificationBell.tsx`, `NotificationItem.tsx`
- Hooks: `useNotifications`, `useNotificationMutations`, `useNotificationSettings`, `useNotificationHub`
- Types: `notification.types.ts`
- Tests: `src/modules/notifications/hooks/__tests__/useNotifications.test.ts`

## 4. API Surface Used by Frontend

From `notification.api.ts`:

- `getNotifications(params?)`
- `getUnreadCount()`
- `markAsRead(notificationId)`
- `markMultipleAsRead(data)`
- `markAllAsRead()`
- `deleteNotification(notificationId)`
- `clearAllNotifications()`
- `sendNotification(data)`
- `updateNotificationSettings(settings)`
- `getNotificationSettings(userId)`
- `getNotificationStatistics()`

## 5. Real-time Contract

- Notification hub path: `/hubs/notifications`
- `useNotificationHub` updates unread count and list on push events

## 6. Business Rules in Frontend

- Keep unread count synchronized with list operations and hub events
- Batch read operations to reduce API roundtrips
- Avoid duplicate toast + center insert for same notification event

## 7. Query Key Conventions

From `src/modules/notifications/hooks/*`:

```typescript
['notifications', params]          // Notification list with filters
['notifications', 'unread']        // Unread count (badge)
['notifications', 'settings']      // User notification preferences
['notifications', 'statistics']    // Notification statistics
```

**Reasoning**:

- All notification keys prefixed with 'notifications'
- Separate keys for list vs count vs settings
- Unread count cached independently for badge performance

## 8. Cache Invalidation Strategy

From `src/modules/notifications/hooks/useNotificationMutations.ts`:

**Mutation → Invalidation Matrix**:

- `markAsRead(id)` → invalidate `['notifications']`
- `markMultipleAsRead()` → invalidate `['notifications']`
- `markAllAsRead()` → invalidate `['notifications']`
- `deleteNotification()` → invalidate `['notifications']`
- `clearAllNotifications()` → invalidate `['notifications']`

**Real-time Updates**:

- SignalR hub at `/hubs/notifications` pushes new notifications
- `useNotificationHub` invalidates `['notifications']` on incoming events

**Reasoning**:

- All notification operations invalidate the main notifications query
- Real-time hub events trigger cache refresh to show new notifications
- Unread count updated both via mutation response and hub events

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Notification doesn't exist → Silent failure (notification may be deleted)
- **403 Forbidden**: Cannot access notification → Silent failure (wrong user)
- **Network Error**: Connection lost → Show "Unable to load notifications"
- **Hub Connection Error**: SignalR disconnected → Show "Real-time updates unavailable"

**Error Display**:

- Notification list: Toast on load error
- Mark read/delete: Silent failure for 404, toast for network errors
- Badge: Shows last known count on error
- Hub status: Subtle indicator in notification bell

**Error Recovery**:

- Automatic retry on network error
- Hub auto-reconnection on disconnect
- Manual refresh button in notification center

## 10. i18n Namespace

- `public/locales/en/common.json` and module strings where applicable
- `public/locales/en` and `vi` notification resources
