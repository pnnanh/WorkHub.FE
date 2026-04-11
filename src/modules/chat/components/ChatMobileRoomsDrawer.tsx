import { useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { HiOutlineXMark } from 'react-icons/hi2';
import { useFocusTrap } from '@/core/hooks/useAccessibility';
import { ChatList } from './ChatList';
import { ChannelList } from './ChannelList';
import type { ChatRoom } from '../types/chat.types';

interface ChatMobileRoomsDrawerProps {
  isOpen: boolean;
  rooms: ChatRoom[];
  selectedRoomId?: string;
  onClose: () => void;
  onSelectRoom: (roomId: string) => void;
}

export const ChatMobileRoomsDrawer = ({
  isOpen,
  rooms,
  selectedRoomId,
  onClose,
  onSelectRoom,
}: ChatMobileRoomsDrawerProps) => {
  const { t } = useTranslation('chat');
  const titleId = useId();
  const drawerRef = useFocusTrap(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-40 bg-background/70 backdrop-blur-[1px] lg:hidden"
        onClick={onClose}
        aria-label={t('actions.cancel')}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed inset-y-0 left-0 z-50 flex w-[min(94vw,390px)] overflow-hidden border-r bg-card shadow-xl lg:hidden"
      >
        <h2 id={titleId} className="sr-only">
          {t('messages')}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('actions.cancel')}
          className="absolute right-2 top-2 z-10 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <HiOutlineXMark className="text-lg" />
        </button>
        <ChannelList
          channels={rooms}
          selectedChannelId={selectedRoomId}
          onSelectChannel={onSelectRoom}
          className="w-32"
        />
        <ChatList
          rooms={rooms}
          selectedRoomId={selectedRoomId}
          onSelectRoom={onSelectRoom}
          className="w-[calc(100%-8rem)] border-r-0"
        />
      </aside>
    </>
  );
};

export default ChatMobileRoomsDrawer;