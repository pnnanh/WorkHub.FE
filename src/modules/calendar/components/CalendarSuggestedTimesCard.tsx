import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import type React from 'react';
import type { TimeSlot } from '../types/calendar.types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

interface CalendarSuggestedTimesQueryState {
  isLoading: boolean;
  error: { message: string } | null;
  data: TimeSlot[] | undefined;
}

interface CalendarSuggestedTimesCardProps {
  suggestedAttendees: string[];
  suggestedStartDate: string;
  suggestedEndDate: string;
  suggestedDuration: number;
  onSuggestedAttendeesChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onSuggestedStartDateChange: (value: string) => void;
  onSuggestedEndDateChange: (value: string) => void;
  onSuggestedDurationChange: (value: number) => void;
  users: Array<{ id: string; firstName: string; lastName: string }>;
  suggestedQuery: CalendarSuggestedTimesQueryState;
}

export const CalendarSuggestedTimesCard = ({
  suggestedAttendees,
  suggestedStartDate,
  suggestedEndDate,
  suggestedDuration,
  onSuggestedAttendeesChange,
  onSuggestedStartDateChange,
  onSuggestedEndDateChange,
  onSuggestedDurationChange,
  users,
  suggestedQuery,
}: CalendarSuggestedTimesCardProps) => {
  const { t } = useTranslation('calendar');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('suggested.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <label htmlFor="calendar-suggested-attendees" className="mb-1 block text-sm font-medium text-foreground">
          {t('suggested.attendees')}
        </label>
        <Select
          id="calendar-suggested-attendees"
          aria-label={t('suggested.attendees')}
          multiple
          value={suggestedAttendees}
          onChange={onSuggestedAttendeesChange}
          className="h-32"
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName}
            </option>
          ))}
        </Select>
        <div>
          <label htmlFor="calendar-suggested-start-date" className="mb-1 block text-sm font-medium text-foreground">
            {t('suggested.startDate')}
          </label>
          <Input
            id="calendar-suggested-start-date"
            type="date"
            value={suggestedStartDate}
            onChange={(event) => onSuggestedStartDateChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="calendar-suggested-end-date" className="mb-1 block text-sm font-medium text-foreground">
            {t('suggested.endDate')}
          </label>
          <Input
            id="calendar-suggested-end-date"
            type="date"
            value={suggestedEndDate}
            onChange={(event) => onSuggestedEndDateChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="calendar-suggested-duration" className="mb-1 block text-sm font-medium text-foreground">
            {t('form.duration')}
          </label>
          <Input
            id="calendar-suggested-duration"
            type="number"
            min={15}
            value={suggestedDuration}
            onChange={(event) => onSuggestedDurationChange(Number(event.target.value))}
          />
        </div>
        {suggestedQuery.isLoading && <div className="text-sm text-muted-foreground">{t('loading')}</div>}
        {suggestedQuery.error && <div className="text-sm text-rose-600">{suggestedQuery.error.message}</div>}
        {suggestedQuery.data && suggestedQuery.data.length > 0 && (
          <ul className="space-y-2 text-sm text-foreground">
            {suggestedQuery.data.map((slot) => (
              <li key={`${slot.startTime}-${slot.endTime}`}>
                {formatLocaleDateTime(slot.startTime)} - {formatLocaleDateTime(slot.endTime)}
              </li>
            ))}
          </ul>
        )}
        {suggestedQuery.data && suggestedQuery.data.length === 0 && (
          <div className="text-sm text-muted-foreground">{t('suggested.noSuggestions')}</div>
        )}
      </CardContent>
    </Card>
  );
};

export default CalendarSuggestedTimesCard;