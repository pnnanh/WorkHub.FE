import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
import { formatLocaleDate } from '@/core/utils/date.utils';
import { useDialog } from '@/shared/components/ui';

export const EventDetailPage = () => {
  const { t } = useTranslation('calendar');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { confirm } = useDialog();
  const { data, isLoading, error, refetch } = useCalendarEvent(id!);
  const { deleteEvent, respondToEvent, addAttendee, removeAttendee } = useCalendarMutations();
  const { data: usersData } = useUsers({ pageSize: 50 });
  const [selectedUserId, setSelectedUserId] = React.useState('');

  const handleDelete = async () => {
    const isConfirmed = await confirm({
      description: t('confirmations.deleteEvent'),
      confirmLabel: t('deleteEvent'),
      variant: 'destructive',
    });

    if (!isConfirmed) return;

    try {
      await deleteEvent.mutateAsync(id!);
      navigate('/calendar');
    } catch {
      // Error handled by mutation
    }
  };

  const handleRespond = async (status: AttendeeResponseStatus) => {
    if (!id) return;
    try {
      await respondToEvent.mutateAsync({ eventId: id, status });
      refetch();
    } catch {
      // Error handled by mutation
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
  if (error) return <ErrorMessage error={error} message={t('errors.loadDetails')} />;
  if (!data?.value) return <ErrorMessage message={t('errors.eventNotFound')} />;

  const attendees = data.value.attendees || [];
  const attendeeUserIds = new Set(attendees.map((attendee) => attendee.userId));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/calendar')}>
          ← {t('backToCalendar')}
        </Button>
        <Button variant="destructive" onClick={handleDelete} isLoading={deleteEvent.isPending}>
          {t('deleteEvent')}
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
          <CardTitle>{t('attendees.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="md:flex-1"
            >
              <option value="">{t('attendees.selectUser')}</option>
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
              {t('actions.addAttendee')}
            </Button>
          </div>

          {attendees.length === 0 && (
            <div className="text-sm text-muted-foreground">{t('attendees.noAttendees')}</div>
          )}

          {attendees.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {attendees.map((attendee) => (
                <li key={attendee.id} className="flex items-center justify-between p-3">
                  <div>
                    <div className="font-medium text-foreground">
                      {attendee.userName || attendee.userId}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t('added')} {formatLocaleDate(attendee.addedAt)}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveAttendee(attendee.userId)}
                    isLoading={removeAttendee.isPending}
                  >
                    {t('actions.remove')}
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


