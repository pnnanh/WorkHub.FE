import { useState } from 'react';

interface RescheduleMeetingMutation {
  mutateAsync: (variables: { id: string; data: { startTime: string; endTime: string } }) => Promise<unknown>;
  isPending: boolean;
}

interface UseMeetingRescheduleFormParams {
  meetingId?: string;
  rescheduleMeeting: RescheduleMeetingMutation;
}

export const useMeetingRescheduleForm = ({
  meetingId,
  rescheduleMeeting,
}: UseMeetingRescheduleFormParams) => {
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleStart, setRescheduleStart] = useState('');
  const [rescheduleEnd, setRescheduleEnd] = useState('');

  const resetRescheduleForm = () => {
    setRescheduleStart('');
    setRescheduleEnd('');
  };

  const closeRescheduleModal = () => {
    setShowRescheduleModal(false);
    resetRescheduleForm();
  };

  const handleReschedule = async () => {
    if (!meetingId || !rescheduleStart || !rescheduleEnd) return;

    try {
      await rescheduleMeeting.mutateAsync({
        id: meetingId,
        data: {
          startTime: new Date(rescheduleStart).toISOString(),
          endTime: new Date(rescheduleEnd).toISOString(),
        },
      });

      closeRescheduleModal();
    } catch (err) {
      console.error('Failed to reschedule meeting:', err);
    }
  };

  return {
    showRescheduleModal,
    setShowRescheduleModal,
    closeRescheduleModal,
    rescheduleStart,
    setRescheduleStart,
    rescheduleEnd,
    setRescheduleEnd,
    handleReschedule,
    isRescheduling: rescheduleMeeting.isPending,
  };
};

export default useMeetingRescheduleForm;