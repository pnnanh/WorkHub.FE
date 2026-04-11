import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Message } from '../types/chat.types';
import {
  AddMemberModal,
  ChatDesktopNavigation,
  ChatEditMessageModal,
  ChatEmptyState,
  ChatMemberList,
  ChatMobileHeader,
  ChatMobileMembersDrawer,
  ChatMobileRoomsDrawer,
  ChatWindow,
} from '../components';
import { useChatRooms, useChatMessages, useChatHub, useChatMutations, useChatPageState } from '../hooks';
import { useAuth } from '@/core/hooks/useAuth';
import { useDialog } from '@/shared/components/ui';

export const ChatPage = () => {
  const { t } = useTranslation('chat');
  const {
    selectedRoomId,
    setSelectedRoomId,
    isAddMemberOpen,
    setIsAddMemberOpen,
    isMobileRoomsOpen,
    setIsMobileRoomsOpen,
    isMobileMembersOpen,
    setIsMobileMembersOpen,
    editingMessageId,
    editContent,
    setEditContent,
    handleSelectRoom,
    openEdit,
    closeEdit,
  } = useChatPageState();
  const { user } = useAuth();
  const { confirm } = useDialog();
  const currentUserId = user?.id || '';

  // Fetch rooms
  const { data: roomsResponse, isLoading: roomsLoading } = useChatRooms();
  const rooms = roomsResponse?.value || [];

  // Fetch messages for selected room
  const { data: messagesResponse } = useChatMessages(selectedRoomId || '', {
    pageSize: 100,
  });
  const messagesFromApi = messagesResponse?.value || [];

  // Real-time hub connection
  const {
    isConnected,
    messages: realtimeMessages,
    typingUsers,
    sendMessage,
    sendTypingIndicator,
  } = useChatHub(selectedRoomId || '');

  // Combine API messages with real-time messages, deduplicating by id so that
  // a message arriving via SignalR is not shown again when the API refetch
  // returns the same message.
  const allMessages = useMemo(() => {
    const seen = new Set((messagesFromApi as Message[]).map((m) => m.id));
    return [
      ...messagesFromApi as Message[],
      ...(realtimeMessages as Message[]).filter((m) => !seen.has(m.id)),
    ];
  }, [messagesFromApi, realtimeMessages]);
  const editingMessage = allMessages.find((message) => message.id === editingMessageId);
  const lastMessageId = useMemo(() => allMessages[allMessages.length - 1]?.id, [allMessages]);

  // Mutations
  const {
    sendMessage: sendMessageMutation,
    editMessage: editMessageMutation,
    deleteMessage: deleteMessageMutation,
    markRead: markReadMutation,
    addMember: addMemberMutation,
    leaveRoom: leaveRoomMutation,
    removeMember: removeMemberMutation,
  } = useChatMutations();

  // Track the last message ID we already sent a markRead for so the effect
  // does not fire repeatedly when unrelated state (typing indicators, connection
  // status) causes the component to re-render.
  const lastMarkedRef = useRef<string | null>(null);

  // Mark room as read when selected
  useEffect(() => {
    if (selectedRoomId && lastMessageId && lastMessageId !== lastMarkedRef.current) {
      lastMarkedRef.current = lastMessageId;
      markReadMutation.mutate({ roomId: selectedRoomId, messageId: lastMessageId });
    }
  // markReadMutation is intentionally omitted — its identity changes on every
  // render but the function itself is stable. Including it would re-run the
  // effect after every successful mutation invalidation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoomId, lastMessageId]);

  const handleSendMessage = async (content: string) => {
    if (!selectedRoomId) return;

    // Use SignalR for instant delivery
    if (isConnected) {
      sendMessage(content);
    } else {
      // Fallback to REST API
      sendMessageMutation.mutate({
        roomId: selectedRoomId,
        data: { content },
      });
    }
  };

  const handleTyping = (isTyping: boolean) => {
    if (!selectedRoomId || !isConnected) return;
    sendTypingIndicator(isTyping);
  };

  const handleAddMember = async (userId: string) => {
    if (!selectedRoomId) return;
    await addMemberMutation.mutateAsync({
      roomId: selectedRoomId,
      data: { userId }
    });
  };

  const handleRemoveMember = async (userId: string) => {
    if (!selectedRoomId) return;
    const isConfirmed = await confirm({
      description: t('confirmations.removeMember'),
      confirmLabel: t('actions.removeMember'),
      variant: 'destructive',
    });

    if (!isConfirmed) return;

    await removeMemberMutation.mutateAsync({
      roomId: selectedRoomId,
      userId
    });
  };

  const handleLeaveRoom = async () => {
    if (!selectedRoomId) return;
    const isConfirmed = await confirm({
      description: t('confirmations.leaveRoom'),
      confirmLabel: t('actions.leaveRoom'),
      variant: 'destructive',
    });

    if (!isConfirmed) return;

    await leaveRoomMutation.mutateAsync(selectedRoomId);
    setSelectedRoomId(undefined);
  };

  const typingUserNames = Array.from(typingUsers.values());

  const handleOpenEdit = (messageId: string) => {
    openEdit(messageId, allMessages);
  };

  const handleSaveEdit = async () => {
    if (!editingMessageId) return;
    await editMessageMutation.mutateAsync({
      messageId: editingMessageId,
      data: { content: editContent },
    });
    closeEdit();
  };

  if (roomsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-card">
      <ChatMobileHeader
        roomName={selectedRoom?.name}
        onOpenRooms={() => setIsMobileRoomsOpen(true)}
        onOpenMembers={() => setIsMobileMembersOpen(true)}
        isMembersDisabled={!selectedRoom}
      />

      <ChatDesktopNavigation
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onSelectRoom={handleSelectRoom}
      />

      <ChatMobileRoomsDrawer
        isOpen={isMobileRoomsOpen}
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onClose={() => setIsMobileRoomsOpen(false)}
        onSelectRoom={handleSelectRoom}
      />

      {selectedRoom ? (
        <>
          <div className="flex-1 flex overflow-hidden">
            <ChatWindow
              room={selectedRoom}
              messages={allMessages}
              currentUserId={currentUserId}
              typingUsers={typingUserNames}
              onSendMessage={handleSendMessage}
              onTyping={handleTyping}
              onEditMessage={handleOpenEdit}
              onDeleteMessage={(messageId) => deleteMessageMutation.mutate(messageId)}
              onAddMember={() => setIsAddMemberOpen(true)}
              onLeaveRoom={handleLeaveRoom}
            />
            <ChatMemberList
              room={selectedRoom}
              currentUserId={currentUserId}
              onRemoveMember={handleRemoveMember}
              isRemoving={removeMemberMutation.isPending}
              className="hidden lg:flex"
            />
          </div>

          <ChatMobileMembersDrawer
            isOpen={isMobileMembersOpen}
            room={selectedRoom}
            currentUserId={currentUserId}
            onClose={() => setIsMobileMembersOpen(false)}
            onRemoveMember={handleRemoveMember}
            isRemoving={removeMemberMutation.isPending}
          />

          <AddMemberModal
            isOpen={isAddMemberOpen}
            onClose={() => setIsAddMemberOpen(false)}
            onAdd={handleAddMember}
            isLoading={addMemberMutation.isPending}
            currentMemberIds={selectedRoom.members.map(m => m.userId)}
          />
        </>
      ) : (
        <ChatEmptyState />
      )}

      <ChatEditMessageModal
        isOpen={Boolean(editingMessageId)}
        editContent={editContent}
        editingMessage={editingMessage}
        isSaving={editMessageMutation.isPending}
        onClose={closeEdit}
        onSave={handleSaveEdit}
        onChange={setEditContent}
      />
    </div>
  );
};

