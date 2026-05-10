import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { Button } from '@/shared/components/ui/Button';
import type { Message, ChatRoom } from '../types/chat.types';

interface ChatWindowProps {
  room: ChatRoom;
  messages: Message[];
  currentUserId: string;
  typingUsers: string[];
  onSendMessage: (content: string) => void;
  onTyping: (isTyping: boolean) => void;
  onEditMessage?: (messageId: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  onPinMessage?: (messageId: string) => void;
  onOpenThread?: (message: Message) => void;
  onShowPinned?: () => void;
  onMuteRoom?: () => void;
  onUnmuteRoom?: () => void;
  onAddMember?: () => void;
  onLeaveRoom?: () => void;
  onDeleteRoom?: () => void;
}

export const ChatWindow = ({
  room,
  messages,
  currentUserId,
  typingUsers,
  onSendMessage,
  onTyping,
  onEditMessage,
  onDeleteMessage,
  onPinMessage,
  onOpenThread,
  onShowPinned,
  onMuteRoom,
  onUnmuteRoom,
  onAddMember,
  onLeaveRoom,
  onDeleteRoom,
}: ChatWindowProps) => {
  const { t } = useTranslation('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="border-b p-4 bg-card flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">{room.name || t('chat')}</h2>
          <p className="text-sm text-muted-foreground">{room.members.length} {t('members')}</p>
        </div>
        <div className="flex gap-2">
          {onShowPinned && (
            <Button variant="outline" size="sm" onClick={onShowPinned}>
              {t('actions.pinned')}
            </Button>
          )}
          {room.mutedUntil ? (
            onUnmuteRoom && (
              <Button variant="outline" size="sm" onClick={onUnmuteRoom}>
                {t('actions.unmute')}
              </Button>
            )
          ) : (
            onMuteRoom && (
              <Button variant="outline" size="sm" onClick={onMuteRoom}>
                {t('actions.mute')}
              </Button>
            )
          )}
          {onAddMember && (
            <Button variant="outline" size="sm" onClick={onAddMember}>
              {t('actions.addMember')}
            </Button>
          )}
          {onLeaveRoom && (
            <Button variant="ghost" size="sm" onClick={onLeaveRoom} className="text-destructive hover:bg-destructive/10">
              {t('actions.leave')}
            </Button>
          )}
          {onDeleteRoom && (
            <Button variant="ghost" size="sm" onClick={onDeleteRoom} className="text-destructive hover:bg-destructive/10">
              {t('actions.deleteRoom')}
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((message) => (
          <div key={message.id} className="space-y-1">
            <MessageBubble
              message={message}
              isOwnMessage={message.senderId === currentUserId}
              onEdit={onEditMessage}
              onDelete={onDeleteMessage}
            />
            <div className={`flex gap-2 px-1 ${message.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}>
              {onOpenThread && (
                <button
                  onClick={() => onOpenThread(message)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {t('actions.thread')}
                </button>
              )}
              {onPinMessage && (
                <button
                  onClick={() => onPinMessage(message.id)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {message.isPinned ? t('actions.pinned') : t('actions.pin')}
                </button>
              )}
            </div>
          </div>
        ))}

        {typingUsers.length > 0 && (
          <div className="text-sm text-muted-foreground italic">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? t('isTyping') : t('areTyping')}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput onSend={onSendMessage} onTyping={onTyping} />
    </div>
  );
};

