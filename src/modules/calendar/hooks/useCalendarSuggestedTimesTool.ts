import { useCallback, useState } from 'react';
import type React from 'react';
import { useSuggestedTimes } from './useSuggestedTimes';

export const useCalendarSuggestedTimesTool = () => {
  const [suggestedAttendees, setSuggestedAttendees] = useState<string[]>([]);
  const [suggestedStartDate, setSuggestedStartDate] = useState('');
  const [suggestedEndDate, setSuggestedEndDate] = useState('');
  const [suggestedDuration, setSuggestedDuration] = useState(30);

  const suggestedQuery = useSuggestedTimes(
    {
      attendeeIds: suggestedAttendees,
      durationMinutes: suggestedDuration,
      startDate: suggestedStartDate,
      endDate: suggestedEndDate,
    },
    Boolean(
      suggestedAttendees.length > 0 &&
        suggestedStartDate &&
        suggestedEndDate &&
        suggestedDuration > 0
    )
  );

  const handleSuggestedAttendeesChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      setSuggestedAttendees(Array.from(event.target.selectedOptions).map((option) => option.value));
    },
    []
  );

  return {
    suggestedAttendees,
    handleSuggestedAttendeesChange,
    suggestedStartDate,
    setSuggestedStartDate,
    suggestedEndDate,
    setSuggestedEndDate,
    suggestedDuration,
    setSuggestedDuration,
    suggestedQuery,
  };
};

export default useCalendarSuggestedTimesTool;