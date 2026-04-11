import { useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { HiOutlineXMark } from 'react-icons/hi2';
import { useFocusTrap } from '@/core/hooks/useAccessibility';
import { ChatMemberList } from './ChatMemberList';
import type { ChatRoom } from '../types/chat.types';

interface ChatMobileMembersDrawerProps {
  isOpen: boolean;
  room: ChatRoom;
  currentUserId: string;
  onClose: () => void;
  onRemoveMember: (userId: string) => void;
  isRemoving?: boolean;
}

export const ChatMobileMembersDrawer = ({
  isOpen,
  room,
  currentUserId,
  onClose,
  onRemoveMember,
  isRemoving,
}: ChatMobileMembersDrawerProps) => {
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
        className="fixed inset-y-0 right-0 z-50 w-[min(86vw,340px)] border-l bg-card shadow-xl lg:hidden"
      >
        <h2 id={titleId} className="sr-only">
          {t('members')}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('actions.cancel')}
          className="absolute right-2 top-2 z-10 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <HiOutlineXMark className="text-lg" />
        </button>
        <ChatMemberList
          room={room}
          currentUserId={currentUserId}
          onRemoveMember={onRemoveMember}
          isRemoving={isRemoving}
          className="h-full w-full border-l-0"
        />
      </aside>
    </>
  );
};

export default ChatMobileMembersDrawer;