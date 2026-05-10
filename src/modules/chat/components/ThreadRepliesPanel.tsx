import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useThreadReplies } from '../hooks/useChatMessages';
import { MessageBubble } from './MessageBubble';
import type { Message } from '../types/chat.types';

interface ThreadRepliesPanelProps {
  roomId: string;
  parentMessage: Message;
  currentUserId: string;
  onClose: () => void;
  onSendReply: (content: string, parentMessageId: string) => void;
}

export const ThreadRepliesPanel = ({
  roomId,
  parentMessage,
  currentUserId,
  onClose,
  onSendReply,
}: ThreadRepliesPanelProps) => {
  const { t } = useTranslation('chat');
  const { data: repliesResponse, isLoading } = useThreadReplies(roomId, parentMessage.id);

  const replies = useMemo(
    () => (repliesResponse?.value as Message[] | undefined) ?? [],
    [repliesResponse]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const value = e.currentTarget.value.trim();
      if (value) {
        onSendReply(value, parentMessage.id);
        e.currentTarget.value = '';
      }
    }
  };

  return (
    <div className="flex flex-col h-full border-l bg-card">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-foreground">{t('thread.title')}</h3>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t('thread.close')}
        >
          ✕
        </button>
      </div>

      {/* Parent message */}
      <div className="p-4 border-b bg-muted/20">
        <MessageBubble
          message={parentMessage}
          isOwnMessage={parentMessage.senderId === currentUserId}
        />
        <p className="text-xs text-muted-foreground mt-1 pl-1">
          {parentMessage.replyCount ?? replies.length} {t('thread.replies')}
        </p>
      </div>

      {/* Replies */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading && (
          <p className="text-sm text-muted-foreground text-center py-4">{t('thread.loading')}</p>
        )}
        {!isLoading && replies.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">{t('thread.noReplies')}</p>
        )}
        {replies.map((reply) => (
          <MessageBubble
            key={reply.id}
            message={reply}
            isOwnMessage={reply.senderId === currentUserId}
          />
        ))}
      </div>

      {/* Reply input */}
      <div className="p-3 border-t">
        <textarea
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          rows={2}
          placeholder={t('thread.replyPlaceholder')}
          onKeyDown={handleKeyDown}
        />
        <p className="text-xs text-muted-foreground mt-1">{t('thread.enterHint')}</p>
      </div>
    </div>
  );
};

export default ThreadRepliesPanel;
