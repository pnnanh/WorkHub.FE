import { Badge } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import type { CalendarEvent } from '../types/calendar.types';
import { EventType } from '../types/calendar.types';

interface EventCardProps {
  event: CalendarEvent;
  onClick?: () => void;
}

export const EventCard = ({ event, onClick }: EventCardProps) => {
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

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg">{event.title}</h3>
        <Badge color={eventTypeColors[event.eventType]}>
          {eventTypeLabels[event.eventType]}
        </Badge>
      </div>

      {event.description && (
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{event.description}</p>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span>
          {event.isAllDay ? (
            'All Day'
          ) : (
            <>
              {formatTime(event.startTime)} - {formatTime(event.endTime)}
            </>
          )}
        </span>
        {event.location && <span>📍 {event.location}</span>}
      </div>

      {event.creatorName && (
        <div className="mt-2 text-xs text-gray-400">Organizer: {event.creatorName}</div>
      )}
    </Card>
  );
};
