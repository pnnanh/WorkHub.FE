import { useState } from 'react';
import { useCalendarConflicts } from './useCalendarConflicts';

export const useCalendarConflictChecker = () => {
  const [conflictStart, setConflictStart] = useState('');
  const [conflictEnd, setConflictEnd] = useState('');

  const conflictsQuery = useCalendarConflicts(
    { startTime: conflictStart, endTime: conflictEnd },
    Boolean(conflictStart && conflictEnd)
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