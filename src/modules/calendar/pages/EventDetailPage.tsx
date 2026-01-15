import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { EventDetails } from '../components/EventDetails';
import { useCalendarEvent } from '../hooks/useCalendarEvent';
import { useCalendarMutations } from '../hooks/useCalendarMutations';

export const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useCalendarEvent(id!);
  const { deleteEvent } = useCalendarMutations();

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      await deleteEvent.mutateAsync(id!);
      navigate('/calendar');
    } catch (err) {
      console.error('Failed to delete event:', err);
    }
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message="Failed to load event details" />;
  if (!data?.value) return <ErrorMessage message="Event not found" />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/calendar')}>
          ← Back to Calendar
        </Button>
        <Button variant="destructive" onClick={handleDelete} isLoading={deleteEvent.isPending}>
          Delete Event
        </Button>
      </div>

      <EventDetails event={data.value} />
    </div>
  );
};
