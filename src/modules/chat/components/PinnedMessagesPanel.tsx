import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePinnedMessages } from '../hooks/useChatMessages';
import { useChatMutations } from '../hooks/useChatMutations';
import { formatLocaleDate } from '@/core/utils/date.utils';

interface PinnedMessagesPanelProps {
  roomId: string;
  onClose: () => void;
}

export const PinnedMessagesPanel = ({ roomId, onClose }: PinnedMessagesPanelProps) => {
  const { t } = useTranslation('chat');
  const { data: pinnedResponse, isLoading } = usePinnedMessages(roomId);
  const { unpinMessage } = useChatMutations();
  const [unpinningId, setUnpinningId] = useState<string | null>(null);

  const pinnedMessages = pinnedResponse?.value ?? [];

  const handleUnpin = async (messageId: string) => {
    setUnpinningId(messageId);
    try {
      await unpinMessage.mutateAsync({ roomId, messageId });
    } finally {
      setUnpinningId(null);
    }
  };

  return (
    <div className="flex flex-col h-full border-l bg-card">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-foreground">{t('pinnedMessages.title')}</h3>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t('pinnedMessages.close')}
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading && (
          <p className="text-sm text-muted-foreground text-center py-4">{t('pinnedMessages.loading')}</p>
        )}
        {!isLoading && pinnedMessages.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">{t('pinnedMessages.empty')}</p>
        )}
        {pinnedMessages.map((msg) => (
          <div key={msg.id} className="rounded-lg border bg-muted/30 p-3 group">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-primary mb-1">{msg.senderName}</p>
                <p className="text-sm text-foreground wrap-break-word">{msg.content}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatLocaleDate(msg.pinnedAt ?? msg.sentAt)}</p>
              </div>
              <button
                onClick={() => handleUnpin(msg.id)}
                disabled={unpinningId === msg.id}
                className="opacity-0 group-hover:opacity-100 text-xs text-muted-foreground hover:text-destructive transition-all shrink-0"
                aria-label={t('pinnedMessages.unpin')}
              >
                {t('pinnedMessages.unpin')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PinnedMessagesPanel;
