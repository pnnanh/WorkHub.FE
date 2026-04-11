import { AttendeeResponseStatus, type AddAgendaItemRequest } from '../types/meeting.types';

interface ConfirmOptions {
  description: string;
  confirmLabel: string;
  variant?: 'destructive';
}

interface MeetingActionMutation<TVariables> {
  mutateAsync: (variables: TVariables) => Promise<unknown>;
}

interface UseMeetingDetailActionsParams {
  meetingId?: string;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  startMeeting: MeetingActionMutation<string>;
  endMeeting: MeetingActionMutation<string>;
  cancelMeeting: MeetingActionMutation<string>;
  respondToMeeting: MeetingActionMutation<{ meetingId: string; data: { status: AttendeeResponseStatus } }>;
  addAgendaItem: MeetingActionMutation<{ meetingId: string; data: AddAgendaItemRequest }>;
  addMinutes: MeetingActionMutation<{ meetingId: string; data: { minutes: string } }>;
  copy: {
    confirmEnd: string;
    endMeeting: string;
    confirmCancel: string;
    cancelMeeting: string;
  };
}

export const useMeetingDetailActions = ({
  meetingId,
  confirm,
  startMeeting,
  endMeeting,
  cancelMeeting,
  respondToMeeting,
  addAgendaItem,
  addMinutes,
  copy,
}: UseMeetingDetailActionsParams) => {
  const handleStartMeeting = async () => {
    if (!meetingId) return;

    try {
      await startMeeting.mutateAsync(meetingId);
    } catch (err) {
      console.error('Failed to start meeting:', err);
    }
  };

  const handleEndMeeting = async () => {
    if (!meetingId) return;

    const isConfirmed = await confirm({
      description: copy.confirmEnd,
      confirmLabel: copy.endMeeting,
    });

    if (!isConfirmed) return;

    try {
      await endMeeting.mutateAsync(meetingId);
    } catch (err) {
      console.error('Failed to end meeting:', err);
    }
  };

  const handleCancelMeeting = async () => {
    if (!meetingId) return;

    const isConfirmed = await confirm({
      description: copy.confirmCancel,
      confirmLabel: copy.cancelMeeting,
      variant: 'destructive',
    });

    if (!isConfirmed) return;

    try {
      await cancelMeeting.mutateAsync(meetingId);
    } catch (err) {
      console.error('Failed to cancel meeting:', err);
    }
  };

  const handleRespond = async (status: AttendeeResponseStatus) => {
    if (!meetingId) return;

    try {
      await respondToMeeting.mutateAsync({ meetingId, data: { status } });
    } catch (err) {
      console.error('Failed to respond to meeting:', err);
    }
  };

  const handleAddAgendaItem = async (data: AddAgendaItemRequest) => {
    if (!meetingId) return;

    try {
      await addAgendaItem.mutateAsync({ meetingId, data });
    } catch (err) {
      console.error('Failed to add agenda item:', err);
      throw err;
    }
  };

  const handleSaveMinutes = async (minutes: string) => {
    if (!meetingId) return;

    try {
      await addMinutes.mutateAsync({ meetingId, data: { minutes } });
    } catch (err) {
      console.error('Failed to save minutes:', err);
    }
  };

  return {
    handleStartMeeting,
    handleEndMeeting,
    handleCancelMeeting,
    handleRespond,
    handleAddAgendaItem,
    handleSaveMinutes,
  };
};

export default useMeetingDetailActions;