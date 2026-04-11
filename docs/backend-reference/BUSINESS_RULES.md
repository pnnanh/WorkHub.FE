# WorkHub Business Rules Reference

> **Comprehensive business logic reference for all11 modules - Essential for understanding backend domain rules, validation, and workflows when integrating with frontend**

---

## 📋 Table of Contents

### Foundation Modules

1. Auth Module - Authentication & Authorization
2. Users Module - User Management
3. Organization Module - Company Structure
4. Teams Module - Team Management

### Core Business Modules

1. Tasks Module - Work Item Management
2. Calendar Module - Scheduling & Events
3. Meetings Module - Meeting Management
4. Chat Module - Real-Time Messaging

### Supporting Modules

1. Notifications Module - User Alerts
2. File Storage Module - File Management
3. Audit Log Module - Activity Tracking

---

## 📊 Modules Overview

| Module | Schema | Aggregate Roots | Key Purpose |
| ------ | ------ | --------------- | ----------- |
| **Auth** | `auth` | RefreshToken | Token-based authentication |
| **Users** | `users` | User | User profile management |
| **Organization** | `organization` | Organization | Company hierarchy |
| **Teams** | `teams` | Team | Team collaboration |
| **Tasks** | `tasks` | Task | Work tracking |
| **Calendar** | `calendar` | CalendarEvent | Event scheduling |
| **Meetings** | `meetings` | Meeting | Meeting coordination |
| **Chat** | `chat` | ChatRoom, Message | Messaging |
| **Notifications** | `notifications` | Notification | User alerts |
| **FileStorage** | `filestorage` | FileRecord | File management |
| **AuditLog** | `auditlog` | AuditLogEntry | Activity logging |

---

## 1. Auth Module

**Purpose:** User authentication, authorization, and token management  
**Schema:** `auth`  
**Aggregate Root:** RefreshToken  
**Base Route:** `/api/v1/auth`

## Domain Model

### RefreshToken Aggregate

```  ext
├─ Token (string, unique, hashed)
├─ UserId (Guid)
├─ ExpiresAt (DateTime)
├─ IsRevoked (bool)
├─ CreatedAt (DateTime)
└─ RevokedAt (DateTime?)
```

## Core Business Rules

| # | Rule | Enforcement |
| --- | ---- | ----------- |
| 1 | Token must be unique | Database constraint |
| 2 | Token valid only if not expired and not revoked | Domain validation |
| 3 | Token can only be used once (rotation policy) | Command handler |
| 4 | Expired tokens automatically invalid | Query filter |
| 5 | Max 5 active refresh tokens per user | Domain rule |
| 6 | Password minimum 8 chars, 1 uppercase, 1 lowercase, 1 digit | Registration validation |
| 7 | Account locks after 5 consecutive failed logins (15 min) | Login handler |
| 8 | Verification token expires after 24 hours | Domain validation |
| 9 | Reset token expires after 1 hour | Domain validation |
| 10 | User status must be ACTIVE to login | Login validation |

## Key Operations

### Register User

- Email must be unique
- Password hashed with BCrypt
- Initial status: PENDING (requires verification)
- Generates verification token (24h expiry)
- **Event:** `UserRegisteredDomainEvent`

### Login User

- User must exist and status = ACTIVE
- Password validated against hash
- Generates JWT access token (15 min expiry)
- Generates refresh token (7 day expiry)
- Tracks failed attempts (max 5)
- **Event:** `UserLoggedInDomainEvent`

### Refresh Token

- Old token revoked immediately
- New access + refresh tokens issued
- Token rotation prevents replay attacks
- **Event:** `TokenRefreshedDomainEvent`

### Verify Email

- Token must match and not be expired
- Status changes: PENDING → ACTIVE
- Token single-use only
- **Event:** `EmailVerifiedDomainEvent`

### Change Password

- Old password must be correct
- New password must be different
- All refresh tokens revoked (force re-login)
- **Event:** `PasswordChangedDomainEvent`

### Forgot/Reset Password

- Always returns success (prevents email enumeration)
- Reset token valid for 1 hour
- Single-use token
- All sessions invalidated after reset
- **Event:** `PasswordResetDomainEvent`

## Validation Rules

| Field | Rules |
| ------- | ------- |
| Email | Required, valid format, max 255 chars, unique |
| Password | Min 8 chars, 1 uppercase, 1 lowercase, 1 digit |
| FirstName | Required, max 100 chars |
| LastName | Required, max 100 chars |
| RefreshToken | Required, valid format, not expired, not revoked |
| VerificationToken | Required, not expired, matches user |
| ResetToken | Required, not expired, single-use |

## Security Features

### Password Security

- BCrypt hashing with salt
- Never stored plain text
- Rotation invalidates all sessions

### Token Security

- **Access Token:** JWT, 15 min expiry, stateless
- **Refresh Token:** Random, 7 day expiry, stored hashed, one-time use

### Attack Prevention

- **Brute Force:** Account lock after 5 failures
- **Token Replay:** Rotation policy
- **Email Enumeration:** Always return success on forgot password

---

## 2. Users Module

**Purpose:** User profile management and administration  
**Schema:** `users`  
**Aggregate Root:** User  
**Base Route:** `/api/v1/users`

## Domain Model (2)

### User Aggregate

```  ext
├─ Email (Email value object, unique, immutable)
├─ FirstName (string, max 100)
├─ LastName (string, max 100)
├─ PasswordHash (string, hashed)
├─ Status (UserStatus enum)
├─ PhoneNumber (optional, max 20)
├─ Avatar (optional, URL string)
├─ Bio (optional, max 500)
├─ VerificationToken (optional)
├─ VerificationTokenExpiresAt (optional, 24h)
├─ ResetToken (optional)
├─ ResetTokenExpiresAt (optional, 1h)
├─ CreatedAt (DateTime)
└─ UpdatedAt (DateTime?)
```

### UserStatus Enum

- **Pending:** Registered, not verified
- **Active:** Email verified, can login
- **Inactive:** Deactivated by user/admin
- **Suspended:** Suspended by admin

### Valid Transitions

- Pending → Active (verification)
- Active ↔ Inactive (deactivation/reactivation)
- Active ↔ Suspended (admin action)

## Core Business Rules (2)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Email must be unique across system | Uniqueconstraint |
| 2 | Only ACTIVE users can login | Auth validation |
| 3 | Email is immutable after creation | Domain rule |
| 4 | Phone number must be valid format | Value object validation |
| 5 | Bio maximum 500 characters | Domain validation |
| 6 | Only user or admin can update profile | Authorization |
| 7 | Only admin can activate/suspend users | Authorization |
| 8 | Deactivation cascades to all memberships | Event handler |

## Key Operations (2)

### Get User Profile

- Returns full profile information
- Only ACTIVE users visible (except admin)
- Any authenticated user can view profiles

### Update Profile

- FirstName, LastName, PhoneNumber, Avatar, Bio
- Email cannot be changed (immutable)
- Only user themselves or admin
- **Event:** `UserProfileUpdatedDomainEvent`

### Deactivate User

- Status: ACTIVE → INACTIVE
- Soft delete (data retained)
- Cascade effects:
  - Remove from organizations
  - Remove from teams
  - Unassign from tasks
  - Cancel meetings
- All refresh tokens invalidated
- **Event:** `UserDeactivatedDomainEvent`

### Activate User

- Status: INACTIVE → ACTIVE
- Admin only
- **Event:** `UserActivatedDomainEvent`

### List Users (Paginated)

- Pagination mandatory (max 100 per page)
- Search by name or email (case-insensitive)
- Filter by status
- Ordered by CreatedAt DESC

## Validation Rules (2)

| Field | Rules |
| ------- | ------- |
| Email | Required, valid format, max 255 chars, unique, immutable |
| FirstName | Required, max 100 chars |
| LastName | Required, max 100 chars |
| PhoneNumber | Optional, valid format, max 20 chars |
| Avatar | Optional, valid URL, max 500 chars |
| Bio | Optional, max 500 chars |
| Status | Required, valid enum value |

## Integration Points

### Dependencies

- Auth module creates users during registration

### Outgoing Events

- `UserProfileUpdatedDomainEvent` → AuditLog, Notifications
- `UserDeactivatedDomainEvent` → Organization, Teams, Tasks, Meetings, AuditLog
- `UserActivatedDomainEvent` → Notifications, AuditLog

### Consumed By

- Organization: Validates user exists and is ACTIVE
- Teams: Validates user exists and is ACTIVE
- Tasks: Validates user for assignment
- Meetings: Validates user for attendees

---

## 3. Organization Module

**Purpose:** Company/organization structure and member management  
**Schema:** `organization`  
**Aggregate Root:** Organization  
**Base Route:** `/api/v1/organizations`

## Domain Model (3)

### Organization Aggregate

```  ext
├─ Name (unique globally, max 100)
├─ Description (optional, max 500)
├─ Industry (optional, max 100)
├─ LogoUrl (optional, URL)
├─ Status (OrganizationStatus: Active, Archived)
├─ Members (collection of OrganizationMember)
├─ CreatedAt (DateTime)
└─ UpdatedAt (DateTime?)
```

### OrganizationMember Entity

```  ext
├─ UserId (Guid)
├─ Role (OrganizationMemberRole)
└─ JoinedAt (DateTime)
```

### OrganizationMemberRole Enum

- **Owner:** Full control, can archive, manage all members
- **Admin:** Can manage members (except Owner), update org
- **Member:** Read-only access

## Core Business Rules (3)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Organization name must be globally unique | Database constraint |
| 2 | Creator automatically becomes Owner | Creation handler |
| 3 | At least one Owner must exist | Domain rule |
| 4 | Cannot remove the last Owner | Domain validation |
| 5 | Only Owner can archive organization | Authorization |
| 6 | Archived organizations cannot be modified | Domain validation |
| 7 | Member must be ACTIVE user | Cross-module validation |
| 8 | User cannot be member twice | Unique constraint |

## Key Operations (3)

### Create Organization

- Name must be unique globally
- Creator becomes first Owner
- Initial member count = 1
- Status = Active
- **Event:** `OrganizationCreatedDomainEvent`

### Update Organization

- Owner or Admin only
- Name must remain globally unique
- Cannot update if archived
- **Event:** `OrganizationUpdatedDomainEvent`

### Add Member

- Owner or Admin only
- User must exist and be ACTIVE
- User cannot already be member
- Role: Owner, Admin, or Member
- **Event:** `MemberAddedDomainEvent`

### Remove Member

- Owner or Admin only
- Cannot remove last Owner
- Cascade effects:
  - Remove from all teams in org
  - Unassign from all tasks in org
- **Event:** `MemberRemovedDomainEvent`

### Update Member Role

- Only Owner can update roles
- Cannot demote last Owner
- Cannot change own role (prevents self-demotion)
- **Event:** `MemberRoleUpdatedDomainEvent`

### Transfer Ownership

- Current Owner only
- New owner must be existing member
- Current owner becomes Admin
- **Event:** `OwnershipTransferredDomainEvent`

### Archive Organization

- Owner only
- Status → ARCHIVED
- Cascade effects:
  - Archive all teams
  - Archive all tasks in teams
  - Cancel all meetings
- Cannot unarchive (permanent)
- **Event:** `OrganizationArchivedDomainEvent`

### List Members (Paginated)

-User must be member to view

- Filter by role
- Pagination mandatory
- Ordered by JoinedAt ASC

## Validation Rules (3)

| Field | Rules |
| ------- | ------- |
| Name | Required, max 100 chars, globally unique, alphanumeric + hyphen/underscore |
| Description | Optional, max 500 chars |
| Industry | Optional, max 100 chars |
| LogoUrl | Optional, valid URL, max 500 chars |
| Role | Required, valid enum (Owner/Admin/Member) |
| UserId | Required, must exist, must be ACTIVE |

## Access Control

| Action | Owner | Admin | Member | Non-Member |
| -------- | ------- | ------- | -------- | ------------ |
| Create Org | ✓ | ✓ | ✓ | ✓ |
| Update Org | ✓ | ✓ | ✗ | ✗ |
| View Details | ✓ | ✓ | ✓ | ✗ |
| Add Member | ✓ | ✓ | ✗ | ✗ |
| Remove Member | ✓ | ✓ | ✗ | ✗ |
| Update Role | ✓ | ✗ | ✗ | ✗ |
| Archive Org | ✓ | ✗ | ✗ | ✗ |

## Integration Points (2)

### Dependencies (2)

- Users: Validates user exists and is ACTIVE

### Outgoing Events (2)

- `OrganizationCreatedDomainEvent` → Notifications, AuditLog
- `MemberAddedDomainEvent` → Notifications, AuditLog
- `MemberRemovedDomainEvent` → Teams, Tasks, Notifications, AuditLog
- `MemberRoleUpdatedDomainEvent` → Notifications, AuditLog
- `OrganizationArchivedDomainEvent` → Teams, Tasks, Meetings, Notifications, AuditLog

### Consumed By (2)

- Teams: Validates organization exists
- Tasks: Validates organization for task creation

---

## 4. Teams Module

**Purpose:** Team management within organizations  
**Schema:** `teams`  
**Aggregate Root:** Team  
**Base Route:** `/api/v1/teams`

## Domain Model (4)

### Team Aggregate

```  ext
├─ OrganizationId (Guid, parent org)
├─ Name (unique per organization, max 100)
├─ Description (optional, max 500)
├─ LeadId (Guid, team leader)
├─ Status (TeamStatus: Active, Archived)
├─ Members (collection of TeamMember)
├─ CreatedAt (DateTime)
└─ UpdatedAt (DateTime?)
```

### TeamMember Entity

```  ext
├─ UserId (Guid)
├─ Role (TeamMemberRole: Lead, Member)
└─ JoinedAt (DateTime)
```

## Core Business Rules (4)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Team name unique per organization (not globally) | Compound unique constraint |
| 2 | Creator or specified user becomes Lead | Creation handler |
| 3 | Lead must be organization member | Validation |
| 4 | Cannot remove Lead (must transfer first) | Domain rule |
| 5 | Only Lead or Org Admin can modify team | Authorization |
| 6 | Archived teams cannot be modified | Domain validation |
| 7 | Member must be organization member | Cross-module validation |

## Key Operations (4)

### Create Team

- Name unique within organization
- LeadId or creator becomes Lead
- Lead automatically added as member
- **Event:** `TeamCreatedDomainEvent`

### Update Team

- Lead or Org Admin only
- Name must remain unique within org
- Cannot update if archived
- **Event:** `TeamUpdatedDomainEvent`

### Add Member (2)

- User must be organization member
- User not already team member
- Lead or Org Admin only
- **Event:** `TeamMemberAddedDomainEvent`

### Remove Member (2)

- Cannot remove Lead
- Lead or Org Admin only
- **Event:** `TeamMemberRemovedDomainEvent`

### Transfer Lead

- Current Lead or Org Admin only
- New Lead must be team member
- Old Lead becomes regular Member
- **Event:** `TeamLeadTransferredDomainEvent`

### Archive Team

- Lead or Org Admin only
- Status → ARCHIVED
- Cascade: Archive all tasks in team
- **Event:** `TeamArchivedDomainEvent`

## Validation Rules (4)

| Field | Rules |
| ------- | ------- |
| OrganizationId | Required, org must exist |
| Name | Required, max 100 chars, unique per org |
| Description | Optional, max 500 chars |
| LeadId | Required, must be org member |
| Status | Required, valid enum |

## Access Control (2)

| Action | Lead | Org Admin | Member | Non-Member |
| -------- | ------ | ----------- | -------- | ------------ |
| Create | ✓ | ✓ | ✗ | ✗ |
| Update | ✓ | ✓ | ✗ | ✗ |
| Add Member | ✓ | ✓ | ✗ | ✗ |
| Remove Member | ✓ | ✓ | ✗ | ✗ |
| Transfer Lead | ✓ | ✓ | ✗ | ✗ |
| Archive | ✓ | ✓ | ✗ | ✗ |
| View Details | ✓ | ✓ | ✓ | ✗ |

## Integration Points (3)

### Dependencies (3)

- Organization: Validates org exists, user is org member
- Users: Validates user exists and active

### Outgoing Events (3)

- `TeamCreatedDomainEvent` → Notifications, AuditLog
- `TeamMemberAddedDomainEvent` → Notifications, AuditLog
- `TeamMemberRemovedDomainEvent` → Tasks, Notifications, AuditLog
- `TeamLeadTransferredDomainEvent` → Notifications, AuditLog
- `TeamArchivedDomainEvent` → Tasks, Notifications, AuditLog

---

## 5. Tasks Module

**Purpose:** Task/work item management and tracking  
**Schema:** `tasks`  
**Aggregate Root:** TaskEntity  
**Base Route:** `/api/v1/tasks`

## Domain Model (5)

### Task Aggregate

```  ext
├─ OrganizationId (Guid)
├─ TeamId (Guid?, null = personal task)
├─ Title (string, max 200)
├─ Description (string?, max 5000)
├─ Status (TaskStatus enum)
├─ Priority (TaskPriority enum)
├─ CreatorId (Guid)
├─ AssigneeId (Guid)
├─ DueDate (DateTime?)
├─ ReminderAt (DateTime?)
├─ CompletedAt (DateTime?, auto-set)
├─ Comments (collection)
├─ ChecklistItems (collection)
├─ CreatedAt (DateTime)
└─ UpdatedAt (DateTime?)
```

### TaskStatus Enum & Workflow

```  ext
Todo → InProgress → InReview → Done
  ↓         ↓           ↓
        Cancelled
```

### Valid Transitions (2)

- `Todo` → `InProgress`, `Cancelled`
- `InProgress` → `InReview`, `Todo`, `Cancelled`
- `InReview` → `Done`, `InProgress`, `Cancelled`
- `Done` → (terminal)
- `Cancelled` → (terminal)

### TaskPriority Enum

- **Low** (0)
- **Medium** (1)
- **High** (2)
- **Critical** (3)

### Child Entities

#### TaskComment

```  ext
├─ UserId (author)
├─ Content (1-2000 chars)
├─ CreatedAt
├─ UpdatedAt (editable within 24h)
└─ IsDeleted (soft delete)
```

#### ChecklistItem

```  ext
├─ Description (max 500 chars)
├─ IsCompleted (bool)
├─ CompletedAt (auto-set)
├─ CompletedBy (auto-set)
├─ Order (0-indexed)
└─ CreatedAt
```

## Core Business Rules (5)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | DueDate must be future for incomplete tasks | Domain validation |
| 2 | Assignee must be team member (if TeamId set) | Command handler |
| 3 | Status transitions follow workflow | Domain method |
| 4 | Cannot modify cancelled/completed tasks | Domain validation |
| 5 | CompletedAt auto-set when status = Done | Domain method |
| 6 | ReminderAt must be before DueDate | Domain validation |
| 7 | Maximum 50 checklist items per task | Domain validation |
| 8 | Comments editable within 24 hours only | Domain validation |
| 9 | Comment author or task creator can delete comments | Authorization |

## Key Operations (5)

### Create Task

- Creator automatically assigned initially
- Initial status: Todo
- TeamId optional (null = personal task)
- **Event:** `TaskCreatedDomainEvent`

### Update Task

- Creator or current assignee only
- Cannot update cancelled/completed tasks
- Partial update supported
- **Event:** `TaskUpdatedDomainEvent`

### Assign Task

- If team task, assignee must be team member
- Cannot assign cancelled/completed tasks
- Notifies new and old assignees
- **Event:** `TaskAssignedDomainEvent`

### Change Status

- Must follow valid workflow transitions
- CompletedAt auto-set for Done status
- Cannot transition from terminal states
- **Event:** `TaskStatusChangedDomainEvent`

### Complete Task

- Shortcut for status → Done
- Sets CompletedAt timestamp
- Cannot complete cancelled tasks
- **Event:** `TaskCompletedDomainEvent`

### Cancel Task

- Cannot cancel completed tasks
- Creator or team lead only
- Status → Cancelled
- **Event:** `TaskCancelledDomainEvent`

### Comments

- **Add:** Any team member
- **Edit:** Author only, within 24h
- **Delete:** Author or task creator
- Soft delete (shows "deleted" placeholder)
- **Events:** `CommentAdded/Edited/DeletedDomainEvent`

### Checklist

- **Add:** Creator, assignee, or team member (max 50)
- **Toggle:** Team member only
- **Delete:** Creator or assignee only
- **Reorder:** Creator or assignee only
- **Events:** `ChecklistItem*DomainEvent`

### Reminders

- **Set:** Assignee or creator only
- ReminderAt must be past, before DueDate
- Replaces existing reminder
- **Event:** `TaskReminderSetDomainEvent`

## Validation Rules (5)

| Field | Rules |
| ------- | ------- |
| OrganizationId | Required |
| TeamId | Optional (null = personal) |
| Title | Required, max 200 chars |
| Description | Optional, max 5000 chars |
| Priority | Required, valid enum |
| DueDate | Optional, must be future |
| ReminderAt | Optional, before DueDate, future |
| Comment Content | 1-2000 chars |
| Checklist Description | Max 500 chars |
| Checklist Max Items | 50 per task |

## Access Control (3)

| Action | Creator | Assignee | Team Member | Non-Member |
| -------- | --------- | ---------- | ------------- | ------------ |
| Create | ✓ | - | ✓ | ✗ |
| Update | ✓ | ✓ | ✗ | ✗ |
| Assign | ✓ | ✓ | ✗ | ✗ |
| Change Status | ✓ | ✓ | ✗ | ✗ |
| Add Comment | ✓ | ✓ | ✓ | ✗ |
| Edit Own Comment | ✓ | ✓ | ✓ | ✗ |
| Delete Comment | ✓ | Own | Own | ✗ |
| Add Checklist | ✓ | ✓ | ✓ | ✗ |
| Toggle Checklist | ✓ | ✓ | ✓ | ✗ |
| Delete Checklist | ✓ | ✓ | ✗ | ✗ |
| Set Reminder | ✓ | ✓ | ✗ | ✗ |
| View | ✓ | ✓ | ✓ | ✗ |

## Integration Points (4)

### Dependencies (4)

- Teams: Validate team exists, user is member
- Users: Validate user exists and active
- Organization: Validate org exists

### Outgoing Events (4)

- `TaskCreatedDomainEvent` → Calendar, Notifications, AuditLog
- `TaskAssignedDomainEvent` → Notifications, AuditLog
- `TaskStatusChangedDomainEvent` → Notifications, AuditLog
- `TaskCompletedDomainEvent` → Notifications, AuditLog
- `TaskCommentAddedDomainEvent` → Notifications (mentions), AuditLog
- `TaskReminderSetDomainEvent` → Calendar, Notifications

---

## 6. Calendar Module

**Purpose:** Calendar and scheduling management  
**Schema:** `calendar`  
**Aggregate Root:** CalendarEvent  
**Base Route:** `/api/v1/calendar`

## Domain Model (6)

### CalendarEvent Aggregate

```  ext
├─ CreatorId (Guid)
├─ Title (EventTitle, max 200)
├─ Description (string?)
├─ StartTime (DateTime)
├─ EndTime (DateTime)
├─ EventType (EventType enum)
├─ Location (string?)
├─ IsAllDay (bool)
├─ Attendees (collection of EventAttendee)
├─ CreatedAt (DateTime)
└─ UpdatedAt (DateTime?)
```

### EventType Enum

- **Meeting** (0)
- **Personal** (1)
- **Leave** (2)
- **TaskDeadline** (3)

### AttendeeResponseStatus Enum

- **Pending** (0)
- **Accepted** (1)
- **Declined** (2)
- **Tentative** (3)

### EventAttendee Entity

```  ext
├─ UserId (Guid)
├─ ResponseStatus (enum)
├─ AddedAt (DateTime)
└─ RespondedAt (DateTime?)
```

## Core Business Rules (6)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | EndTime must be > StartTime | Domain validation |
| 2 | No overlapping events for same user | Query validation |
| 3 | Cannot add attendees to past events | Domain validation |
| 4 | Cannot remove attendees after event starts | Domain validation |
| 5 | Creator not added as attendee (implicit owner) | Domain rule |
| 6 | Attendees can respond before event ends | Domain validation |
| 7 | Date range queries max 3 months | Query validation |

## Key Operations (6)

### Create Event

- Validates no overlaps for creator
- Attendees optional
- **Event:** `CalendarEventCreatedDomainEvent`

### Update Event

- Creator only
- Check overlaps with new time
- Notifies attendees of changes
- **Event:** `CalendarEventUpdatedDomainEvent`

### Delete Event

- Creator only
- Soft delete
- Notifies attendees
- **Event:** `CalendarEventDeletedDomainEvent`

### Manage Attendees

- **Add:** Before event start, user not already attendee
  - **Event:** `AttendeeAddedDomainEvent`
- **Remove:** Creator only, before event start
  - **Event:** `AttendeeRemovedDomainEvent`
- **Respond (RSVP):** Attendee only, before event ends
  - **Event:** `AttendeeRespondedDomainEvent`

### Get Calendar

- Returns creator's events + events where user is attendee
- Date range required (max 3 months)
- No pagination (limited by date range)

### Suggest Meeting Times

- Finds free slots for all specified attendees
- Requires duration and date range
- Returns list of available time slots

### Mark Leave

- Blocks calendar with EventType = LEAVE
- StartDate, EndDate, LeaveType
- **Event:**`LeaveMarkedDomainEvent`

## Validation Rules (6)

| Field | Rules |
| ------- | ------- |
| Title | Required, max 200 chars |
| Description | Optional, max 2000 chars |
| StartTime | Required, valid DateTime |
| EndTime | Required, must be > StartTime |
| EventType | Required, valid enum |
| Location | Optional, max 200 chars |
| IsAllDay | Required, boolean |

## Integration Points (5)

### Dependencies (5)

- Users: Validate attendees exist and active

### Outgoing Events (5)

- `CalendarEventCreatedDomainEvent` → Notifications, AuditLog
- `CalendarEventUpdatedDomainEvent` → Notifications (attendees), AuditLog
- `CalendarEventDeletedDomainEvent` → Notifications (attendees), AuditLog
- `AttendeeAddedDomainEvent` → Notifications, AuditLog
- `AttendeeRemovedDomainEvent` → Notifications, AuditLog
- `LeaveMarkedDomainEvent` → Notifications, AuditLog

### Consumed By (3)

- Meetings: Creates calendar events when meeting scheduled
- Tasks: Optional deadline reminders

---

## 7. Meetings Module

**Purpose:** Meeting management with agenda, attendees, and minutes  
**Schema:** `meetings`  
**Aggregate Root:** Meeting  
**Base Route:** `/api/v1/meetings`

## Domain Model (7)

### Meeting Aggregate

```  ext
├─ OrganizerId (Guid)
├─ Title (string)
├─ Description (string?)
├─ StartTime (DateTime)
├─ EndTime (DateTime)
├─ ActualStartTime (DateTime?)
├─ ActualEndTime (DateTime?)
├─ Status (MeetingStatus enum)
├─ Location (string?)
├─ MeetingUrl (string?)
├─ Minutes (string?)
├─ Attendees (collection)
├─ AgendaItems (collection)
└─ ActionItems (collection)
```

### MeetingStatus Enum

- **Scheduled** (0)
- **InProgress** (1)
- **Completed** (2)
- **Cancelled** (3)

## Core Business Rules (7)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | At least 1 attendee required | Domain validation |
| 2 | Can start ±5 minutes from scheduled time | Domain validation |
| 3 | Only organizer can start/end meeting | Authorization |
| 4 | Minutes can be added during or after meeting | Domain validation |
| 5 | Syncs with Calendar module | Event handler |
| 6 | Agenda editable before/during meeting | Domain validation |
| 7 | Cannot modify cancelled meetings | Domain validation |

## Key Operations (7)

### Create Meeting

- Auto-creates Calendar event
- Requires: Title, times, attendees
- Optional: Location, MeetingUrl
- **Event:** `MeetingCreatedDomainEvent`

### Manage Attendees (2)

- **Add:** Before start time
  - **Event:** `AttendeeAddedDomainEvent`
- **Remove:** Organizer only, before start
  - **Event:** `AttendeeRemovedDomainEvent`
- **Respond:** Attendee only (Accepted/Declined/Tentative)
  - **Event:** `AttendeeRespondedDomainEvent`

### Reschedule

- Organizer only
- Updates Calendar event
- Notifies all attendees
- **Event:** `MeetingRescheduledDomainEvent`

### Cancel Meeting

- Organizer only, before start
- Status → CANCELLED
- Notifies all attendees
- **Event:** `MeetingCancelledDomainEvent`

### Start/End Meeting

- **Start:** Status → IN_PROGRESS, sets ActualStartTime
  - **Event:** `MeetingStartedDomainEvent`
- **End:** Status → COMPLETED, sets ActualEndTime
  - **Event:** `MeetingEndedDomainEvent`

### Manage Agenda

- **Add:** Any participant
  - **Event:** `AgendaItemAddedDomainEvent`
- **Update:** Organizer, before or during meeting
  - **Event:** `AgendaItemUpdatedDomainEvent`
- **Delete:** Organizer, before meeting start
  - **Event:** `AgendaItemDeletedDomainEvent`

### Manage Minutes

- **Add/Update:** During or after meeting
- **Events:** `MinutesAdded/UpdatedDomainEvent`

## Integration Points (6)

### Dependencies (6)

- Calendar: Creates CalendarEvent
- Users: Validate attendees

### Outgoing Events (6)

- All meeting events → Calendar, Notifications, AuditLog

---

## 8. Chat Module

**Purpose:** Real-time messaging and collaboration  
**Schema:** `chat`  
**Aggregate Roots:** ChatRoom, Message  
**Base Route:** `/api/v1/chat`

## Domain Model (8)

### ChatRoom Aggregate

```  ext
├─ Name (string, required for GROUP)
├─ Type (ChatRoomType enum)
├─ CreatorId (Guid, room admin)
├─ Members (collection of RoomMember)
├─ CreatedAt (DateTime)
```

### Message Aggregate

```  ext
├─ RoomId (Guid)
├─ SenderId (Guid)
├─ Content (MessageContent, max 5000)
├─ SentAt (DateTime)
├─ IsEdited (bool)
├─ EditedAt (DateTime?)
├─ IsDeleted (bool, soft delete)
├─ Reactions (collection)
```

### ChatRoomType Enum

- **Direct** (0) - Exactly 2 members
- **Group** (1) - ≥2 members, name required
- **Channel** (2) - ≥2 members, public visibility

### RoomMemberRole Enum

- **Creator** (0) - Admin, cannot be removed
- **Admin** (1) - Can manage members
- **Member** (2) - Regular participant

### Reaction Enum

- ThumbsUp, Heart, Laugh, Wow, Sad, Angry

## Core Business Rules (8)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | DIRECT: Exactly 2 members | Domain validation |
| 2 | GROUP/CHANNEL: ≥2 members, name required | Domain validation |
| 3 | Creator is admin, cannot be removed | Domain rule |
| 4 | Sender must be room member | Domain validation |
| 5 | Edit within 1 hour only | Domain validation |
| 6 | Delete within 24 hours only | Domain validation |
| 7 | Content or attachment required | Domain validation |
| 8 | Soft delete shows "deleted" placeholder | UI rule |

## Key Operations (8)

### Create Room

- Type: DIRECT, GROUP, or CHANNEL
- Creator auto-added as admin
- **Event:** `ChatRoomCreatedDomainEvent`

### Send Message

- Sender must be member
- Max 5000 chars
- Real-time via SignalR
- **Event:**`MessageSentDomainEvent`

### Edit Message

- Sender only
- Within 1 hour
- Mark as edited
- **Event:** `MessageEditedDomainEvent`

### Delete Message

- Sender only
- Within 24 hours
- Soft delete
- **Event:** `MessageDeletedDomainEvent`

### React to Message

- Room member only
- Toggle reaction (add/remove)
- **Event:** `MessageReactedDomainEvent`

### Manage Members (GROUP only)

- **Add:** Admin/Creator, user not already member
  - **Event:** `RoomMemberAddedDomainEvent`
- **Remove:** Admin/Creator, cannot remove creator
  - **Event:** `RoomMemberRemovedDomainEvent`
- **Leave:** Member can leave, creator must transfer first
  - **Event:** `MemberLeftRoomDomainEvent`
- **Transfer Creator:** Current creator only, new creator must be member
  - **Event:** `RoomCreatorTransferredDomainEvent`

### Mark Read

- Updates LastReadMessageId
- **Event:** `MessagesReadDomainEvent`

### Get Messages

- Cursor-based pagination (BeforeMessageId)
- Reverse chronological
- Members only

### Search Messages

- Full-text search in room
- Paginated
- Members only

## Real-Time (SignalR)

### ChatHub (`/hubs/chat`)

### Methods

- `SendMessage(roomId, content)` → Broadcast
- `TypingIndicator(roomId, isTyping)` → Notify
- `JoinRoom(roomId)` → Subscribe
- `LeaveRoom(roomId)` → Unsubscribe

### Events (Server → Client)

- `ReceiveMessage` - New message
- `MessageEdited` - Edit notification
- `MessageDeleted` - Delete notification
- `UserTyping` - Typing indicator
- `MessageReaction` - New reaction

## Access Control (4)

| Action | Creator | Admin | Member | Non-Member |
| -------- | --------- | ------- | -------- | ------------ |
| Send Message | ✓ | ✓ | ✓ | ✗ |
| Edit Own Message | ✓ | ✓ | ✓ | ✗ |
| Delete Own Message | ✓ | ✓ | ✓ | ✗ |
| Add Member | ✓ | ✓ | ✗ | ✗ |
| Remove Member | ✓ | ✓ | ✗ | ✗ |
| View History | ✓ | ✓ | ✓ | ✗ |

## Integration Points (7)

### Outgoing Events (7)

- `MessageSentDomainEvent` → Notifications (mentions), AuditLog
- `MessageEditedDomainEvent` → AuditLog
- `MessageDeletedDomainEvent` → AuditLog
- `RoomMemberAddedDomainEvent` → Notifications, AuditLog

---

## 9. Notifications Module

**Purpose:** User notifications and real-time alerts  
**Schema:** `notifications`  
**Aggregate Root:** Notification  
**Base Route:** `/api/v1/notifications`

## Domain Model (9)

### Notification Aggregate

```  ext
├─ UserId (recipient, Guid)
├─ Title (string, max 200)
├─ Message (string, max 1000)
├─ Type (NotificationType enum)
├─ Priority (NotificationPriority enum)
├─ SourceEntityId (Guid?, reference)
├─ ReadAt (DateTime?, null if unread)
├─ IsDeleted (bool, soft delete)
└─ CreatedAt (DateTime)
```

### NotificationType Enum

- TaskAssigned, TaskStatusChanged, TaskCommentAdded
- MeetingScheduled, MeetingRescheduled, MeetingReminder, MeetingStarted
- TeamInvitation, OrganizationInvitation
- Mention, PasswordReset, EmailVerification
- MessageReceived, FileUploaded
- System

### NotificationPriority Enum

- **Low** (0)
- **Medium** (1)
- **High** (2)
- **Urgent** (3)

## Core Business Rules (9)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Triggered by domain events from other modules | Event handlers |
| 2 | Stored in DB for persistence | Domain model |
| 3 | Sent via SignalR for real-time delivery | Integration |
| 4 | Auto-cleanup: Delete read notifications > 30 days | Background job |
| 5 | Priority determines urgency | UI display |
| 6 | User can only access their own notifications | Authorization |

## Key Operations (9)

### Send Notification (Internal)

- Triggered by domain event handlers
- Stored in database
- Real-time push via SignalR
- **Event:** `NotificationSentDomainEvent`

### Mark Read (2)

- User must be recipient
- Sets ReadAt timestamp
- **Event:** `NotificationReadDomainEvent`

### Mark All Read

- Marks all unread as read
- Bulk update
- **Event:** `AllNotificationsReadDomainEvent`

### Delete Notification

- User must be recipient
- Soft delete (IsDeleted = true)
- **Event:** `NotificationDeletedDomainEvent`

### Clear All

- Deletes READ notifications > 30 days old
- Cleanup operation
- **Event:** `NotificationsClearedDomainEvent`

### Get User Notifications

- User's notifications only
- Filter by read status and/or type
- Pagination mandatory
- Ordered by CreatedAt DESC

### Get Unread Count

- Fast query (indexed)
- Frequently accessed (consider caching)

## Real-Time (SignalR) (2)

### NotificationHub (`/hubs/notifications`)

### Methods (2)

- `GetUnreadCount()` → Returns count
- `MarkAsRead(notificationId)`
- `MarkAllAsRead()`

### Events (Server → Client) (2)

- `ReceiveNotification(notification)` - New notification
- `UnreadCountChanged(count)` - Updated count

### Connection

- User connects on login
- Grouped by UserId

## Event Subscriptions

| Source Module | Event | Notification Created |
| --------------- | ------- | --------------------- |
| Auth | UserRegisteredDomainEvent | Welcome notification |
| Tasks | TaskAssignedDomainEvent | "Task assigned to you" |
| Tasks | TaskStatusChangedDomainEvent | "Task status updated" |
| Tasks | TaskCommentAddedDomainEvent | "New comment" (if mentioned) |
| Meetings | MeetingCreatedDomainEvent | "Meeting invitation" |
| Meetings | MeetingRescheduledDomainEvent | "Meeting rescheduled" |
| Teams | TeamMemberAddedDomainEvent | "Added to team" |
| Organization | MemberAddedDomainEvent | "Added to organization" |
| Chat | MessageSentDomainEvent | "New message" (if mentioned) |

## Integration Points (8)

### Incoming Events

- Subscribes to ALL module domain events requiring notifications

### Outgoing Events (8)

- `NotificationSentDomainEvent` → AuditLog
- `NotificationReadDomainEvent` → AuditLog

---

## 10. File Storage Module

**Purpose:** Secure file management and storage  
**Schema:** `filestorage`  
**Aggregate Root:** FileRecord  
**Base Route:** `/api/v1/files`

## Domain Model (10)

### FileRecord Aggregate

```  ext
├─ FileName (string, max 255, internal)
├─ OriginalName (string, max 255, user's name)
├─ ContentType (string, max 100, MIME)
├─ Size (long, bytes)
├─ StoragePath (string, internal path)
├─ EntityType (FileEntityType enum)
├─ EntityId (Guid, owning entity)
├─ UploadedById (Guid)
├─ UploadedAt (DateTime)
├─ Status (FileStatus enum)
└─ Hash (string, SHA-256 integrity)
```

### FileEntityType Enum

- **UserAvatar** (0)
- **TaskAttachment** (1)
- **CommentAttachment** (2)
- **OrganizationLogo** (3)
- **ChatMessage** (4)

### FileStatus Enum

- **Uploading** (0)
- **Available** (1)
- **Deleted** (2)
- **Quarantined** (3)

## Core Business Rules (10)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Max file size: 50MB | Upload validation |
| 2 | Supported file types only (whitelist) | Upload validation |
| 3 | Files must be associated with entity | Domain rule |
| 4 | Soft delete logic (retain record) | Domain method |
| 5 | Physical file removed after grace period (7 days) | Background job |
| 6 | Secure access verification | Authorization |
| 7 | Hash generated for integrity check | Upload process |

## Supported File Types (Whitelist)

### Images

- jpg, jpeg, png, gif, svg, webp

### Documents

- pdf, doc, docx, xls, xlsx, ppt, pptx, txt, csv

### Archives

- zip, rar, 7z

### Code

- js, ts, html, css, json, xml, md

## Key Operations (10)

### Upload File

- Validate size (<50MB)
- Validate extension (whitelist)
- Generate unique internal name
- Calculate SHA-256 hash
- Optional: Virus scan (future)
- **Event:** `FileUploadedDomainEvent`

### Download File

- Access control check (owner or entity member)
- Returns file stream
- Supports range requests (video/audio)

### Get File Metadata

- Returns FileMetadataDto
- Size, type, owner, upload date, hash

### Delete File

- Owner or Admin only
- Soft delete initially
- Schedule physical deletion (7 days later)
- **Event:** `FileDeletedDomainEvent`

### List Files

- Filter by EntityType, EntityId
- Pagination mandatory
- Sort by UploadedAt DESC

### Get Temporary URL

- Returns pre-signed URL (S3/Blob)
- Default expiry: 60 minutes

## Access Control Logic

| EntityType | Read Access | Write Access |
| ------------ | ------------- | -------------- |
| UserAvatar | Public | Owner, Admin |
| OrganizationLogo | Public | Org Admin |
| TaskAttachment | Team Member | Team Member |
| CommentAttachment | Team Member | Comment Author |
| ChatMessage | Room Member | Sender |

## Storage Strategy

### Local Development

Path: `App_Data/Uploads/{EntityType}/{Date}/{Guid}_{FileName}`

### Production (Cloud)

- **Azure Blob:** Container `uploads`, Path `{EntityType}/{Guid}/{FileName}`
- **AWS S3:** Bucket `workhub-uploads`, Path `{EntityType}/{Guid}/{FileName}`

## Integration Points (9)

### Dependencies (7)

- Users: Access control validation

### Outgoing Events (9)

- `FileUploadedDomainEvent` → Notifications, AuditLog
- `FileDeletedDomainEvent` → Notifications, AuditLog

---

## 11. Audit Log Module

**Purpose:** Comprehensive system activity tracking and compliance  
**Schema:** `auditlog`  
**Aggregate Root:** AuditLogEntry  
**Base Route:** `/api/v1/audit` (Admin only)

## Domain Model (11)

### AuditLogEntry Aggregate

```  ext
├─ UserId (Guid, who performed action)
├─ UserEmail (string, snapshot)
├─ Action (AuditAction enum)
├─ EntityType (string)
├─ EntityId (Guid)
├─ OldValues (JSON string, optional)
├─ NewValues (JSON string, optional)
├─ IpAddress (string, optional)
├─ UserAgent (string, optional)
├─ Timestamp (DateTime)
└─ AdditionalData (JSON string, optional)
```

### AuditAction Enum

- **Create** (0)
- **Update** (1)
- **Delete** (2)
- **Login** (3)
- **Logout** (4)
- **Assign** (5)
- **Remove** (6)
- **Archive** (7)
- **Restore** (8)
- **StatusChange** (9)
- **PasswordChange** (10)
- **RoleChange** (11)

## Core Business Rules (11)

| # | Rule | Enforcement |
| --- | ------ | ------------- |
| 1 | Records are immutable | Application + DB permissions |
| 2 | All critical actions must be logged | Event handlers |
| 3 | Sensitive data must be redacted | Logging interceptor |
| 4 | Retention policy: 1 year (configurable) | Background job |
| 5 | Only Admin role can access logs | Authorization |
| 6 | Performance: Async logging (fire & forget) | Implementation |

## Key Operations (11)

### Log Action (Internal)

- Triggered by Domain Events
- Captures state changes (Old/New values)
- Includes IP address, user agent
- Async processing (queue-based recommended)
- No domain event (terminal operation)

### Get Entity Audit Trail

- Admin only
- Returns change history for specific entity
- Pagination mandatory
- Ordered by Timestamp DESC

### Get User Activity

- Admin only
- Track all actions by specific user
- Date range filter
- Export capability (CSV/JSON) - Future

### Search Audit Logs

- Admin only
- Advanced filtering: User, Entity, Action, DateRange
- Pagination mandatory
- Performance: Heavy indexing

## Sensitive Data Redaction

### Always Redacted

- Passwords (any field containing "password")
- Tokens (JWT, refresh tokens, verification tokens)
- API keys
- Banking information (if applicable)

### Partially Redacted

- Email (show first 3 chars + domain)
- Phone (show last 4 digits)
- Credit card (show last 4 digits)

## Event Subscriptions (2)

### Subscribed to ALL domain events from

- Auth: Registration, Login, Logout, Password changes
- Users: Profile updates, Status changes
- Organization: Create, Update, Member changes, Archive
- Teams: Create, Update, Member changes, Archive
- Tasks: CRUD, Assign, Status changes, Comments
- Calendar: Event CRUD, Attendee changes
- Meetings: CRUD, Agenda, Minutes
- Chat: Room/Message operations
- FileStorage: Upload, Delete
- Notifications: (minimal logging)

## Performance Strategy

### Write-Heavy Optimization

- Async logging (Fire & Forget or Queue-based)
- Dedicated logging DB (optional)
- Monthly table partitioning (for large datasets)

### Read Optimization

- Heavy indexing on query fields
- Materialized views for common queries
- Archive old logs to cold storage

## Security Considerations

### Access Control (5)

- Strictly limited to Admin role
- No UPDATE or DELETE operations allowed
- DB-level permissions enforced

### Tamper-Proofing

- Application-level immutability
- DB permissions: SELECT + INSERT only
- Optional: Blockchain/hash chain for verification

### Compliance

- GDPR: Right to access (users can request their logs)
- SOX/HIPAA: Audit trail preservation
- Data retention policies enforced

---

## Cross-Module Integration Summary

### Module Dependencies Map

```  ext
Auth → Users
Users ← (Used by all modules)
Organization → Users
Teams → Organization, Users
Tasks → Teams, Users, Organization
Calendar → Users
Meetings → Calendar, Users
Chat → Users, Teams
Notifications ← (Subscribes to all modules)
FileStorage → Users
AuditLog ← (Subscribes to all modules)
```

### Common Value Objects

#### Email (SharedKernel)

- Validation: Required, valid format, max 255 chars
- Normalized: Lowercase
- Immutable after creation

#### PhoneNumber (SharedKernel)

- Validation: Valid format, max 20 chars
- Optional field
- International formats supported

#### DateTimeRange (SharedKernel)

- StartTime, EndTime
- Validation: EndTime > StartTime
- Overlap detection logic

---

## Global Error Codes

### HTTP Status Codes

| Code | Usage |
| ------ | ------- |
| 200 | Success (GET) |
| 201 | Created (POST) |
| 204 | No Content (PUT/DELETE) |
| 400 | Bad Request (validation errors) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (entity doesn't exist) |
| 409 | Conflict (business rule violation) |
| 500 | Internal Server Error |

### Error Response Format

```json
{
  "type": "https://example.com/errors/validation",
  "title": "Validation Failed",
  "status": 400,
  "detail": "One or more validation errors occurred.",
  "errors": {
    "Title": ["Title is required", "Title cannot exceed 200 characters"]
  },
  "traceId": "00-abc123-def456-00"
}
```

---

**Last Updated:** March 2026  
**Version:** 3.2.1  
**Status:** Production Ready  
**Total Modules:** 11  
**Total Endpoints:** 149
