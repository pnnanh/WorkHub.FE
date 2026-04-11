import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import { LeaveType } from '../types/calendar.types';

interface CalendarLeaveModalProps {
  open: boolean;
  onClose: () => void;
  leaveStartDate: string;
  onLeaveStartDateChange: (value: string) => void;
  leaveEndDate: string;
  onLeaveEndDateChange: (value: string) => void;
  leaveType: LeaveType;
  onLeaveTypeChange: (value: LeaveType) => void;
  leaveDescription: string;
  onLeaveDescriptionChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export const CalendarLeaveModal = ({
  open,
  onClose,
  leaveStartDate,
  onLeaveStartDateChange,
  leaveEndDate,
  onLeaveEndDateChange,
  leaveType,
  onLeaveTypeChange,
  leaveDescription,
  onLeaveDescriptionChange,
  onSubmit,
  isSubmitting,
}: CalendarLeaveModalProps) => {
  const { t } = useTranslation('calendar');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('markLeave')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('form.cancel')}
          </Button>
          <Button onClick={onSubmit} isLoading={isSubmitting}>
            {t('form.submit')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="calendar-leave-start-date" className="mb-1 block text-sm font-medium text-foreground">
            {t('form.startDate')}
          </label>
          <Input
            id="calendar-leave-start-date"
            type="date"
            value={leaveStartDate}
            onChange={(event) => onLeaveStartDateChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="calendar-leave-end-date" className="mb-1 block text-sm font-medium text-foreground">
            {t('form.endDate')}
          </label>
          <Input
            id="calendar-leave-end-date"
            type="date"
            value={leaveEndDate}
            onChange={(event) => onLeaveEndDateChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="calendar-leave-type" className="mb-1 block text-sm font-medium text-foreground">
            {t('form.leaveType')}
          </label>
          <Select
            id="calendar-leave-type"
            aria-label={t('form.leaveType')}
            value={leaveType}
            onChange={(event) => onLeaveTypeChange(Number(event.target.value) as LeaveType)}
          >
            <option value={LeaveType.Annual}>{t('leaveTypes.annual')}</option>
            <option value={LeaveType.Sick}>{t('leaveTypes.sick')}</option>
            <option value={LeaveType.Unpaid}>{t('leaveTypes.unpaid')}</option>
          </Select>
        </div>
        <div>
          <label htmlFor="calendar-leave-description" className="mb-1 block text-sm font-medium text-foreground">
            {t('form.description')}
          </label>
          <Input
            id="calendar-leave-description"
            value={leaveDescription}
            onChange={(event) => onLeaveDescriptionChange(event.target.value)}
            placeholder={t('form.optionalNotes')}
          />
        </div>
      </div>
    </Modal>
  );
};

export default CalendarLeaveModal;