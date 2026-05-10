import { useEffect, useState, useCallback, useMemo } from 'react';
import { chatHub, type ChatHubCallbacks } from '../signalr/chat.hub';
import type { Message } from '../types/chat.types';

const updateMessageById = (
  messages: Message[],
  messageId: string,
  updater: (message: Message) => Message
): Message[] => {
  const messageIndex = messages.findIndex((message) => message.id === messageId);
  if (messageIndex === -1) {
    return messages;
  }

  const updatedMessages = [...messages];
  updatedMessages[messageIndex] = updater(updatedMessages[messageIndex]);
  return updatedMessages;
};

export const useChatHub = (roomId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());
  const [muteState, setMuteState] = useState<{ roomId?: string; mutedUntil?: string }>({
    roomId,
    mutedUntil: undefined,
  });

  useEffect(() => {
    const callbacks: ChatHubCallbacks = {
      onReceiveMessage: (message) => {
        setMessages((prev) => [...prev, message]);
      },
      onMessageEdited: (messageId, content, editedAt) => {
        setMessages((prev) =>
          updateMessageById(prev, messageId, (message) => ({
            ...message,
            content,
            isEdited: true,
            editedAt,
          }))
        );
      },
      onMessageDeleted: (messageId) => {
        setMessages((prev) =>
          updateMessageById(prev, messageId, (message) => ({
            ...message,
            isDeleted: true,
            content: 'This message was deleted',
          }))
        );
      },
      onMessagePinned: (currentRoomId, messageId) => {
        if (currentRoomId !== roomId) return;

        setMessages((prev) =>
          updateMessageById(prev, messageId, (message) => ({
            ...message,
            isPinned: true,
            pinnedAt: message.pinnedAt ?? new Date().toISOString(),
          }))
        );
      },
      onMessageUnpinned: (currentRoomId, messageId) => {
        if (currentRoomId !== roomId) return;

        setMessages((prev) =>
          updateMessageById(prev, messageId, (message) => ({
            ...message,
            isPinned: false,
            pinnedAt: undefined,
          }))
        );
      },
      onRoomMuted: (currentRoomId, mutedUntilValue) => {
        if (currentRoomId !== roomId) return;
        setMuteState({
          roomId: currentRoomId,
          mutedUntil: mutedUntilValue ?? new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        });
      },
      onRoomUnmuted: (currentRoomId) => {
        if (currentRoomId !== roomId) return;
        setMuteState({ roomId: currentRoomId, mutedUntil: undefined });
      },
      onUserTyping: (currentRoomId, userId, userName, isTyping) => {
        if (currentRoomId === roomId) {
          setTypingUsers((prev) => {
            const alreadyTyping = prev.get(userId) === userName;
            const alreadyStopped = !prev.has(userId);

            if ((isTyping && alreadyTyping) || (!isTyping && alreadyStopped)) {
              return prev;
            }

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
      } catch {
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

  const typingUserNames = useMemo(() => Array.from(typingUsers.values()), [typingUsers]);
  const mutedUntil = useMemo(() => {
    if (!roomId || muteState.roomId !== roomId) {
      return undefined;
    }
    return muteState.mutedUntil;
  }, [muteState, roomId]);

  return {
    isConnected,
    messages,
    mutedUntil,
    typingUsers: typingUserNames,
    sendMessage,
    sendTypingIndicator,
  };
};
