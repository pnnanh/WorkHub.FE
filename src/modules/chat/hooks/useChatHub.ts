import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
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

// Map a raw SignalR message payload (PascalCase or camelCase) to the FE Message shape.
function normalizeMessage(raw: Record<string, unknown>): Message {
  return {
    id: (raw.id ?? raw.messageId) as string,
    roomId: (raw.roomId ?? raw.chatRoomId) as string,
    senderId: raw.senderId as string,
    senderName: raw.senderName as string | undefined,
    senderAvatar: raw.senderAvatar as string | undefined,
    content: raw.content as string,
    sentAt: (raw.sentAt ?? raw.createdAt) as string,
    isEdited: (raw.isEdited as boolean) ?? false,
    editedAt: raw.editedAt as string | undefined,
    isDeleted: (raw.isDeleted as boolean) ?? false,
    deletedAt: raw.deletedAt as string | undefined,
    parentMessageId: raw.parentMessageId as string | undefined,
    replyCount: raw.replyCount as number | undefined,
    isPinned: raw.isPinned as boolean | undefined,
    pinnedAt: raw.pinnedAt as string | undefined,
    reactions: (raw.reactions as Message['reactions']) ?? [],
  };
}

export const useChatHub = (roomId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());
  const [muteState, setMuteState] = useState<{ roomId?: string; mutedUntil?: string }>({
    roomId,
    mutedUntil: undefined,
  });

  // Per-user typing-timeout refs. When a typing event arrives we set a 4-second
  // timer; if no StopTyping arrives before it fires we clear the user ourselves.
  const typingTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const clearTypingTimer = (userId: string) => {
      const timer = typingTimers.current.get(userId);
      if (timer !== undefined) {
        clearTimeout(timer);
        typingTimers.current.delete(userId);
      }
    };

    const callbacks: ChatHubCallbacks = {
      onReceiveMessage: (message) => {
        // Normalise the payload to handle PascalCase fields broadcast by the BE.
        const normalised = normalizeMessage(message as unknown as Record<string, unknown>);
        setMessages((prev) => [...prev, normalised]);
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
        if (currentRoomId !== roomId) return;

        setTypingUsers((prev) => {
          const alreadyTyping = prev.get(userId) === userName;
          const alreadyStopped = !prev.has(userId);

          if ((isTyping && alreadyTyping) || (!isTyping && alreadyStopped)) {
            return prev;
          }

          const newMap = new Map(prev);
          if (isTyping) {
            newMap.set(userId, userName);

            // Auto-clear the typing indicator if StopTyping never arrives (BE gap).
            clearTypingTimer(userId);
            typingTimers.current.set(
              userId,
              setTimeout(() => {
                setTypingUsers((current) => {
                  if (!current.has(userId)) return current;
                  const updated = new Map(current);
                  updated.delete(userId);
                  return updated;
                });
                typingTimers.current.delete(userId);
              }, 4000)
            );
          } else {
            newMap.delete(userId);
            clearTypingTimer(userId);
          }
          return newMap;
        });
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
      // Clean up all pending typing timers on unmount
      typingTimers.current.forEach((timer) => clearTimeout(timer));
      typingTimers.current.clear();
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
