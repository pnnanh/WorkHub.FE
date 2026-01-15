import { useEffect, useState, useCallback } from 'react';
import { chatHub, type ChatHubCallbacks } from '../signalr/chat.hub';
import type { Message } from '../types/chat.types';

export const useChatHub = (roomId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const callbacks: ChatHubCallbacks = {
      onReceiveMessage: (message) => {
        setMessages((prev) => [...prev, message]);
      },
      onMessageEdited: (messageId, content, editedAt) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId
              ? { ...msg, content, isEdited: true, editedAt }
              : msg
          )
        );
      },
      onMessageDeleted: (messageId) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId
              ? { ...msg, isDeleted: true, content: 'This message was deleted' }
              : msg
          )
        );
      },
      onUserTyping: (currentRoomId, userId, userName, isTyping) => {
        if (currentRoomId === roomId) {
          setTypingUsers((prev) => {
            const newMap = new Map(prev);
            if (isTyping) {
              newMap.set(userId, userName);
            } else {
              newMap.delete(userId);
            }
            return newMap;
          });
        }
      },
    };

    chatHub.setCallbacks(callbacks);

    const startConnection = async () => {
      try {
        await chatHub.start();
        setIsConnected(true);

        if (roomId) {
          await chatHub.joinRoom(roomId);
        }
      } catch (error) {
        console.error('Failed to start chat hub:', error);
        setIsConnected(false);
      }
    };

    startConnection();

    return () => {
      if (roomId) {
        chatHub.leaveRoom(roomId);
      }
    };
  }, [roomId]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (roomId && isConnected) {
        await chatHub.sendMessage(roomId, content);
      }
    },
    [roomId, isConnected]
  );

  const sendTypingIndicator = useCallback(
    async (isTyping: boolean) => {
      if (roomId && isConnected) {
        await chatHub.sendTypingIndicator(roomId, isTyping);
      }
    },
    [roomId, isConnected]
  );

  return {
    isConnected,
    messages,
    typingUsers: Array.from(typingUsers.values()),
    sendMessage,
    sendTypingIndicator,
  };
};
