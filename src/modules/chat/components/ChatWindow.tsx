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
  onAddMember?: () => void;
  onLeaveRoom?: () => void;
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
  onAddMember,
  onLeaveRoom,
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
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={message.senderId === currentUserId}
            onEdit={onEditMessage}
            onDelete={onDeleteMessage}
          />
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

