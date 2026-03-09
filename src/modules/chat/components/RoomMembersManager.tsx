import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChatRoom, RoomMemberRole } from '../types/chat.types';
import { Button } from '@/shared/components/ui/Button';

interface RoomMembersManagerProps {
    room: ChatRoom;
    currentUserId: string;
    onRemoveMember: (userId: string) => void;
    onChangeRole: (userId: string, role: RoomMemberRole) => void;
    onTransferCreator?: (userId: string) => void;
    isLoading?: boolean;
}

export const RoomMembersManager: React.FC<RoomMembersManagerProps> = ({
    room,
    currentUserId,
    onRemoveMember,
    onChangeRole,
    onTransferCreator,
    isLoading,
}) => {
    const { t } = useTranslation('chat');
    const currentUserMember = room.members.find((m) => m.userId === currentUserId);
    const isCreator = currentUserMember?.role === RoomMemberRole.Creator;
    const isAdmin = isCreator || currentUserMember?.role === RoomMemberRole.Admin;

    const roles = [
        { value: RoomMemberRole.Member, label: t('roles.member') },
        { value: RoomMemberRole.Admin, label: t('roles.admin') },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">{t('roomMembers')}</h3>
                <span className="text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {room.members.length} {t('total')}
                </span>
            </div>

            <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {room.members.map((member) => (
                    <div key={member.id} className="p-4 bg-card hover:bg-muted transition-colors flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                {member.userName?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-medium text-foreground">{member.userName}</p>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${member.role === RoomMemberRole.Creator
                                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                                        : member.role === RoomMemberRole.Admin
                                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-500'
                                            : 'bg-muted text-muted-foreground'
                                        }`}>
                                        {RoomMemberRole[member.role]}
                                    </span>
                                    {member.userId === currentUserId && (
                                        <span className="text-[10px] text-muted-foreground italic">(You)</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Role Switcher (Admin/Creator only) */}
                            {isAdmin && member.userId !== currentUserId && member.role !== RoomMemberRole.Creator && (
                                <div className="flex items-center gap-1 border border-border rounded-lg p-1 bg-card">
                                    {roles.map((r) => (
                                        <button
                                            key={r.value}
                                            onClick={() => onChangeRole(member.userId, r.value)}
                                            disabled={isLoading}
                                            className={`text-[10px] px-2 py-1 rounded transition-all ${member.role === r.value
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'text-muted-foreground hover:bg-muted'
                                                }`}
                                        >
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Transfer Creator (Creator only) */}
                            {isCreator && member.userId !== currentUserId && onTransferCreator && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onTransferCreator(member.userId)}
                                    disabled={isLoading}
                                    title={t('actions.makeOwner')}
                                    className="text-amber-500 hover:text-amber-600 hover:bg-amber-50"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </Button>
                            )}

                            {/* Remove Member */}
                            {isAdmin && member.userId !== currentUserId && member.role !== RoomMemberRole.Creator && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onRemoveMember(member.userId)}
                                    disabled={isLoading}
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </Button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RoomMembersManager;

