# Organizations Module (Frontend Business Logic)

## 1. Scope and Responsibility

Organizations module handles multi-tenant organization lifecycle:

- List/create/update organizations
- Organization detail and settings
- Member and role management
- Invitation workflows and ownership transfer

## 2. Route Mapping and Access

- `/organizations` (admin only)
- `/organizations/:id` (member access)
- `/organizations/:id/settings` (admin only)
Configured in `src/router/index.tsx`.

## 3. Real Code Map

- API: `src/modules/organizations/api/organizations.api.ts`
- Pages: `OrganizationsPage.tsx`, `OrganizationPage.tsx`, `OrganizationSettingsPage.tsx`
- Components: `OrganizationCard`, `OrganizationForm`, `MemberList`, `InvitationsManager`, `TransferOwnershipModal`
- Hooks: `useOrganizations`, `useOrganization`, `useOrganizationMembers`, `useOrganizationInvitations`, `useOrganizationMutations`, `useOrganizationStatistics`
- Types: `organization.types.ts`
- Validators: `organization.validators.ts`

## 4. API Surface Used by Frontend

From `organizations.api.ts`:

- `createOrganization(payload)`
- `updateOrganization(id, payload)`
- `getOrganization(id)`
- `listOrganizations(params?)`
- `archiveOrganization(id)`
- `addOrganizationMember(id, payload)`
- `removeOrganizationMember(id, userId)`
- `updateMemberRole(id, userId, payload)`
- `getOrganizationMembers(id, params?)`
- `transferOwnership(id, payload)`
- `bulkInviteMembers(id, payload)`
- `getInvitations(id, params?)`
- `cancelInvitation(organizationId, inviteId)`
- `resendInvitation(organizationId, inviteId)`
- `getOrganizationStatistics(id)`

## 5. Business Rules in Frontend

- Role-sensitive UI actions for owner/admin/member
- Invitation operations should refresh invitation and member lists
- Settings screen should isolate destructive actions (archive/transfer)
- Detail and settings pages should share organization context/query key strategy

## 6. Query Key Conventions

From `src/modules/organizations/hooks/*`:

```typescript
['organizations', params]                        // List with filters
['organization', id]                             // Organization detail
['organization', id, 'members', params]          // Organization members
['organization', id, 'invitations', params]      // Pending invitations
['organization', id, 'statistics']               // Organization stats
```

**Reasoning**:

- Nested resource keys: org detail → members/invitations/stats
- Parameters included for filtered/paginated sub-resources
- Consistent with hierarchical data structure

## 7. Cache Invalidation Strategy

From `src/modules/organizations/hooks/useOrganizationMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createOrganization()` → invalidate `['organizations']`
- `updateOrganization(id)` → invalidate `['organization', id]`, `['organizations']`
- `archiveOrganization(id)` → invalidate `['organization', id]`, `['organizations']`
- `addOrganizationMember(id)` → invalidate `['organization', id, 'members']`
- `removeOrganizationMember(id)` → invalidate `['organization', id, 'members']`
- `updateMemberRole(id)` → invalidate `['organization', id, 'members']`
- `transferOwnership(id)` → invalidate `['organization', id]`, `['organization', id, 'members']`
- `bulkInviteMembers(id)` → invalidate `['organization', id, 'invitations']`
- `cancelInvitation()` / `resendInvitation()` → invalidate `['organization', id, 'invitations']`

**Reasoning**:

- CRUD operations invalidate both detail and list
- Member/invitation operations only invalidate their specific sub-collection
- Ownership transfer affects both detail and members (role changes)

## 8. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Organization doesn't exist → Show "Organization not found"
- **403 Forbidden**: Not a member or insufficient role → Show "Access denied"
- **400 Validation Error**: Invalid data → Show field-specific errors (e.g., "Organization name already exists")
- **409 Conflict**: Cannot archive (has active teams/projects) → Show backend message
- **Network Error**: Connection lost → Show "Unable to load organization"

**Error Display**:

- Organization form: Inline validation errors
- Member/invitation actions: Toast notifications
- Archive/transfer actions: Confirmation dialog + error toast

**Error Recovery**:

- Retry button on network errors
- Form preserves input on validation errors
- Invitation operations can be retried from list

## 9. i18n Namespace

- `public/locales/en/organizations.json`
- `public/locales/vi/organizations.json`
