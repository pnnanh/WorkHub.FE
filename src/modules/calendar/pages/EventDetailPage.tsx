import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Select from '@/shared/components/ui/Select';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { EventDetails } from '../components/EventDetails';
import { useCalendarEvent } from '../hooks/useCalendarEvent';
import { useCalendarMutations } from '../hooks/useCalendarMutations';
import { useAuth } from '@/core/hooks/useAuth';
import type { AttendeeResponseStatus } from '../types/calendar.types';
import { useUsers } from '../../users/hooks';
import React from 'react';

export const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useCalendarEvent(id!);
  const { deleteEvent, respondToEvent, addAttendee, removeAttendee } = useCalendarMutations();
  const { data: usersData } = useUsers({ pageSize: 50 });
  const [selectedUserId, setSelectedUserId] = React.useState('');

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      await deleteEvent.mutateAsync(id!);
      navigate('/calendar');
    } catch (err) {
      console.error('Failed to delete event:', err);
    }
  };

  const handleRespond = async (status: AttendeeResponseStatus) => {
    if (!id) return;
    try {
      await respondToEvent.mutateAsync({ eventId: id, status });
      refetch();
    } catch (err) {
      console.error('Failed to respond to event:', err);
    }
  };

  const handleAddAttendee = async () => {
    if (!id || !selectedUserId) return;
    try {
      await addAttendee.mutateAsync({ eventId: id, data: { userId: selectedUserId } });
      setSelectedUserId('');
      refetch();
    } catch (err) {
      console.error('Failed to add attendee:', err);
    }
  };

  const handleRemoveAttendee = async (userId: string) => {
    if (!id) return;
    try {
      await removeAttendee.mutateAsync({ eventId: id, userId });
      refetch();
    } catch (err) {
      console.error('Failed to remove attendee:', err);
    }
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message="Failed to load event details" />;
  if (!data?.value) return <ErrorMessage message="Event not found" />;

  const attendees = data.value.attendees || [];
  const attendeeUserIds = new Set(attendees.map((attendee) => attendee.userId));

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

      <EventDetails
        event={data.value}
        currentUserId={user?.id}
        onRespond={handleRespond}
        isResponding={respondToEvent.isPending}
      />

      <Card>
        <CardHeader>
          <CardTitle>Manage Attendees</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="md:flex-1"
            >
              <option value="">Select a user</option>
              {usersData?.items
                .filter((userItem) => !attendeeUserIds.has(userItem.id))
                .map((userItem) => (
                  <option key={userItem.id} value={userItem.id}>
                    {userItem.firstName} {userItem.lastName} ({userItem.email})
                  </option>
                ))}
            </Select>
            <Button
              onClick={handleAddAttendee}
              disabled={!selectedUserId}
              isLoading={addAttendee.isPending}
            >
              Add Attendee
            </Button>
          </div>

          {attendees.length === 0 && (
            <div className="text-sm text-slate-500">No attendees yet.</div>
          )}

          {attendees.length > 0 && (
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
              {attendees.map((attendee) => (
                <li key={attendee.id} className="flex items-center justify-between p-3">
                  <div>
                    <div className="font-medium text-slate-900">
                      {attendee.userName || attendee.userId}
                    </div>
                    <div className="text-xs text-slate-500">
                      Added {new Date(attendee.addedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveAttendee(attendee.userId)}
                    isLoading={removeAttendee.isPending}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
