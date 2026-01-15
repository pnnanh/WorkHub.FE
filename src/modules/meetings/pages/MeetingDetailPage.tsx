import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { AgendaList } from '../components/AgendaList';
import { MinutesEditor } from '../components/MinutesEditor';
import { ActionItemsList } from '../components/ActionItemsList';
import { useMeeting } from '../hooks/useMeeting';
import { useMeetingMutations } from '../hooks/useMeetingMutations';
import { MeetingStatus, AttendeeResponseStatus, type MeetingAttendee } from '../types/meeting.types';

export const MeetingDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useMeeting(id!);
  const { startMeeting, endMeeting, addMinutes } = useMeetingMutations();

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

  const handleSaveMinutes = async (minutes: string) => {
    try {
      await addMinutes.mutateAsync({ meetingId: id!, data: { minutes } });
    } catch (err) {
      console.error('Failed to save minutes:', err);
    }
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message="Failed to load meeting details" />;
  if (!data?.value) return <ErrorMessage message="Meeting not found" />;

  const meeting = data.value;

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
          {meeting.status === MeetingStatus.Scheduled && (
            <Button onClick={handleStartMeeting} isLoading={startMeeting.isPending}>
              Start Meeting
            </Button>
          )}
          {meeting.status === MeetingStatus.InProgress && (
            <Button onClick={handleEndMeeting} isLoading={endMeeting.isPending}>
              End Meeting
            </Button>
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
              </div>
            ))}
          </div>
        </div>
      )}

      {meeting.agendaItems && meeting.agendaItems.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Agenda</h2>
          <AgendaList items={meeting.agendaItems} />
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
    </div>
  );
};
