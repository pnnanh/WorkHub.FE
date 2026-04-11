import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { ChatRoom } from '../types/chat.types';
import { ChatRoomType } from '../types/chat.types';

interface ChannelListProps {
  channels: ChatRoom[];
  selectedChannelId?: string;
  onSelectChannel: (channelId: string) => void;
  className?: string;
}

export const ChannelList = ({ channels, selectedChannelId, onSelectChannel, className }: ChannelListProps) => {
  const { t } = useTranslation('chat');
  const publicChannels = channels.filter((c) => c.type === ChatRoomType.Channel);

  return (
    <div className={`w-64 border-r bg-muted overflow-y-auto ${className ?? ''}`}>
      <div className="p-4 border-b bg-card">
        <h3 className="text-sm font-semibold text-foreground">{t('channels')}</h3>
      </div>

      <div className="p-2">
        {publicChannels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => onSelectChannel(channel.id)}
            className={`w-full text-left px-3 py-2 rounded-lg mb-1 hover:bg-accent transition-colors ${
              selectedChannelId === channel.id ? 'bg-primary/10 text-primary font-medium' : 'text-foreground'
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
          <p className="text-sm text-muted-foreground text-center py-4">
            {t('noChannels')}
          </p>
        )}
      </div>
    </div>
  );
};

