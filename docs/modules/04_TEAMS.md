# Teams Module (Frontend Business Logic)

## 1. Scope and Responsibility

Teams module implements team management under organizations:

- Team CRUD and archive/unarchive
- Team member management and lead transfer
- Team statistics and search

## 2. Route Mapping and Access

- `/teams`
- `/teams/:id`
Both are authenticated routes.

## 3. Real Code Map

- API: `src/modules/teams/api/teams.api.ts`, `teams.graphql.ts`
- Pages: `TeamsPage.tsx`, `TeamDetailPage.tsx`
- Components: `TeamCard`, `TeamForm`, `TeamMemberList`
- Hooks: `useTeams`, `useTeam`, `useTeamMembers`, `useTeamMutations`, `useTeamStatistics`, `useTeamsGraphQL`
- Types: `team.types.ts`
- Validators: `team.validators.ts`

## 4. API Surface Used by Frontend

From `teams.api.ts`:

- `createTeam(payload)`
- `updateTeam(id, payload)`
- `getTeam(id)`
- `listTeams(params?)`
- `archiveTeam(id)`
- `unarchiveTeam(id)`
- `addTeamMember(id, payload)`
- `removeTeamMember(id, userId)`
- `transferLead(id, payload)`
- `getTeamMembers(id, params?)`
- `getTeamStatistics(id)`
- `searchTeams(query)`

## 5. GraphQL Surface

From `teams.graphql.ts`:

- `GET_TEAM`
- `CREATE_TEAM`

## 6. Business Rules in Frontend

- Team detail combines membership, stats, and team metadata queries
- Mutations that alter members should invalidate members + team detail queries
- Archive/unarchive should preserve list filters and pagination state

## 7. Query Key Conventions

From `src/modules/teams/hooks/*`:

```typescript
['teams', params]                  // List teams with filters
['team', id]                       // Team detail
['team', id, 'members', params]    // Team members
['team', id, 'statistics']         // Team statistics
```

**Reasoning**:

- Hierarchical structure: team detail → members/stats
- Parameters separate filtered queries
- Consistent with REST resource conventions

## 8. Cache Invalidation Strategy

From `src/modules/teams/hooks/useTeamMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createTeam()` → invalidate `['teams']`
- `updateTeam(id)` → invalidate `['team', id]`, `['teams']`
- `archiveTeam(id)` → invalidate `['team', id]`, `['teams']`
- `unarchiveTeam(id)` → invalidate `['teams']`
- `addTeamMember(teamId)` → invalidate `['team', teamId, 'members']`
- `removeTeamMember(teamId)` → invalidate `['team', teamId, 'members']`
- `transferLead(teamId)` → invalidate `['team', teamId]`, `['team', teamId, 'members']`

**Reasoning**:

- CRUD operations affect both detail and list views
- Member operations only invalidate member sub-collection
- Lead transfer affects team detail (lead field) and members (roles)

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Team doesn't exist → Show "Team not found"
- **403 Forbidden**: Not a member or insufficient permissions → Show "Access denied"
- **400 Validation Error**: Invalid data → Show field-specific errors (e.g., "Team name required")
- **409 Conflict**: Cannot remove last member → Show "Cannot remove the last team member"
- **Network Error**: Connection lost → Show "Unable to load team"

**Error Display**:

- Team form: Inline validation errors below fields
- Member actions: Toast notifications for add/remove
- Archive actions: Confirmation dialog + error toast

**Error Recovery**:

- Retry button on network errors
- Form remains editable on validation errors
- Member operations can be retried from member list

## 10. i18n Namespace

- `public/locales/en/teams.json`
- `public/locales/vi/teams.json`
