import { useState } from 'react';
import { useUserAvailability } from './useUserAvailability';

export const useCalendarAvailabilityChecker = () => {
  const [availabilityUserId, setAvailabilityUserId] = useState('');
  const [availabilityDate, setAvailabilityDate] = useState('');

  // The BE endpoint requires a date range; derive start/end from the selected date.
  const startDate = availabilityDate ? `${availabilityDate}T00:00:00.000Z` : '';
  const endDate = availabilityDate ? `${availabilityDate}T23:59:59.999Z` : '';

  const availabilityQuery = useUserAvailability(
    { userId: availabilityUserId, startDate, endDate },
    Boolean(availabilityUserId && availabilityDate)
  );

  return {
    availabilityUserId,
    setAvailabilityUserId,
    availabilityDate,
    setAvailabilityDate,
    availabilityQuery,
  };
};

export default useCalendarAvailabilityChecker;