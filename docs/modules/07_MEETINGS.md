# Meetings Module (Frontend Business Logic)

## 1. Scope and Responsibility

Meetings module covers scheduling plus execution artifacts:

- Meeting list/detail, attendee management
- Agenda management, minutes, notes, action items
- Start/end/reschedule/cancel flows

## 2. Route Mapping and Access

- `/meetings`
- `/meetings/:id`

## 3. Real Code Map

- API: `src/modules/meetings/api/meetings.api.ts`, `meetings.graphql.ts`
- Pages: `MeetingsPage.tsx`, `MeetingDetailPage.tsx`
- Components: `MeetingCard`, `MeetingForm`, `MeetingAgendaManager`, `AgendaList`, `AgendaItemForm`, `AddAgendaItemForm`, `MeetingMinutesManager`, `MinutesEditor`, `ActionItemsList`, `MeetingRSVP`, `UpcomingMeetings`
- Hooks: `useMeetings`, `useMeeting`, `useMeetingMutations`, `useSearchMeetings`, `useUpcomingMeetings`, `useMeetingsGraphQL`
- Types: `meeting.types.ts`
- Validators: `meeting.validators.ts`

## 4. API Surface Used by Frontend

From `meetings.api.ts`:

- Lifecycle: `createMeeting`, `getMeeting`, `updateMeeting`, `listMeetings`, `searchMeetings`, `getUpcomingMeetings`, `cancelMeeting`
- Attendees: `addAttendee`, `removeAttendee`, `getMeetingAttendees`, `respondToMeeting`
- Agenda: `addAgendaItem`, `getAgenda`, `updateAgendaItem`, `deleteAgendaItem`
- Runtime: `startMeeting`, `endMeeting`, `rescheduleMeeting`
- Notes/minutes: `addMinutes`, `updateMinutes`, `addNotes`

## 5. GraphQL Surface

From `meetings.graphql.ts`:

- Queries: `GET_MEETING`, `GET_UPCOMING_MEETINGS`
- Mutation: `CREATE_MEETING`
- Subscriptions: `ON_MEETING_REMINDER`, `ON_MEETING_STATUS_CHANGED`, `ON_MEETING_CREATED`

## 6. Business Rules in Frontend

- Meeting detail composes attendee, agenda, minutes, and status actions
- Actions with timeline impact (reschedule/start/end/cancel) should refresh list + detail
- Minutes and notes editing should preserve draft UX and conflict-safe updates

## 7. Query Key Conventions

From `src/modules/meetings/hooks/*`:

```typescript
['meetings', 'list', params]       // Meeting list with filters
['meetings', 'upcoming', limit]    // Upcoming meetings widget
['meetings', 'search', params]     // Search results
['meetings', id]                   // Meeting detail
```

**Reasoning**:

- Separate list vs upcoming vs search queries
- Parameters included for filtered/paginated results
- Detail uses simple `['meetings', id]` key

## 8. Cache Invalidation Strategy

From `src/modules/meetings/hooks/useMeetingMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createMeeting()` → invalidate `['meetings']`, `['calendar']`
- `updateMeeting(id)` → invalidate `['meetings']`, `['meetings', id]`, `['calendar']`
- `rescheduleMeeting(id)` → invalidate `['meetings']`, `['meetings', id]`, `['calendar']`
- `cancelMeeting(meetingId)` → invalidate `['meetings']`, `['meetings', meetingId]`
- `startMeeting(meetingId)` → invalidate `['meetings']`, `['meetings', meetingId]`
- `endMeeting(meetingId)` → invalidate `['meetings']`, `['meetings', meetingId]`
- `addAttendee(meetingId)` → invalidate `['meetings', meetingId]`
- `removeAttendee(meetingId)` → invalidate `['meetings', meetingId]`
- `addAgendaItem(meetingId)` → invalidate `['meetings', meetingId]`
- `updateAgendaItem(meetingId)` / `deleteAgendaItem(meetingId)` → invalidate `['meetings', meetingId]`
- `addMinutes(meetingId)` / `updateMinutes(meetingId)` → invalidate `['meetings', meetingId]`
- `respondToMeeting(meetingId)` → invalidate `['meetings', meetingId]`

**Cross-Module Impact**:

- Meeting CRUD invalidates `['calendar']` (meetings shown on calendar)

**Reasoning**:

- Lifecycle operations (create/update/reschedule) affect both list and calendar
- Attendee/agenda/minutes changes only affect detail view
- Status changes (start/end/cancel) affect list and detail

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Meeting doesn't exist → Show "Meeting not found"
- **403 Forbidden**: Not invited or insufficient permissions → Show "You're not invited to this meeting"
- **400 Validation Error**: Invalid data → Show field-specific errors (e.g., "Meeting title required")
- **409 Conflict**: Meeting already started/ended → Show "Meeting has already started"
- **Network Error**: Connection lost → Show "Unable to load meetings"

**Error Display**:

- Meeting form: Inline validation errors
- Meeting actions (start/end/cancel): Toast notifications
- Agenda/minutes editing: Inline error messages

**Error Recovery**:

- Retry button on network errors
- Form preserves input on validation errors
- Meeting status operations can be retried

## 10. i18n Namespace

- `public/locales/en/meetings.json`
- `public/locales/vi/meetings.json`
