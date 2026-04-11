import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import type { CalendarEvent } from '../types/calendar.types';
import { EventType } from '../types/calendar.types';
import { formatLocaleTime } from '@/core/utils/date.utils';

interface EventCardProps {
  event: CalendarEvent;
  onClick?: () => void;
}

export const EventCard = ({ event, onClick }: EventCardProps) => {
  const { t } = useTranslation('calendar');
  const eventTypeColors: Record<EventType, BadgeColor> = {
    [EventType.Meeting]: 'blue',
    [EventType.Personal]: 'green',
    [EventType.Leave]: 'orange',
    [EventType.TaskDeadline]: 'red',
  };

  const eventTypeLabels: Record<EventType, string> = {
    [EventType.Meeting]: t('eventTypes.meeting'),
    [EventType.Personal]: t('eventTypes.personal'),
    [EventType.Leave]: t('eventTypes.leave'),
    [EventType.TaskDeadline]: t('eventTypes.taskDeadline'),
  };

  return (
    <Card
      className="p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }
      } : undefined}
      aria-label={event.title}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg">{event.title}</h3>
        <Badge color={eventTypeColors[event.eventType]}>
          {eventTypeLabels[event.eventType]}
        </Badge>
      </div>

      {event.description && (
        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{event.description}</p>
      )}

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>
          {event.isAllDay ? (
            t('allDay')
          ) : (
            <>
              {formatLocaleTime(event.startTime)} - {formatLocaleTime(event.endTime)}
            </>
          )}
        </span>
        {event.location && <span>📍 {event.location}</span>}
      </div>

      {event.creatorName && (
        <div className="mt-2 text-xs text-muted-foreground">{t('organizer')}: {event.creatorName}</div>
      )}
    </Card>
  );
};

