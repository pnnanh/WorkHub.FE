import { useTranslation } from 'react-i18next';
import Modal from '@/shared/components/ui/Modal';
import Button from '@/shared/components/ui/Button';
import type { Message } from '../types/chat.types';

interface ChatEditMessageModalProps {
  isOpen: boolean;
  editContent: string;
  editingMessage?: Message;
  isSaving?: boolean;
  onClose: () => void;
  onSave: () => void;
  onChange: (content: string) => void;
}

export const ChatEditMessageModal = ({
  isOpen,
  editContent,
  editingMessage,
  isSaving,
  onClose,
  onSave,
  onChange,
}: ChatEditMessageModalProps) => {
  const { t } = useTranslation('chat');

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={t('editMessage.title')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('actions.cancel')}
          </Button>
          <Button onClick={onSave} isLoading={isSaving}>
            {t('editMessage.save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">{t('editMessage.label')}</label>
        <textarea
          value={editContent}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {editingMessage?.isDeleted && (
          <div className="text-xs text-destructive">{t('editMessage.deleted')}</div>
        )}
      </div>
    </Modal>
  );
};

export default ChatEditMessageModal;