import { useState } from 'react';
import { useCalendarConflicts } from './useCalendarConflicts';
import { useUserStore } from '@/store/userStore';

export const useCalendarConflictChecker = () => {
  const [conflictStart, setConflictStart] = useState('');
  const [conflictEnd, setConflictEnd] = useState('');
  const userId = useUserStore((state) => state.profile?.id ?? '');

  const conflictsQuery = useCalendarConflicts(
    { userId, startTime: conflictStart, endTime: conflictEnd },
    Boolean(userId && conflictStart && conflictEnd)
  );

  return {
    conflictStart,
    setConflictStart,
    conflictEnd,
    setConflictEnd,
    conflictsQuery,
  };
};

export default useCalendarConflictChecker;