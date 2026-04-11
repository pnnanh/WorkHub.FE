# Audit Log Module (Frontend Business Logic)

## 1. Scope and Responsibility

Audit Log module provides compliance-oriented activity tracking views:

- Searchable audit list
- Entity-level history
- User activity history
- Export flow

## 2. Route Mapping and Access

- `/audit-log` (admin-only route in `src/router/index.tsx`)

## 3. Real Code Map

- API: `src/modules/auditlog/api/auditlog.api.ts`
- Pages: `AuditLogPage.tsx`
- Components: `AuditLogTable`, `AuditLogFilters`, `AuditLogDetail`
- Hooks: `useAuditLog`
- Types: `auditlog.types.ts`

## 4. API Surface Used by Frontend

From `auditlog.api.ts`:

- `getAuditLogs(params?)`
- `createAuditLog(data)`
- `getEntityAudit(entityType, entityId)`
- `getUserActivity(userId, params?)`
- `searchAuditLogs(params)`
- `exportAuditLogs(params)`

Endpoints use `/api/v1/audit*` paths.

## 5. Business Rules in Frontend

- Filter state should be reflected in query parameters for reproducible searches
- Export is binary (`blob`) and should present clear download UX
- Audit detail modal/view must preserve context of selected row from table

## 6. Query Key Conventions

From `src/modules/auditlog/hooks/useAuditLog.ts`:

```typescript
['auditlog', params]                           // Audit log list with filters
['auditlog', 'entity', entityType, entityId]   // Entity-specific history
['auditlog', 'user', userId, params]           // User activity history
['auditlog', 'search', params]                 // Search results
```

**Reasoning**:

- All audit keys prefixed with 'auditlog'
- Entity and user history have separate keys for scoped views
- Search results cached separately from main list
- Filters included in keys to separate different query results

## 7. Cache Invalidation Strategy

**Read-Only Module**: Audit log is primarily read-only from frontend perspective.

**Mutations (if any)**:

- `createAuditLog()` is typically server-generated (not user-initiated)
- Export operations don't affect cache (blob download)

**Auto-Refresh Scenarios**:

- Real-time audit events may trigger `invalidateQueries(['auditlog'])`
- After critical operations (user changes, permissions updates), audit list may refresh

**Reasoning**:

- Audit logs are immutable records
- No user-initiated mutations that would invalidate cache
- Cache TTL controls freshness (e.g., 5 minutes)

## 8. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Entity doesn't exist → Show "No audit records found"
- **403 Forbidden**: Insufficient permissions → Show "You don't have permission to view audit logs"
- **400 Validation Error**: Invalid filter parameters → Show "Invalid search criteria"
- **500 Server Error**: Export generation failed → Show "Failed to generate export"
- **Network Error**: Connection lost → Show "Unable to load audit logs"

**Error Display**:

- Audit log table: Empty state with error message
- Filter form: Inline validation errors for invalid date ranges
- Export: Toast notification on failure
- Detail modal: Error message if record cannot be loaded

**Error Recovery**:

- Retry button on network errors
- Filter validation prevents invalid submissions
- Export can be retried with adjusted parameters
- Table preserves current page/filters on error

## 9. i18n Namespace

- `public/locales/en/auditlog.json`
- `public/locales/vi/auditlog.json`
