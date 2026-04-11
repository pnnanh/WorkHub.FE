import { useState } from 'react';
import { LeaveType } from '../types/calendar.types';
import { useCalendarMutations } from './useCalendarMutations';

export const useCalendarLeaveForm = () => {
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveStartDate, setLeaveStartDate] = useState('');
  const [leaveEndDate, setLeaveEndDate] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.Annual);
  const [leaveDescription, setLeaveDescription] = useState('');

  const { markLeave } = useCalendarMutations();

  const resetForm = () => {
    setLeaveStartDate('');
    setLeaveEndDate('');
    setLeaveDescription('');
    setLeaveType(LeaveType.Annual);
  };

  const handleMarkLeave = async () => {
    if (!leaveStartDate || !leaveEndDate) return;
    try {
      await markLeave.mutateAsync({
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        leaveType,
        description: leaveDescription || undefined,
      });
      setShowLeaveModal(false);
      resetForm();
    } catch (err) {
      console.error('Failed to mark leave:', err);
    }
  };

  return {
    showLeaveModal,
    setShowLeaveModal,
    leaveStartDate,
    setLeaveStartDate,
    leaveEndDate,
    setLeaveEndDate,
    leaveType,
    setLeaveType,
    leaveDescription,
    setLeaveDescription,
    handleMarkLeave,
    isPending: markLeave.isPending,
  };
};
