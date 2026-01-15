import { useState, useEffect } from 'react';
import { ChatList } from '../components/ChatList';
import { ChatWindow } from '../components/ChatWindow';
import { ChannelList } from '../components/ChannelList';
import { useChatRooms } from '../hooks/useChatRooms';
import { useChatMessages } from '../hooks/useChatMessages';
import { useChatHub } from '../hooks/useChatHub';
import { useChatMutations } from '../hooks/useChatMutations';

export const ChatPage = () => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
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

  const typingUserNames = Array.from(typingUsers.values());

  if (roomsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Loading chats...</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  return (
    <div className="flex h-screen bg-white">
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
        />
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
