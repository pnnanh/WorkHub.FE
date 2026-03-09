import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { Message } from '../types/chat.types';
import { Reaction } from '../types/chat.types';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
}

export const MessageBubble = ({
  message,
  isOwnMessage,
  onEdit,
  onDelete,
}: MessageBubbleProps) => {
  const { t } = useTranslation('chat');
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const reactionEmojis: Record<Reaction, string> = {
    [Reaction.ThumbsUp]: '👍',
    [Reaction.Heart]: '❤️',
    [Reaction.Laugh]: '😂',
    [Reaction.Wow]: '😮',
    [Reaction.Sad]: '😢',
    [Reaction.Angry]: '😠',
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isOwnMessage && (
          <span className="text-xs text-muted-foreground mb-1">{message.senderName}</span>
        )}
        
        <div
          className={`rounded-lg px-4 py-2 ${
            isOwnMessage
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-foreground'
          } ${message.isDeleted ? 'italic opacity-60' : ''}`}
        >
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
              {formatTime(message.sentAt)}
            </span>
            {message.isEdited && (
              <span className={`text-xs ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                ({t('edited')})
              </span>
            )}
          </div>
        </div>

        {message.reactions.length > 0 && (
          <div className="flex gap-1 mt-1">
            {Object.entries(
              message.reactions.reduce((acc, r) => {
                acc[r.reaction] = (acc[r.reaction] || 0) + 1;
                return acc;
              }, {} as Record<number, number>)
            ).map(([reaction, count]) => (
              <Badge key={reaction} color="gray" className="text-xs">
                {reactionEmojis[Number(reaction) as Reaction]} {count}
              </Badge>
            ))}
          </div>
        )}

        {isOwnMessage && !message.isDeleted && (
          <div className="flex gap-2 mt-1">
            <button
              onClick={() => onEdit?.(message.id)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {t('actions.edit')}
            </button>
            <button
              onClick={() => onDelete?.(message.id)}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              {t('actions.delete')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

