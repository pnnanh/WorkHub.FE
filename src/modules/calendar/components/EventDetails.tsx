import { Badge } from '@/shared/components/ui/Badge';
import type { CalendarEventDetails } from '../types/calendar.types';
import { EventType, AttendeeResponseStatus } from '../types/calendar.types';

interface EventDetailsProps {
  event: CalendarEventDetails;
}

export const EventDetails = ({ event }: EventDetailsProps) => {
  const eventTypeColors: Record<EventType, string> = {
    [EventType.Meeting]: 'blue',
    [EventType.Personal]: 'green',
    [EventType.Leave]: 'orange',
    [EventType.TaskDeadline]: 'red',
  };

  const eventTypeLabels: Record<EventType, string> = {
    [EventType.Meeting]: 'Meeting',
    [EventType.Personal]: 'Personal',
    [EventType.Leave]: 'Leave',
    [EventType.TaskDeadline]: 'Deadline',
  };

  const responseStatusColors: Record<AttendeeResponseStatus, string> = {
    [AttendeeResponseStatus.Pending]: 'gray',
    [AttendeeResponseStatus.Accepted]: 'green',
    [AttendeeResponseStatus.Declined]: 'red',
    [AttendeeResponseStatus.Tentative]: 'yellow',
  };

  const responseStatusLabels: Record<AttendeeResponseStatus, string> = {
    [AttendeeResponseStatus.Pending]: 'Pending',
    [AttendeeResponseStatus.Accepted]: 'Accepted',
    [AttendeeResponseStatus.Declined]: 'Declined',
    [AttendeeResponseStatus.Tentative]: 'Tentative',
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-2xl font-bold">{event.title}</h1>
          <Badge color={eventTypeColors[event.eventType]}>
            {eventTypeLabels[event.eventType]}
          </Badge>
        </div>

        {event.description && (
          <p className="text-gray-600 mb-4">{event.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold">Start:</span>{' '}
            {event.isAllDay ? 'All Day' : formatDateTime(event.startTime)}
          </div>
          <div>
            <span className="font-semibold">End:</span>{' '}
            {event.isAllDay ? 'All Day' : formatDateTime(event.endTime)}
          </div>
          {event.location && (
            <div>
              <span className="font-semibold">Location:</span> {event.location}
            </div>
          )}
          {event.creatorName && (
            <div>
              <span className="font-semibold">Organizer:</span> {event.creatorName}
            </div>
          )}
        </div>
      </div>

      {event.attendees && event.attendees.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Attendees ({event.attendees.length})</h2>
          <div className="space-y-2">
            {event.attendees.map((attendee) => (
              <div
                key={attendee.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium">{attendee.userName || attendee.userId}</div>
                  <div className="text-xs text-gray-500">
                    Added: {new Date(attendee.addedAt).toLocaleDateString()}
                  </div>
                </div>
                <Badge color={responseStatusColors[attendee.responseStatus]}>
                  {responseStatusLabels[attendee.responseStatus]}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
