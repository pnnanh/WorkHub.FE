import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { ChatRoom } from '../types/chat.types';
import { ChatRoomType } from '../types/chat.types';
import { formatLocaleDate, formatLocaleTime } from '@/core/utils/date.utils';

interface ChatListProps {
  rooms: ChatRoom[];
  selectedRoomId?: string;
  onSelectRoom: (roomId: string) => void;
  className?: string;
}

export const ChatList = ({ rooms, selectedRoomId, onSelectRoom, className }: ChatListProps) => {
  const { t } = useTranslation('chat');
  const getRoomDisplayName = (room: ChatRoom) => {
    if (room.type === ChatRoomType.Direct) {
      const otherMember = room.members.find((m) => m.userId !== room.creatorId);
      return otherMember?.userName || t('directMessage');
    }
    return room.name || t('unnamedRoom');
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return t('justNow');
    if (diff < 3600000) return t('minutesAgo', { count: Math.floor(diff / 60000) });
    if (diff < 86400000) return formatLocaleTime(dateStr);
    return formatLocaleDate(dateStr, { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`w-80 border-r bg-muted overflow-y-auto ${className ?? ''}`}>
      <div className="p-4 border-b bg-card">
        <h2 className="text-lg font-semibold">{t('messages')}</h2>
      </div>

      <div className="divide-y">
        {rooms.map((room) => (
          <button
            key={room.id}
            onClick={() => onSelectRoom(room.id)}
            className={`w-full text-left p-4 hover:bg-accent transition-colors ${
              selectedRoomId === room.id ? 'bg-primary/10 border-l-4 border-primary' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <span className="font-medium text-foreground">
                {getRoomDisplayName(room)}
              </span>
              {room.unreadCount && room.unreadCount > 0 && (
                <Badge color="blue">{room.unreadCount}</Badge>
              )}
            </div>

            {room.lastMessage && (
              <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground truncate mr-2">
                  {room.lastMessage.content}
                </p>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatTime(room.lastMessage.sentAt)}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              {room.type === ChatRoomType.Group && (
                <span>👥 {room.members.length} {t('members')}</span>
              )}
              {room.type === ChatRoomType.Channel && (
                <span>📢 {t('room.channel')}</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="p-8 text-center text-muted-foreground">
          {t('noConversations')}
        </div>
      )}
    </div>
  );
};

