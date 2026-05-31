import { useEffect, useState, useCallback, useMemo, useReducer, useRef } from 'react';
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
    id: (raw.id ?? raw.messageId ?? raw.MessageId) as string,
    roomId: (raw.roomId ?? raw.chatRoomId ?? raw.RoomId) as string,
    senderId: (raw.senderId ?? raw.SenderId ?? '') as string,
    senderName: (raw.senderName ?? raw.SenderName) as string | undefined,
    senderAvatar: (raw.senderAvatar ?? raw.SenderAvatar) as string | undefined,
    content: (raw.content ?? raw.Content ?? '') as string,
    sentAt: (raw.sentAt ?? raw.createdAt ?? raw.SentAt ?? raw.CreatedAt) as string,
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

type RoomState = { messages: Message[]; typingUsers: Map<string, string> };
type RoomAction =
  | { type: 'ROOM_CHANGED' }
  | { type: 'MESSAGE_RECEIVED'; message: Message }
  | { type: 'MESSAGE_UPDATED'; messageId: string; updater: (m: Message) => Message }
  | { type: 'USER_TYPING'; userId: string; userName: string; isTyping: boolean };

const INITIAL_ROOM_STATE: RoomState = { messages: [], typingUsers: new Map() };

function roomReducer(state: RoomState, action: RoomAction): RoomState {
  switch (action.type) {
    case 'ROOM_CHANGED':
      return INITIAL_ROOM_STATE;
    case 'MESSAGE_RECEIVED':
      return { ...state, messages: [...state.messages, action.message] };
    case 'MESSAGE_UPDATED':
      return { ...state, messages: updateMessageById(state.messages, action.messageId, action.updater) };
    case 'USER_TYPING': {
      const alreadyTyping = state.typingUsers.get(action.userId) === action.userName;
      const alreadyStopped = !state.typingUsers.has(action.userId);
      if ((action.isTyping && alreadyTyping) || (!action.isTyping && alreadyStopped)) {
        return state;
      }
      const newMap = new Map(state.typingUsers);
      if (action.isTyping) {
        newMap.set(action.userId, action.userName);
      } else {
        newMap.delete(action.userId);
      }
      return { ...state, typingUsers: newMap };
    }
    default:
      return state;
  }
}

export const useChatHub = (roomId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [{ messages, typingUsers }, dispatch] = useReducer(roomReducer, INITIAL_ROOM_STATE);
  const [muteState, setMuteState] = useState<{ roomId?: string; mutedUntil?: string }>({
    roomId,
    mutedUntil: undefined,
  });

  // Per-user typing-timeout refs. When a typing event arrives we set a 4-second
  // timer; if no StopTyping arrives before it fires we clear the user ourselves.
  const typingTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    // Reset real-time state whenever the active room changes to prevent
    // messages and typing indicators from a previous room bleeding into the new one.
    dispatch({ type: 'ROOM_CHANGED' });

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
        dispatch({ type: 'MESSAGE_RECEIVED', message: normalised });
      },
      onMessageEdited: (messageId, content, editedAt) => {
        dispatch({
          type: 'MESSAGE_UPDATED',
          messageId,
          updater: (message) => ({ ...message, content, isEdited: true, editedAt }),
        });
      },
      onMessageDeleted: (messageId) => {
        dispatch({
          type: 'MESSAGE_UPDATED',
          messageId,
          updater: (message) => ({ ...message, isDeleted: true, content: 'This message was deleted' }),
        });
      },
      onMessagePinned: (currentRoomId, messageId) => {
        if (currentRoomId !== roomId) return;
        dispatch({
          type: 'MESSAGE_UPDATED',
          messageId,
          updater: (message) => ({
            ...message,
            isPinned: true,
            pinnedAt: message.pinnedAt ?? new Date().toISOString(),
          }),
        });
      },
      onMessageUnpinned: (currentRoomId, messageId) => {
        if (currentRoomId !== roomId) return;
        dispatch({
          type: 'MESSAGE_UPDATED',
          messageId,
          updater: (message) => ({ ...message, isPinned: false, pinnedAt: undefined }),
        });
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

        dispatch({ type: 'USER_TYPING', userId, userName, isTyping });

        if (isTyping) {
          // Auto-clear the typing indicator if StopTyping never arrives (BE gap).
          clearTypingTimer(userId);
          typingTimers.current.set(
            userId,
            setTimeout(() => {
              dispatch({ type: 'USER_TYPING', userId, userName, isTyping: false });
              typingTimers.current.delete(userId);
            }, 4000)
          );
        } else {
          clearTypingTimer(userId);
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

    // Snapshot current timers map for cleanup to avoid ref.current access in cleanup.
    const timers = typingTimers.current;

    return () => {
      if (roomId) {
        chatHub.leaveRoom(roomId);
      }
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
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
