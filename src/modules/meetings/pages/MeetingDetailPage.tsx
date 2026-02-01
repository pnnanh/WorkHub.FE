import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '@/shared/components/ui/Badge';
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
    if (!confirm('Are you sure you want to end this meeting?')) return;
    try {
      await endMeeting.mutateAsync(id!);
    } catch (err) {
      console.error('Failed to end meeting:', err);
    }
  };

  const handleCancelMeeting = async () => {
    if (!confirm('Are you sure you want to cancel this meeting?')) return;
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
  if (error) return <ErrorMessage message="Failed to load meeting details" />;
  if (!data?.value) return <ErrorMessage message="Meeting not found" />;

  const meeting = data.value;
  const isOrganizer = user?.id === meeting.organizerId;
  const attendeeRecord = meeting.attendees.find(a => a.userId === user?.id);
  const attendeeUserIds = new Set(meeting.attendees.map((a) => a.userId));

  const statusColors: Record<MeetingStatus, string> = {
    [MeetingStatus.Scheduled]: 'blue',
    [MeetingStatus.InProgress]: 'green',
    [MeetingStatus.Completed]: 'gray',
    [MeetingStatus.Cancelled]: 'red',
  };

  const statusLabels: Record<MeetingStatus, string> = {
    [MeetingStatus.Scheduled]: 'Scheduled',
    [MeetingStatus.InProgress]: 'In Progress',
    [MeetingStatus.Completed]: 'Completed',
    [MeetingStatus.Cancelled]: 'Cancelled',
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
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/meetings')}>
          ← Back to Meetings
        </Button>
        <div className="flex gap-2">
          {/* Organizer Controls */}
          {isOrganizer && meeting.status === MeetingStatus.Scheduled && (
            <>
              <Button onClick={handleStartMeeting} isLoading={startMeeting.isPending}>
                Start Meeting
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowRescheduleModal(true)}
                isLoading={rescheduleMeeting.isPending}
              >
                Reschedule
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelMeeting}
                isLoading={cancelMeeting.isPending}
              >
                Cancel Meeting
              </Button>
            </>
          )}
          {isOrganizer && meeting.status === MeetingStatus.InProgress && (
            <Button onClick={handleEndMeeting} isLoading={endMeeting.isPending}>
              End Meeting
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
                  Accept
                </Button>
              )}
              {attendeeRecord.responseStatus !== AttendeeResponseStatus.Declined && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRespond(AttendeeResponseStatus.Declined)}
                  isLoading={respondToMeeting.isPending}
                >
                  Decline
                </Button>
              )}
              {attendeeRecord.responseStatus !== AttendeeResponseStatus.Tentative && (
                <Button
                  variant="secondary" // or outline/ghost
                  size="sm"
                  onClick={() => handleRespond(AttendeeResponseStatus.Tentative)}
                  isLoading={respondToMeeting.isPending}
                >
                  Tentative
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl font-bold">{meeting.title}</h1>
          <Badge color={statusColors[meeting.status as MeetingStatus]}>
            {statusLabels[meeting.status as MeetingStatus]}
          </Badge>
        </div>

        {meeting.description && (
          <p className="text-gray-600">{meeting.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold">Start:</span> {formatDateTime(meeting.startTime)}
          </div>
          <div>
            <span className="font-semibold">End:</span> {formatDateTime(meeting.endTime)}
          </div>
          {meeting.location && (
            <div>
              <span className="font-semibold">Location:</span> {meeting.location}
            </div>
          )}
          {meeting.meetingUrl && (
            <div>
              <span className="font-semibold">Meeting URL:</span>{' '}
              <a
                href={meeting.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Join Online
              </a>
            </div>
          )}
          {meeting.organizerName && (
            <div>
              <span className="font-semibold">Organizer:</span> {meeting.organizerName}
            </div>
          )}
        </div>
      </div>

      {meeting.attendees && meeting.attendees.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Attendees ({meeting.attendees.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {meeting.attendees.map((attendee: MeetingAttendee) => (
              <div
                key={attendee.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium">
                    {attendee.userName || attendee.userId}
                    {attendee.isRequired && (
                      <span className="ml-2 text-xs text-red-600">*Required</span>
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
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {isOrganizer && meeting.status === MeetingStatus.Scheduled && (
        <div className="bg-white p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold">Manage Attendees</h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
              <option value="">Select a user</option>
              {usersData?.items
                .filter((userItem) => !attendeeUserIds.has(userItem.id))
                .map((userItem) => (
                  <option key={userItem.id} value={userItem.id}>
                    {userItem.firstName} {userItem.lastName} ({userItem.email})
                  </option>
                ))}
            </Select>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
              />
              Required
            </label>
            <Button
              onClick={handleAddAttendee}
              disabled={!selectedUserId}
              isLoading={addAttendee.isPending}
            >
              Add Attendee
            </Button>
          </div>
        </div>
      )}

      {(meeting.agendaItems?.length > 0 || (isOrganizer && meeting.status === MeetingStatus.Scheduled)) && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Agenda</h2>
          {meeting.agendaItems && meeting.agendaItems.length > 0 ? (
            <AgendaList items={meeting.agendaItems} />
          ) : (
            <p className="text-gray-500 mb-4">No agenda items yet.</p>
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
        <div className="bg-white p-6 rounded-lg shadow">
          <MinutesEditor
            initialMinutes={meeting.minutes}
            onSave={handleSaveMinutes}
            isLoading={addMinutes.isPending}
          />
        </div>
      )}

      {meeting.actionItems && meeting.actionItems.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Action Items</h2>
          <ActionItemsList items={meeting.actionItems} />
        </div>
      )}

      <Modal
        open={showRescheduleModal}
        onClose={() => setShowRescheduleModal(false)}
        title="Reschedule Meeting"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowRescheduleModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleReschedule} isLoading={rescheduleMeeting.isPending}>
              Save
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Start time</label>
            <Input
              type="datetime-local"
              value={rescheduleStart}
              onChange={(e) => setRescheduleStart(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">End time</label>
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
