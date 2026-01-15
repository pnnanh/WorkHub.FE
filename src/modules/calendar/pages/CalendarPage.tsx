import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { useCalendarMutations } from '../hooks/useCalendarMutations';
import type { CreateEventFormData } from '../validators/calendar.validators';
import type { CalendarEvent } from '../types/calendar.types';

export const CalendarPage = () => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  });

  const { data, isLoading, error } = useCalendarEvents({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });
  const { createEvent } = useCalendarMutations();

  const handleCreateEvent = async (formData: CreateEventFormData) => {
    try {
      await createEvent.mutateAsync(formData);
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create event:', err);
    }
  };

  const handleEventClick = (eventId: string) => {
    navigate(`/calendar/${eventId}`);
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const currentStart = new Date(dateRange.startDate);
    const newDate = new Date(currentStart);
    
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }

    const startDate = new Date(newDate.getFullYear(), newDate.getMonth(), 1);
    const endDate = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0);

    setDateRange({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  };

  const getCurrentMonthYear = () => {
    const date = new Date(dateRange.startDate);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message="Failed to load calendar events" />;

  const events = data?.value || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Calendar</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => handleMonthChange('prev')}>
              ←
            </Button>
            <span className="text-lg font-semibold min-w-[200px] text-center">
              {getCurrentMonthYear()}
            </span>
            <Button variant="secondary" onClick={() => handleMonthChange('next')}>
              →
            </Button>
          </div>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>Create Event</Button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No events scheduled for this month
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event: CalendarEvent) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => handleEventClick(event.id)}
            />
          ))}
        </div>
      )}

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Event"
      >
        <EventForm
          onSubmit={handleCreateEvent}
          onCancel={() => setShowCreateModal(false)}
          isLoading={createEvent.isPending}
        />
      </Modal>
    </div>
  );
};
