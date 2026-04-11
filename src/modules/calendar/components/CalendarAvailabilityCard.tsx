import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import type { TimeSlot } from '../types/calendar.types';
import { formatLocaleTime } from '@/core/utils/date.utils';

interface CalendarAvailabilityQueryState {
  isLoading: boolean;
  error: { message: string } | null;
  data: TimeSlot[] | undefined;
}

interface CalendarAvailabilityCardProps {
  availabilityUserId: string;
  availabilityDate: string;
  onAvailabilityUserChange: (value: string) => void;
  onAvailabilityDateChange: (value: string) => void;
  users: Array<{ id: string; firstName: string; lastName: string }>;
  availabilityQuery: CalendarAvailabilityQueryState;
}

export const CalendarAvailabilityCard = ({
  availabilityUserId,
  availabilityDate,
  onAvailabilityUserChange,
  onAvailabilityDateChange,
  users,
  availabilityQuery,
}: CalendarAvailabilityCardProps) => {
  const { t } = useTranslation('calendar');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('availability.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Select
          id="calendar-availability-user"
          aria-label={t('availability.selectUser')}
          value={availabilityUserId}
          onChange={(event) => onAvailabilityUserChange(event.target.value)}
        >
          <option value="">{t('availability.selectUser')}</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName}
            </option>
          ))}
        </Select>
        <div>
          <label htmlFor="calendar-availability-date" className="mb-1 block text-sm font-medium text-foreground">
            {t('availability.date')}
          </label>
          <Input
            id="calendar-availability-date"
            type="date"
            value={availabilityDate}
            onChange={(event) => onAvailabilityDateChange(event.target.value)}
          />
        </div>
        {availabilityQuery.isLoading && <div className="text-sm text-muted-foreground">{t('loading')}</div>}
        {availabilityQuery.error && <div className="text-sm text-rose-600">{availabilityQuery.error.message}</div>}
        {availabilityQuery.data && availabilityQuery.data.length > 0 && (
          <ul className="space-y-2 text-sm text-foreground">
            {availabilityQuery.data.map((slot) => (
              <li key={`${slot.startTime}-${slot.endTime}`}>
                {formatLocaleTime(slot.startTime)} - {formatLocaleTime(slot.endTime)}
              </li>
            ))}
          </ul>
        )}
        {availabilityQuery.data && availabilityQuery.data.length === 0 && (
          <div className="text-sm text-muted-foreground">{t('availability.noAvailability')}</div>
        )}
      </CardContent>
    </Card>
  );
};

export default CalendarAvailabilityCard;