import { useTranslation } from 'react-i18next';
import { RoomMemberRole, ChatRoom } from '../types/chat.types';

interface ChatMemberListProps {
    room: ChatRoom;
    currentUserId: string;
    onRemoveMember: (userId: string) => void;
    isRemoving?: boolean;
    className?: string;
}

export const ChatMemberList = ({
    room,
    currentUserId,
    onRemoveMember,
    isRemoving,
    className,
}: ChatMemberListProps) => {
    const { t } = useTranslation('chat');
    const currentUserMember = room.members.find((m) => m.userId === currentUserId);
    const isAdmin = currentUserMember?.role === RoomMemberRole.Creator || currentUserMember?.role === RoomMemberRole.Admin;

    return (
        <div className={`flex w-64 flex-col border-l bg-muted ${className ?? ''}`}>
            <div className="p-4 border-b bg-card">
                <h3 className="font-semibold text-foreground text-sm italic uppercase tracking-wider">
                    {t('roomInfo')}
                </h3>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                        {t('members')} — {room.members.length}
                    </h4>
                    <div className="space-y-3">
                        {room.members.map((member) => (
                            <div key={member.id} className="group flex items-center justify-between">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                                        {member.userName?.charAt(0) || '?'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {member.userName || t('unknownUser')}
                                        </p>
                                        <p className="text-xs text-muted-foreground capitalize">
                                            {RoomMemberRole[member.role].toLowerCase()}
                                        </p>
                                    </div>
                                </div>

                                {isAdmin && member.userId !== currentUserId && member.role !== RoomMemberRole.Creator && (
                                    <button
                                        onClick={() => onRemoveMember(member.userId)}
                                        className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 px-1"
                                        title={t('actions.removeMember')}
                                        disabled={isRemoving}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

