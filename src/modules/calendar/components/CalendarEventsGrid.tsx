import { useTranslation } from 'react-i18next';
import { DataState } from '@/shared/components/feedback';
import type { CalendarEvent } from '../types/calendar.types';
import { EventCard } from './EventCard';

interface CalendarEventsGridProps {
  events: CalendarEvent[];
  isLoading: boolean;
  error: unknown;
  onEventClick: (eventId: string) => void;
}

export const CalendarEventsGrid = ({
  events,
  isLoading,
  error,
  onEventClick,
}: CalendarEventsGridProps) => {
  const { t } = useTranslation('calendar');

  return (
    <DataState
      isLoading={isLoading}
      error={error}
      isEmpty={events.length === 0}
      emptyTitle={t('noEventsThisMonth')}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} onClick={() => onEventClick(event.id)} />
        ))}
      </div>
    </DataState>
  );
};

export default CalendarEventsGrid;