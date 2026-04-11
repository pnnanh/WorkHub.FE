import { useTranslation } from 'react-i18next';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';

interface MeetingRescheduleModalProps {
  open: boolean;
  onClose: () => void;
  rescheduleStart: string;
  onRescheduleStartChange: (value: string) => void;
  rescheduleEnd: string;
  onRescheduleEndChange: (value: string) => void;
  onSave: () => void;
  isSaving: boolean;
}

export const MeetingRescheduleModal = ({
  open,
  onClose,
  rescheduleStart,
  onRescheduleStartChange,
  rescheduleEnd,
  onRescheduleEndChange,
  onSave,
  isSaving,
}: MeetingRescheduleModalProps) => {
  const { t } = useTranslation('meetings');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('detail.rescheduleTitle')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('actions.cancel')}
          </Button>
          <Button onClick={onSave} isLoading={isSaving}>
            {t('detail.save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="meeting-reschedule-start" className="mb-1 block text-sm font-medium text-foreground">{t('detail.startTime')}</label>
          <Input
            id="meeting-reschedule-start"
            type="datetime-local"
            value={rescheduleStart}
            onChange={(event) => onRescheduleStartChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="meeting-reschedule-end" className="mb-1 block text-sm font-medium text-foreground">{t('detail.endTime')}</label>
          <Input
            id="meeting-reschedule-end"
            type="datetime-local"
            value={rescheduleEnd}
            onChange={(event) => onRescheduleEndChange(event.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
};

export default MeetingRescheduleModal;