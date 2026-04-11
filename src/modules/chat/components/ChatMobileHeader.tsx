import { useTranslation } from 'react-i18next';
import Button from '@/shared/components/ui/Button';

interface ChatMobileHeaderProps {
  roomName?: string;
  onOpenRooms: () => void;
  onOpenMembers: () => void;
  isMembersDisabled: boolean;
}

export const ChatMobileHeader = ({
  roomName,
  onOpenRooms,
  onOpenMembers,
  isMembersDisabled,
}: ChatMobileHeaderProps) => {
  const { t } = useTranslation('chat');

  return (
    <div className="flex items-center justify-between border-b bg-card px-3 py-2 lg:hidden">
      <Button variant="outline" size="sm" onClick={onOpenRooms}>
        {t('messages')}
      </Button>
      <div className="text-sm font-semibold text-foreground truncate px-2">
        {roomName || t('chat')}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onOpenMembers}
        disabled={isMembersDisabled}
      >
        {t('members')}
      </Button>
    </div>
  );
};

export default ChatMobileHeader;