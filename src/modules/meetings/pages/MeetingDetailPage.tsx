import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { type BadgeColor } from '@/shared/components/ui/Badge';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import {
  ActionItemsList,
  AddAgendaItemForm,
  AgendaList,
  MeetingDetailHeaderActions,
  MeetingAttendeesSection,
  MeetingRescheduleModal,
  MeetingSummarySection,
  MinutesEditor,
} from '../components';
import { useMeeting } from '../hooks/useMeeting';
import {
  useMeetingAttendeeManager,
  useMeetingDetailActions,
  useMeetingMutations,
  useMeetingRescheduleForm,
} from '../hooks';
import {
  MeetingStatus,
  AttendeeResponseStatus,
} from '../types/meeting.types';
import { useAuth } from '@/core/hooks/useAuth';
import { useUsers } from '../../users/hooks';
import { useDialog } from '@/shared/components/ui';

export const MeetingDetailPage = () => {
  const { t } = useTranslation('meetings');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { confirm } = useDialog();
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
  const rescheduleForm = useMeetingRescheduleForm({ meetingId: id, rescheduleMeeting });
  const attendeeManager = useMeetingAttendeeManager({
    meetingId: id,
    attendees: data?.value?.attendees ?? [],
    addAttendee,
    removeAttendee,
  });
  const meetingActions = useMeetingDetailActions({
    meetingId: id,
    confirm,
    startMeeting,
    endMeeting,
    cancelMeeting,
    respondToMeeting,
    addAgendaItem,
    addMinutes,
    copy: {
      confirmEnd: t('detail.confirmEnd'),
      endMeeting: t('detail.endMeeting'),
      confirmCancel: t('detail.confirmCancel'),
      cancelMeeting: t('detail.cancelMeeting'),
    },
  });

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage error={error} message={t('detail.failedToLoad')} />;
  if (!data?.value) return <ErrorMessage message={t('detail.notFound')} />;

  const meeting = data.value;
  const isOrganizer = user?.id === meeting.organizerId;
  const attendeeRecord = meeting.attendees.find(a => a.userId === user?.id);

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

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <MeetingDetailHeaderActions
        isOrganizer={isOrganizer}
        meetingStatus={meeting.status}
        attendeeRecord={attendeeRecord}
        onBack={() => navigate('/meetings')}
        onStartMeeting={meetingActions.handleStartMeeting}
        onOpenReschedule={() => rescheduleForm.setShowRescheduleModal(true)}
        onCancelMeeting={meetingActions.handleCancelMeeting}
        onEndMeeting={meetingActions.handleEndMeeting}
        onRespond={meetingActions.handleRespond}
        isStartingMeeting={startMeeting.isPending}
        isRescheduling={rescheduleForm.isRescheduling}
        isCancellingMeeting={cancelMeeting.isPending}
        isEndingMeeting={endMeeting.isPending}
        isResponding={respondToMeeting.isPending}
      />

      <MeetingSummarySection
        meeting={meeting}
        statusColors={statusColors}
        statusLabels={statusLabels}
      />

      <MeetingAttendeesSection
        attendees={meeting.attendees}
        isOrganizer={isOrganizer}
        meetingStatus={meeting.status}
        selectedUserId={attendeeManager.selectedUserId}
        onSelectedUserChange={attendeeManager.setSelectedUserId}
        isRequired={attendeeManager.isRequired}
        onRequiredChange={attendeeManager.setIsRequired}
        onAddAttendee={attendeeManager.handleAddAttendee}
        onRemoveAttendee={attendeeManager.handleRemoveAttendee}
        isAddingAttendee={attendeeManager.isAddingAttendee}
        isRemovingAttendee={attendeeManager.isRemovingAttendee}
        availableUsers={(usersData?.items ?? []).filter((userItem) => !attendeeManager.attendeeUserIds.has(userItem.id))}
        responseStatusColors={responseStatusColors}
        responseStatusLabels={responseStatusLabels}
      />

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
              onAdd={meetingActions.handleAddAgendaItem}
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
            onSave={meetingActions.handleSaveMinutes}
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

      <MeetingRescheduleModal
        open={rescheduleForm.showRescheduleModal}
        onClose={rescheduleForm.closeRescheduleModal}
        rescheduleStart={rescheduleForm.rescheduleStart}
        onRescheduleStartChange={rescheduleForm.setRescheduleStart}
        rescheduleEnd={rescheduleForm.rescheduleEnd}
        onRescheduleEndChange={rescheduleForm.setRescheduleEnd}
        onSave={rescheduleForm.handleReschedule}
        isSaving={rescheduleForm.isRescheduling}
      />
    </div>
  );
};


