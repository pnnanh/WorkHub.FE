import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';

interface CalendarPageHeaderProps {
  currentMonthYear: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onOpenLeaveModal: () => void;
  onOpenCreateModal: () => void;
}

export const CalendarPageHeader = ({
  currentMonthYear,
  onPreviousMonth,
  onNextMonth,
  onOpenLeaveModal,
  onOpenCreateModal,
}: CalendarPageHeaderProps) => {
  const { t } = useTranslation('calendar');

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onPreviousMonth}>
            ←
          </Button>
          <span className="text-lg font-semibold min-w-50 text-center">{currentMonthYear}</span>
          <Button variant="secondary" onClick={onNextMonth}>
            →
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={onOpenLeaveModal}>
          {t('markLeave')}
        </Button>
        <Button onClick={onOpenCreateModal}>{t('createEvent')}</Button>
      </div>
    </div>
  );
};

export default CalendarPageHeader;