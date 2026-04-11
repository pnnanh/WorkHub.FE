# Calendar Module (Frontend Business Logic)

## 1. Scope and Responsibility

Calendar module handles events, attendance, and scheduling intelligence:

- Calendar grid/list by time range
- Event details and attendee responses
- Conflict check, suggested times, user availability

## 2. Route Mapping and Access

- `/calendar`
- `/calendar/:id` (event detail route in router)

## 3. Real Code Map

- API: `src/modules/calendar/api/calendar.api.ts`
- Pages: `CalendarPage.tsx`, `EventDetailPage.tsx`
- Components: `EventCard`, `EventDetails`, `EventForm`, `EventRSVP`
- Hooks: `useCalendarEvents`, `useCalendarEvent`, `useCalendarMutations`, `useCalendarConflicts`, `useSuggestedTimes`, `useUserAvailability`
- Types: `calendar.types.ts`
- Validators: `calendar.validators.ts`

## 4. API Surface Used by Frontend

From `calendar.api.ts`:

- Event lifecycle: `createEvent`, `updateEvent`, `deleteEvent`, `getEvent`, `getCalendar`
- Attendance: `addAttendee`, `removeAttendee`, `respondToEvent`, `getAttendees`
- Scheduling helpers: `suggestTimes`, `checkConflicts`, `getUserAvailability`
- Leave flow: `markLeave`

## 5. Business Rules in Frontend

- Date/time serialization must stay consistent across filters and forms
- Availability and conflict checks should run before submit in scheduling flows
- RSVP status updates should sync event detail and calendar list caches

## 6. Query Key Conventions

From `src/modules/calendar/hooks/*`:

```typescript
['calendar', 'events', params]         // Calendar events with date range filters
['calendar', 'events', id]             // Specific event detail
['calendar', 'conflicts', params]      // Conflict check results
['calendar', 'suggest-times', params]  // Suggested times for scheduling
['calendar', 'availability', params]   // User availability data
```

**Reasoning**:

- All calendar keys prefixed with 'calendar'
- Events use nested structure with params/id
- Helper queries (conflicts, availability, suggest-times) are separate keys
- Date range parameters included in event list key

## 7. Cache Invalidation Strategy

From `src/modules/calendar/hooks/useCalendarMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createEvent()` → invalidate `['calendar', 'events']`
- `updateEvent(id)` → invalidate `['calendar', 'events']`, `['calendar', 'events', id]`
- `deleteEvent()` → invalidate `['calendar', 'events']`
- `addAttendee(eventId)` → invalidate `['calendar', 'events']`, `['calendar', 'events', eventId]`
- `removeAttendee(eventId)` → invalidate `['calendar', 'events']`, `['calendar', 'events', eventId]`
- `markLeave()` → invalidate `['calendar', 'events']`
- `respondToEvent(eventId)` → invalidate `['calendar', 'events']`, `['calendar', 'events', eventId]`

**Cross-Module Impact**:

- Meeting operations also invalidate `['calendar']` keys (meetings appear on calendar)

**Reasoning**:

- Event mutations affect both calendar grid and event detail
- Attendee changes impact event detail and list (attendee count shown in cards)
- RSVP updates affect event status in both views

## 8. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Event doesn't exist → Show "Event not found"
- **403 Forbidden**: Not invited or insufficient permissions → Show "You're not invited to this event"
- **400 Validation Error**: Invalid date/time → Show field-specific errors (e.g., "End time must be after start time")
- **409 Conflict**: Scheduling conflict detected → Show "You have a conflicting event at this time"
- **Network Error**: Connection lost → Show "Unable to load calendar"

**Error Display**:

- Event form: Inline validation errors + conflict warnings
- Calendar grid: Toast notifications for event actions
- RSVP actions: Toast on success/error

**Error Recovery**:

- Retry button on network errors
- Conflict checker runs before final submit
- Form preserves input on validation errors

## 9. i18n Namespace

- `public/locales/en/calendar.json`
- `public/locales/vi/calendar.json`
