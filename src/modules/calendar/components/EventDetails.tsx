import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { EventRSVP } from './EventRSVP';
import type { CalendarEventDetails, AttendeeResponseStatus } from '../types/calendar.types';
import { EventType } from '../types/calendar.types';
import { formatLocaleDate, formatLocaleDateTime } from '@/core/utils/date.utils';

interface EventDetailsProps {
  event: CalendarEventDetails;
  currentUserId?: string;
  onRespond?: (status: AttendeeResponseStatus) => void;
  isResponding?: boolean;
}

export const EventDetails = ({
  event,
  currentUserId,
  onRespond,
  isResponding
}: EventDetailsProps) => {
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

  const responseStatusColors: Record<number, BadgeColor> = {
    0: 'gray',   // Pending
    1: 'green',  // Accepted
    2: 'red',    // Declined
    3: 'yellow', // Tentative
  };

  const responseStatusLabels: Record<number, string> = {
    0: t('responseStatus.pending'),
    1: t('responseStatus.accepted'),
    2: t('responseStatus.declined'),
    3: t('responseStatus.tentative'),
  };

  const currentUserAttendee = currentUserId
    ? event.attendees.find(a => a.userId === currentUserId)
    : null;

  return (
    <div className="space-y-8">
      <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl bg-${eventTypeColors[event.eventType]}-50 text-${eventTypeColors[event.eventType]}-600`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-foreground leading-tight">{event.title}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge color={eventTypeColors[event.eventType]}>
                  {eventTypeLabels[event.eventType]}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {event.description && (
          <div className="bg-muted rounded-xl p-5 mb-8 border border-border">
            <p className="text-card-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8 border-b border-border text-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-muted-foreground font-medium uppercase tracking-tighter text-[10px]">{t('time')}</p>
              <p className="text-foreground font-semibold">
                {event.isAllDay
                  ? t('allDay')
                  : `${formatLocaleDateTime(event.startTime, { dateStyle: 'medium', timeStyle: 'short' })} - ${formatLocaleDateTime(event.endTime, { dateStyle: 'medium', timeStyle: 'short' })}`}
              </p>
            </div>
          </div>
          {event.location && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
              </div>
              <div>
                <p className="text-muted-foreground font-medium uppercase tracking-tighter text-[10px]">{t('location')}</p>
                <p className="text-foreground font-semibold">{event.location}</p>
              </div>
            </div>
          )}
        </div>

        {/* RSVP Section */}
        {currentUserAttendee && onRespond && (
          <div className="mt-8">
            <EventRSVP
              currentStatus={currentUserAttendee.responseStatus}
              onRespond={onRespond}
              isLoading={isResponding}
            />
          </div>
        )}
      </div>

      {event.attendees && event.attendees.length > 0 && (
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="bg-muted px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">{t('guestList')} ({event.attendees.length})</h2>
          </div>
          <div className="divide-y divide-border">
            {event.attendees.map((attendee) => (
              <div
                key={attendee.id}
                className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                    {attendee.userName?.charAt(0) || '?'}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{attendee.userName || attendee.userId}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {t('invited')}: {formatLocaleDate(attendee.addedAt)}
                    </div>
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


