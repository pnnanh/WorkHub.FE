import { useState } from 'react';
import { useUserAvailability } from './useUserAvailability';

export const useCalendarAvailabilityChecker = () => {
  const [availabilityUserId, setAvailabilityUserId] = useState('');
  const [availabilityDate, setAvailabilityDate] = useState('');

  const availabilityQuery = useUserAvailability(
    { userId: availabilityUserId, date: availabilityDate },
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