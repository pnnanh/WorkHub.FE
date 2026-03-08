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
                <h3 className="text-lg font-semibold text-slate-900">{t('roomMembers')}</h3>
                <span className="text-sm text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {room.members.length} {t('total')}
                </span>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                {room.members.map((member) => (
                    <div key={member.id} className="p-4 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                                {member.userName?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-medium text-slate-900">{member.userName}</p>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${member.role === RoomMemberRole.Creator
                                        ? 'bg-amber-100 text-amber-700'
                                        : member.role === RoomMemberRole.Admin
                                            ? 'bg-purple-100 text-purple-700'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}>
                                        {RoomMemberRole[member.role]}
                                    </span>
                                    {member.userId === currentUserId && (
                                        <span className="text-[10px] text-slate-400 italic">(You)</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Role Switcher (Admin/Creator only) */}
                            {isAdmin && member.userId !== currentUserId && member.role !== RoomMemberRole.Creator && (
                                <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-1 bg-white">
                                    {roles.map((r) => (
                                        <button
                                            key={r.value}
                                            onClick={() => onChangeRole(member.userId, r.value)}
                                            disabled={isLoading}
                                            className={`text-[10px] px-2 py-1 rounded transition-all ${member.role === r.value
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'text-slate-500 hover:bg-slate-100'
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
                                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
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
