import { useState } from 'react';
import { formatLocaleDate } from '@/core/utils/date.utils';

const getMonthRange = (date: Date) => {
  const startDate = new Date(date.getFullYear(), date.getMonth(), 1);
  const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
};

export const useCalendarDateRange = () => {
  const [dateRange, setDateRange] = useState(() => {
    return getMonthRange(new Date());
  });

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const currentStart = new Date(dateRange.startDate);
    const newDate = new Date(currentStart);

    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }

    setDateRange(getMonthRange(newDate));
  };

  const getCurrentMonthYear = () => {
    const date = new Date(dateRange.startDate);
    return formatLocaleDate(date, { month: 'long', year: 'numeric' });
  };

  return {
    dateRange,
    handleMonthChange,
    getCurrentMonthYear,
  };
};
