import { ChatList } from './ChatList';
import { ChannelList } from './ChannelList';
import type { ChatRoom } from '../types/chat.types';

interface ChatDesktopNavigationProps {
  rooms: ChatRoom[];
  selectedRoomId?: string;
  onSelectRoom: (roomId: string) => void;
}

export const ChatDesktopNavigation = ({
  rooms,
  selectedRoomId,
  onSelectRoom,
}: ChatDesktopNavigationProps) => {
  return (
    <div className="hidden h-full lg:flex">
      <ChannelList
        channels={rooms}
        selectedChannelId={selectedRoomId}
        onSelectChannel={onSelectRoom}
      />

      <ChatList
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onSelectRoom={onSelectRoom}
      />
    </div>
  );
};

export default ChatDesktopNavigation;