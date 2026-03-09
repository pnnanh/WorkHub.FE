import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatList } from '../components/ChatList';
import { ChatWindow } from '../components/ChatWindow';
import { ChannelList } from '../components/ChannelList';
import { AddMemberModal } from '../components/AddMemberModal';
import { ChatMemberList } from '../components/ChatMemberList';
import { useChatRooms } from '../hooks/useChatRooms';
import { useChatMessages } from '../hooks/useChatMessages';
import { useChatHub } from '../hooks/useChatHub';
import { useChatMutations } from '../hooks/useChatMutations';
import { useAuth } from '@/core/hooks/useAuth';
import Modal from '@/shared/components/ui/Modal';
import Button from '@/shared/components/ui/Button';

export const ChatPage = () => {
  const { t } = useTranslation('chat');
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const { user } = useAuth();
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

  // Combine API messages with real-time messages
  const allMessages = [...messagesFromApi, ...realtimeMessages];
  const editingMessage = allMessages.find((message) => message.id === editingMessageId);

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

  // Mark room as read when selected
  useEffect(() => {
    if (selectedRoomId && allMessages.length > 0) {
      const lastMessage = allMessages[allMessages.length - 1];
      if (lastMessage) {
        markReadMutation.mutate({ roomId: selectedRoomId, messageId: lastMessage.id });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoomId]);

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

  const handleSelectRoom = (roomId: string) => {
    setSelectedRoomId(roomId);
  };

  const handleAddMember = async (userId: string) => {
    if (!selectedRoomId) return;
    try {
      await addMemberMutation.mutateAsync({
        roomId: selectedRoomId,
        data: { userId }
      });
    } catch (err) {
      console.error('Failed to add member:', err);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!selectedRoomId) return;
    if (!confirm(t('confirmations.removeMember'))) return;

    try {
      await removeMemberMutation.mutateAsync({
        roomId: selectedRoomId,
        userId
      });
    } catch (err) {
      console.error('Failed to remove member:', err);
    }
  };

  const handleLeaveRoom = async () => {
    if (!selectedRoomId) return;
    if (!confirm(t('confirmations.leaveRoom'))) return;

    try {
      await leaveRoomMutation.mutateAsync(selectedRoomId);
      setSelectedRoomId(undefined);
    } catch (err) {
      console.error('Failed to leave room:', err);
    }
  };

  const typingUserNames = Array.from(typingUsers.values());

  const handleOpenEdit = (messageId: string) => {
    const message = allMessages.find((item) => item.id === messageId);
    if (!message || message.isDeleted) return;
    setEditingMessageId(messageId);
    setEditContent(message.content);
  };

  const handleSaveEdit = async () => {
    if (!editingMessageId) return;
    await editMessageMutation.mutateAsync({
      messageId: editingMessageId,
      data: { content: editContent },
    });
    setEditingMessageId(null);
    setEditContent('');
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
    <div className="flex h-full bg-card overflow-hidden">
      <ChannelList
        channels={rooms}
        selectedChannelId={selectedRoomId}
        onSelectChannel={handleSelectRoom}
      />

      <ChatList
        rooms={rooms}
        selectedRoomId={selectedRoomId}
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
            />
          </div>
          <AddMemberModal
            isOpen={isAddMemberOpen}
            onClose={() => setIsAddMemberOpen(false)}
            onAdd={handleAddMember}
            isLoading={addMemberMutation.isPending}
            currentMemberIds={selectedRoom.members.map(m => m.userId)}
          />
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-muted">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {t('selectConversation')}
            </h2>
            <p className="text-muted-foreground">
              {t('selectConversationHint')}
            </p>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(editingMessageId)}
        onClose={() => setEditingMessageId(null)}
        title={t('editMessage.title')}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditingMessageId(null)}>
              {t('actions.cancel')}
            </Button>
            <Button onClick={handleSaveEdit} isLoading={editMessageMutation.isPending}>
              {t('editMessage.save')}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="text-sm font-medium text-foreground">{t('editMessage.label')}</label>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {editingMessage?.isDeleted && (
            <div className="text-xs text-destructive">{t('editMessage.deleted')}</div>
          )}
        </div>
      </Modal>
    </div>
  );
};

