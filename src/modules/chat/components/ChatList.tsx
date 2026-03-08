import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { ChatRoom } from '../types/chat.types';
import { ChatRoomType } from '../types/chat.types';

interface ChatListProps {
  rooms: ChatRoom[];
  selectedRoomId?: string;
  onSelectRoom: (roomId: string) => void;
}

export const ChatList = ({ rooms, selectedRoomId, onSelectRoom }: ChatListProps) => {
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
    if (diff < 86400000) return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="w-80 border-r bg-gray-50 overflow-y-auto">
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-semibold">{t('messages')}</h2>
      </div>

      <div className="divide-y">
        {rooms.map((room) => (
          <button
            key={room.id}
            onClick={() => onSelectRoom(room.id)}
            className={`w-full text-left p-4 hover:bg-gray-100 transition-colors ${
              selectedRoomId === room.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <span className="font-medium text-gray-900">
                {getRoomDisplayName(room)}
              </span>
              {room.unreadCount && room.unreadCount > 0 && (
                <Badge color="blue">{room.unreadCount}</Badge>
              )}
            </div>

            {room.lastMessage && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600 truncate mr-2">
                  {room.lastMessage.content}
                </p>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {formatTime(room.lastMessage.sentAt)}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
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
        <div className="p-8 text-center text-gray-500">
          {t('noConversations')}
        </div>
      )}
    </div>
  );
};
