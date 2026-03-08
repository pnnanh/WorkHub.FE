import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { ChatRoom } from '../types/chat.types';
import { ChatRoomType } from '../types/chat.types';

interface ChannelListProps {
  channels: ChatRoom[];
  selectedChannelId?: string;
  onSelectChannel: (channelId: string) => void;
}

export const ChannelList = ({ channels, selectedChannelId, onSelectChannel }: ChannelListProps) => {
  const { t } = useTranslation('chat');
  const publicChannels = channels.filter((c) => c.type === ChatRoomType.Channel);

  return (
    <div className="w-64 border-r bg-gray-50 overflow-y-auto">
      <div className="p-4 border-b bg-white">
        <h3 className="text-sm font-semibold text-gray-700">{t('channels')}</h3>
      </div>

      <div className="p-2">
        {publicChannels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => onSelectChannel(channel.id)}
            className={`w-full text-left px-3 py-2 rounded-lg mb-1 hover:bg-gray-100 transition-colors ${
              selectedChannelId === channel.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm truncate">
                # {channel.name || t('unnamedChannel')}
              </span>
              {channel.unreadCount && channel.unreadCount > 0 && (
                <Badge color="blue" className="ml-2">
                  {channel.unreadCount}
                </Badge>
              )}
            </div>
          </button>
        ))}

        {publicChannels.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">
            {t('noChannels')}
          </p>
        )}
      </div>
    </div>
  );
};
