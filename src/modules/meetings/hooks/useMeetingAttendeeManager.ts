import { useMemo, useState } from 'react';
import type { MeetingAttendee } from '../types/meeting.types';

interface AddAttendeeMutation {
  mutateAsync: (variables: { meetingId: string; data: { userId: string; isRequired: boolean } }) => Promise<unknown>;
  isPending: boolean;
}

interface RemoveAttendeeMutation {
  mutateAsync: (variables: { meetingId: string; userId: string }) => Promise<unknown>;
  isPending: boolean;
}

interface UseMeetingAttendeeManagerParams {
  meetingId?: string;
  attendees: MeetingAttendee[];
  addAttendee: AddAttendeeMutation;
  removeAttendee: RemoveAttendeeMutation;
}

export const useMeetingAttendeeManager = ({
  meetingId,
  attendees,
  addAttendee,
  removeAttendee,
}: UseMeetingAttendeeManagerParams) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [isRequired, setIsRequired] = useState(false);

  const attendeeUserIds = useMemo(() => new Set(attendees.map((attendee) => attendee.userId)), [attendees]);

  const handleAddAttendee = async () => {
    if (!meetingId || !selectedUserId) return;

    try {
      await addAttendee.mutateAsync({
        meetingId,
        data: { userId: selectedUserId, isRequired },
      });
      setSelectedUserId('');
      setIsRequired(false);
    } catch (err) {
      console.error('Failed to add attendee:', err);
    }
  };

  const handleRemoveAttendee = async (userId: string) => {
    if (!meetingId) return;

    try {
      await removeAttendee.mutateAsync({ meetingId, userId });
    } catch (err) {
      console.error('Failed to remove attendee:', err);
    }
  };

  return {
    selectedUserId,
    setSelectedUserId,
    isRequired,
    setIsRequired,
    attendeeUserIds,
    handleAddAttendee,
    handleRemoveAttendee,
    isAddingAttendee: addAttendee.isPending,
    isRemovingAttendee: removeAttendee.isPending,
  };
};

export default useMeetingAttendeeManager;