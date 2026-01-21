import { useState, useEffect } from 'react';
import { ChatList } from '../components/ChatList';
import { ChatWindow } from '../components/ChatWindow';
import { ChannelList } from '../components/ChannelList';
import { AddMemberModal } from '../components/AddMemberModal';
import { ChatMemberList } from '../components/ChatMemberList';
import { useChatRooms } from '../hooks/useChatRooms';
import { useChatMessages } from '../hooks/useChatMessages';
import { useChatHub } from '../hooks/useChatHub';
import { useChatMutations } from '../hooks/useChatMutations';

export const ChatPage = () => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [currentUserId] = useState('current-user-id'); // TODO: Get from auth context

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
    if (!confirm('Are you sure you want to remove this member?')) return;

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
    if (!confirm('Are you sure you want to leave this chat?')) return;

    try {
      await leaveRoomMutation.mutateAsync(selectedRoomId);
      setSelectedRoomId(undefined);
    } catch (err) {
      console.error('Failed to leave room:', err);
    }
  };

  const typingUserNames = Array.from(typingUsers.values());

  if (roomsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading chats...</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  return (
    <div className="flex h-full bg-white overflow-hidden">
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
              onEditMessage={(messageId) =>
                editMessageMutation.mutate({
                  messageId,
                  data: { content: 'Edited content' }, // TODO: Add edit dialog
                })
              }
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
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Select a conversation
            </h2>
            <p className="text-gray-500">
              Choose a chat from the list to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
