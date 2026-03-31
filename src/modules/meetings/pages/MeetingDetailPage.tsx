import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { AgendaList } from '../components/AgendaList';
import { MinutesEditor } from '../components/MinutesEditor';
import { ActionItemsList } from '../components/ActionItemsList';
import { AddAgendaItemForm } from '../components/AddAgendaItemForm';
import { useMeeting } from '../hooks/useMeeting';
import { useMeetingMutations } from '../hooks/useMeetingMutations';
import {
  MeetingStatus,
  AttendeeResponseStatus,
  type MeetingAttendee,
  type AddAgendaItemRequest
} from '../types/meeting.types';
import { useAuth } from '@/core/hooks/useAuth';
import { useUsers } from '../../users/hooks';
import React from 'react';

export const MeetingDetailPage = () => {
  const { t } = useTranslation('meetings');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, error } = useMeeting(id!);
  const { data: usersData } = useUsers({ pageSize: 50 });
  const {
    startMeeting,
    endMeeting,
    addMinutes,
    respondToMeeting,
    cancelMeeting,
    addAgendaItem,
    rescheduleMeeting,
    addAttendee,
    removeAttendee,
  } = useMeetingMutations();

  const [showRescheduleModal, setShowRescheduleModal] = React.useState(false);
  const [rescheduleStart, setRescheduleStart] = React.useState('');
  const [rescheduleEnd, setRescheduleEnd] = React.useState('');
  const [selectedUserId, setSelectedUserId] = React.useState('');
  const [isRequired, setIsRequired] = React.useState(false);

  const handleStartMeeting = async () => {
    try {
      await startMeeting.mutateAsync(id!);
    } catch (err) {
      console.error('Failed to start meeting:', err);
    }
  };

  const handleEndMeeting = async () => {
    if (!confirm(t('detail.confirmEnd'))) return;
    try {
      await endMeeting.mutateAsync(id!);
    } catch (err) {
      console.error('Failed to end meeting:', err);
    }
  };

  const handleCancelMeeting = async () => {
    if (!confirm(t('detail.confirmCancel'))) return;
    try {
      await cancelMeeting.mutateAsync(id!);
    } catch (err) {
      console.error('Failed to cancel meeting:', err);
    }
  };

  const handleRespond = async (status: AttendeeResponseStatus) => {
    try {
      await respondToMeeting.mutateAsync({ meetingId: id!, data: { status } });
    } catch (err) {
      console.error('Failed to respond to meeting:', err);
    }
  };

  const handleAddAgendaItem = async (data: AddAgendaItemRequest) => {
    try {
      await addAgendaItem.mutateAsync({ meetingId: id!, data });
    } catch (err) {
      console.error('Failed to add agenda item:', err);
      throw err; // Re-throw to let form handle error state if needed
    }
  };

  const handleSaveMinutes = async (minutes: string) => {
    try {
      await addMinutes.mutateAsync({ meetingId: id!, data: { minutes } });
    } catch (err) {
      console.error('Failed to save minutes:', err);
    }
  };

  const handleReschedule = async () => {
    if (!id || !rescheduleStart || !rescheduleEnd) return;
    try {
      await rescheduleMeeting.mutateAsync({
        id,
        data: {
          startTime: new Date(rescheduleStart).toISOString(),
          endTime: new Date(rescheduleEnd).toISOString(),
        },
      });
      setShowRescheduleModal(false);
      setRescheduleStart('');
      setRescheduleEnd('');
    } catch (err) {
      console.error('Failed to reschedule meeting:', err);
    }
  };

  const handleAddAttendee = async () => {
    if (!id || !selectedUserId) return;
    try {
      await addAttendee.mutateAsync({
        meetingId: id,
        data: { userId: selectedUserId, isRequired },
      });
      setSelectedUserId('');
      setIsRequired(false);
    } catch (err) {
      console.error('Failed to add attendee:', err);
    }
  };

  const handleRemoveAttendee = async (userId: string) => {
    if (!id) return;
    try {
      await removeAttendee.mutateAsync({ meetingId: id, userId });
    } catch (err) {
      console.error('Failed to remove attendee:', err);
    }
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message={t('detail.failedToLoad')} />;
  if (!data?.value) return <ErrorMessage message={t('detail.notFound')} />;

  const meeting = data.value;
  const isOrganizer = user?.id === meeting.organizerId;
  const attendeeRecord = meeting.attendees.find(a => a.userId === user?.id);
  const attendeeUserIds = new Set(meeting.attendees.map((a) => a.userId));

  const statusColors: Record<MeetingStatus, BadgeColor> = {
    [MeetingStatus.Scheduled]: 'blue',
    [MeetingStatus.InProgress]: 'green',
    [MeetingStatus.Completed]: 'gray',
    [MeetingStatus.Cancelled]: 'red',
  };

  const statusLabels: Record<MeetingStatus, string> = {
    [MeetingStatus.Scheduled]: t('status.scheduled'),
    [MeetingStatus.InProgress]: t('status.inProgress'),
    [MeetingStatus.Completed]: t('status.completed'),
    [MeetingStatus.Cancelled]: t('status.cancelled'),
  };

  const responseStatusColors: Record<AttendeeResponseStatus, BadgeColor> = {
    [AttendeeResponseStatus.Pending]: 'gray',
    [AttendeeResponseStatus.Accepted]: 'green',
    [AttendeeResponseStatus.Declined]: 'red',
    [AttendeeResponseStatus.Tentative]: 'yellow',
  };

  const responseStatusLabels: Record<AttendeeResponseStatus, string> = {
    [AttendeeResponseStatus.Pending]: t('detail.response.pending'),
    [AttendeeResponseStatus.Accepted]: t('detail.response.accepted'),
    [AttendeeResponseStatus.Declined]: t('detail.response.declined'),
    [AttendeeResponseStatus.Tentative]: t('detail.response.tentative'),
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/meetings')}>
          ← {t('detail.backToMeetings')}
        </Button>
        <div className="flex gap-2">
          {/* Organizer Controls */}
          {isOrganizer && meeting.status === MeetingStatus.Scheduled && (
            <>
              <Button onClick={handleStartMeeting} isLoading={startMeeting.isPending}>
                {t('detail.startMeeting')}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowRescheduleModal(true)}
                isLoading={rescheduleMeeting.isPending}
              >
                {t('detail.reschedule')}
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelMeeting}
                isLoading={cancelMeeting.isPending}
              >
                {t('detail.cancelMeeting')}
              </Button>
            </>
          )}
          {isOrganizer && meeting.status === MeetingStatus.InProgress && (
            <Button onClick={handleEndMeeting} isLoading={endMeeting.isPending}>
              {t('detail.endMeeting')}
            </Button>
          )}

          {/* Attendee Response Controls */}
          {attendeeRecord && meeting.status === MeetingStatus.Scheduled && !isOrganizer && (
            <div className="flex gap-2">
              {attendeeRecord.responseStatus !== AttendeeResponseStatus.Accepted && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleRespond(AttendeeResponseStatus.Accepted)}
                  isLoading={respondToMeeting.isPending}
                >
                  {t('detail.accept')}
                </Button>
              )}
              {attendeeRecord.responseStatus !== AttendeeResponseStatus.Declined && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRespond(AttendeeResponseStatus.Declined)}
                  isLoading={respondToMeeting.isPending}
                >
                  {t('detail.decline')}
                </Button>
              )}
              {attendeeRecord.responseStatus !== AttendeeResponseStatus.Tentative && (
                <Button
                  variant="secondary" // or outline/ghost
                  size="sm"
                  onClick={() => handleRespond(AttendeeResponseStatus.Tentative)}
                  isLoading={respondToMeeting.isPending}
                >
                  {t('detail.tentative')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-card p-6 rounded-lg shadow space-y-4">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl font-bold">{meeting.title}</h1>
          <Badge color={statusColors[meeting.status as MeetingStatus]}>
            {statusLabels[meeting.status as MeetingStatus]}
          </Badge>
        </div>

        {meeting.description && (
          <p className="text-muted-foreground">{meeting.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold">{t('detail.start')}:</span> {formatDateTime(meeting.startTime)}
          </div>
          <div>
            <span className="font-semibold">{t('detail.end')}:</span> {formatDateTime(meeting.endTime)}
          </div>
          {meeting.location && (
            <div>
              <span className="font-semibold">{t('detail.location')}:</span> {meeting.location}
            </div>
          )}
          {meeting.meetingUrl && (
            <div>
              <span className="font-semibold">{t('detail.meetingUrl')}:</span>{' '}
              <a
                href={meeting.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {t('detail.joinOnline')}
              </a>
            </div>
          )}
          {meeting.organizerName && (
            <div>
              <span className="font-semibold">{t('detail.organizer')}:</span> {meeting.organizerName}
            </div>
          )}
        </div>
      </div>

      {meeting.attendees && meeting.attendees.length > 0 && (
        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">{t('detail.attendeesCount', { count: meeting.attendees.length })}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {meeting.attendees.map((attendee: MeetingAttendee) => (
              <div
                key={attendee.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div>
                  <div className="font-medium">
                    {attendee.userName || attendee.userId}
                    {attendee.isRequired && (
                      <span className="ml-2 text-xs text-red-600">{t('detail.required')}</span>
                    )}
                  </div>
                </div>
                <Badge color={responseStatusColors[attendee.responseStatus as AttendeeResponseStatus]}>
                  {responseStatusLabels[attendee.responseStatus as AttendeeResponseStatus]}
                </Badge>
                {isOrganizer && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveAttendee(attendee.userId)}
                    isLoading={removeAttendee.isPending}
                  >
                    {t('detail.remove')}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {isOrganizer && meeting.status === MeetingStatus.Scheduled && (
        <div className="bg-card p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold">{t('detail.manageAttendees')}</h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
              <option value="">{t('detail.selectUser')}</option>
              {usersData?.items
                .filter((userItem) => !attendeeUserIds.has(userItem.id))
                .map((userItem) => (
                  <option key={userItem.id} value={userItem.id}>
                    {userItem.firstName} {userItem.lastName} ({userItem.email})
                  </option>
                ))}
            </Select>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
              />
              {t('detail.requiredLabel')}
            </label>
            <Button
              onClick={handleAddAttendee}
              disabled={!selectedUserId}
              isLoading={addAttendee.isPending}
            >
              {t('detail.addAttendee')}
            </Button>
          </div>
        </div>
      )}

      {(meeting.agendaItems?.length > 0 || (isOrganizer && meeting.status === MeetingStatus.Scheduled)) && (
        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">{t('agenda.title')}</h2>
          {meeting.agendaItems && meeting.agendaItems.length > 0 ? (
            <AgendaList items={meeting.agendaItems} />
          ) : (
            <p className="text-muted-foreground mb-4">{t('detail.noAgendaItems')}</p>
          )}

          {isOrganizer && meeting.status === MeetingStatus.Scheduled && (
            <AddAgendaItemForm
              onAdd={handleAddAgendaItem}
              isLoading={addAgendaItem.isPending}
              nextOrder={(meeting.agendaItems?.length || 0) + 1}
            />
          )}
        </div>
      )}

      {(meeting.status === MeetingStatus.InProgress || meeting.status === MeetingStatus.Completed) && (
        <div className="bg-card p-6 rounded-lg shadow">
          <MinutesEditor
            initialMinutes={meeting.minutes}
            onSave={handleSaveMinutes}
            isLoading={addMinutes.isPending}
          />
        </div>
      )}

      {meeting.actionItems && meeting.actionItems.length > 0 && (
        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">{t('detail.actionItems')}</h2>
          <ActionItemsList items={meeting.actionItems} />
        </div>
      )}

      <Modal
        open={showRescheduleModal}
        onClose={() => setShowRescheduleModal(false)}
        title={t('detail.rescheduleTitle')}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowRescheduleModal(false)}>
              {t('actions.cancel')}
            </Button>
            <Button onClick={handleReschedule} isLoading={rescheduleMeeting.isPending}>
              {t('detail.save')}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('detail.startTime')}</label>
            <Input
              type="datetime-local"
              value={rescheduleStart}
              onChange={(e) => setRescheduleStart(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('detail.endTime')}</label>
            <Input
              type="datetime-local"
              value={rescheduleEnd}
              onChange={(e) => setRescheduleEnd(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};


