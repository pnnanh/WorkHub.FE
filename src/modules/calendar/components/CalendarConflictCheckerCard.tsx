import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';

interface CalendarConflictCheckerQueryState {
  isLoading: boolean;
  error: { message: string } | null;
  data: boolean | undefined;
}

interface CalendarConflictCheckerCardProps {
  conflictStart: string;
  conflictEnd: string;
  onConflictStartChange: (value: string) => void;
  onConflictEndChange: (value: string) => void;
  conflictsQuery: CalendarConflictCheckerQueryState;
}

export const CalendarConflictCheckerCard = ({
  conflictStart,
  conflictEnd,
  onConflictStartChange,
  onConflictEndChange,
  conflictsQuery,
}: CalendarConflictCheckerCardProps) => {
  const { t } = useTranslation('calendar');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('conflict.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <label htmlFor="calendar-conflict-start" className="mb-1 block text-sm font-medium text-foreground">
            {t('conflict.start')}
          </label>
          <Input
            id="calendar-conflict-start"
            type="datetime-local"
            value={conflictStart}
            onChange={(event) => onConflictStartChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="calendar-conflict-end" className="mb-1 block text-sm font-medium text-foreground">
            {t('conflict.end')}
          </label>
          <Input
            id="calendar-conflict-end"
            type="datetime-local"
            value={conflictEnd}
            onChange={(event) => onConflictEndChange(event.target.value)}
          />
        </div>
        {conflictsQuery.isLoading && <div className="text-sm text-muted-foreground">{t('checking')}</div>}
        {conflictsQuery.error && <div className="text-sm text-rose-600">{conflictsQuery.error.message}</div>}
        {conflictsQuery.data !== undefined && !conflictsQuery.isLoading && (
          <div className={`text-sm font-semibold ${conflictsQuery.data ? 'text-rose-600' : 'text-emerald-600'}`}>
            {conflictsQuery.data ? t('conflict.detected') : t('conflict.noConflicts')}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CalendarConflictCheckerCard;