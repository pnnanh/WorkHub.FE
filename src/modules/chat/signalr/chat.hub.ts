import * as signalR from '@microsoft/signalr';
import { createHubConnection, HubPaths } from '@/core/api/signalr.config';
import type { Message } from '../types/chat.types';

export interface ChatHubCallbacks {
  onReceiveMessage?: (message: Message) => void;
  onRoomUpdated?: (roomId: string) => void;
  onMessageEdited?: (messageId: string, content: string, editedAt: string) => void;
  onMessageDeleted?: (messageId: string) => void;
  onMessagePinned?: (roomId: string, messageId: string) => void;
  onMessageUnpinned?: (roomId: string, messageId: string) => void;
  onMessagesRead?: (roomId: string, userId: string, lastReadMessageId?: string) => void;
  onRoomMuted?: (roomId: string, mutedUntil?: string) => void;
  onRoomUnmuted?: (roomId: string) => void;
  onUserTyping?: (roomId: string, userId: string, userName: string, isTyping: boolean) => void;
  onMessageReaction?: (messageId: string, userId: string, reaction: string) => void;
  onReactionAdded?: (messageId: string, userId: string, reaction: string) => void;
  onReactionRemoved?: (messageId: string, userId: string, reaction: string) => void;
  onMemberJoined?: (roomId: string, userId: string, userName: string) => void;
  onMemberLeft?: (roomId: string, userId: string) => void;
  onConnectionStateChanged?: (state: signalR.HubConnectionState) => void;
  onSendError?: (error: Error) => void;
  onDisconnected?: (error?: Error) => void;
  onMessageFailed?: (error: string, errorCode: string, temporaryId?: string) => void;
}

export class ChatHub {
  private connection: signalR.HubConnection;
  private callbacks: ChatHubCallbacks = {};
  private joinedRooms = new Set<string>();

  private resolveRoomId(payload: { roomId?: string; chatRoomId?: string }) {
    return payload.roomId ?? payload.chatRoomId;
  }

  constructor() {
    this.connection = createHubConnection(HubPaths.chat);
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    const handleReceiveMessage = (message: Message) => {
      this.callbacks.onReceiveMessage?.(message);
    };

    // Backward compatible event aliases while BE is migrating names.
    this.connection.on('ReceiveMessage', handleReceiveMessage);
    this.connection.on('NewMessage', handleReceiveMessage);

    this.connection.on('MessageEdited', (messageId: string, content: string, editedAt: string) => {
      this.callbacks.onMessageEdited?.(messageId, content, editedAt);
    });

    this.connection.on('MessageDeleted', (payload: string | { messageId: string; roomId?: string }) => {
      const messageId = typeof payload === 'string' ? payload : payload.messageId;
      this.callbacks.onMessageDeleted?.(messageId);
    });

    this.connection.on('RoomUpdated', (payload: { roomId?: string; chatRoomId?: string } | string) => {
      const roomId = typeof payload === 'string' ? payload : this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onRoomUpdated?.(roomId);
    });

    this.connection.on('MessagePinned', (payload: { messageId: string; roomId?: string; chatRoomId?: string; pinnedBy?: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMessagePinned?.(roomId, payload.messageId);
    });

    this.connection.on('MessageUnpinned', (payload: { messageId: string; roomId?: string; chatRoomId?: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMessageUnpinned?.(roomId, payload.messageId);
    });

    this.connection.on('MessagesRead', (payload: { roomId?: string; chatRoomId?: string; userId: string; lastReadMessageId?: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMessagesRead?.(roomId, payload.userId, payload.lastReadMessageId);
    });

    this.connection.on('RoomMuted', (payload: { roomId: string; mutedUntil?: string }) => {
      this.callbacks.onRoomMuted?.(payload.roomId, payload.mutedUntil);
    });

    this.connection.on('RoomUnmuted', (payload: { roomId: string }) => {
      this.callbacks.onRoomUnmuted?.(payload.roomId);
    });

    this.connection.on('UserTyping', (payloadOrRoomId: string | { userId?: string; UserId?: string; userName?: string; UserName?: string; roomId?: string; RoomId?: string }) => {
      if (typeof payloadOrRoomId === 'string') {
        // Legacy positional-arg form — not expected from current BE
        this.callbacks.onUserTyping?.(payloadOrRoomId, '', '', true);
        return;
      }

      const roomId = payloadOrRoomId.roomId ?? payloadOrRoomId.RoomId ?? '';
      const userId = payloadOrRoomId.userId ?? payloadOrRoomId.UserId ?? '';
      const userName = payloadOrRoomId.userName ?? payloadOrRoomId.UserName ?? '';
      this.callbacks.onUserTyping?.(roomId, userId, userName, true);
    });

    this.connection.on('TypingStopped', (payload: { userId?: string; UserId?: string; roomId?: string; RoomId?: string }) => {
      const roomId = payload.roomId ?? payload.RoomId ?? '';
      const userId = payload.userId ?? payload.UserId ?? '';
      this.callbacks.onUserTyping?.(roomId, userId, '', false);
    });

    this.connection.on('MessageReaction', (messageId: string, userId: string, reaction: string) => {
      this.callbacks.onMessageReaction?.(messageId, userId, reaction);
    });

    this.connection.on('ReactionAdded', (payload: { messageId: string; userId: string; reaction: string }) => {
      this.callbacks.onReactionAdded?.(payload.messageId, payload.userId, payload.reaction);
      this.callbacks.onMessageReaction?.(payload.messageId, payload.userId, payload.reaction);
    });

    this.connection.on('ReactionRemoved', (payload: { messageId: string; userId: string; reaction: string }) => {
      this.callbacks.onReactionRemoved?.(payload.messageId, payload.userId, payload.reaction);
    });

    this.connection.on('MemberJoined', (roomId: string, userId: string, userName: string) => {
      this.callbacks.onMemberJoined?.(roomId, userId, userName);
    });

    this.connection.on('MemberAdded', (payload: { roomId?: string; chatRoomId?: string; userId: string; userName: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMemberJoined?.(roomId, payload.userId, payload.userName);
    });

    // BE sends MemberLeft as a single object { roomId, userId, timestamp }
    this.connection.on('MemberLeft', (payload: { roomId?: string; chatRoomId?: string; userId: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMemberLeft?.(roomId, payload.userId);
    });

    this.connection.on('MemberRemoved', (payload: { roomId?: string; chatRoomId?: string; userId: string }) => {
      const roomId = this.resolveRoomId(payload);
      if (!roomId) return;
      this.callbacks.onMemberLeft?.(roomId, payload.userId);
    });

    this.connection.on('MessageFailed', (payload: { Error?: string; ErrorCode?: string; Code?: string; TemporaryId?: string }) => {
      const error = payload.Error ?? 'Message failed to send';
      const errorCode = payload.ErrorCode ?? payload.Code ?? 'Unknown';
      this.callbacks.onMessageFailed?.(error, errorCode, payload.TemporaryId);
    });
  }

  async start() {
    if (this.connection.state === signalR.HubConnectionState.Disconnected) {
      this.connection.onreconnected(async () => {
        this.callbacks.onConnectionStateChanged?.(signalR.HubConnectionState.Connected);
        for (const roomId of this.joinedRooms) {
          try {
            await this.connection.invoke('JoinRoom', roomId);
          } catch {
            // Re-join failed silently — will retry on next reconnect
          }
        }
      });

      this.connection.onclose((error) => {
        this.callbacks.onDisconnected?.(error ?? undefined);
        this.callbacks.onConnectionStateChanged?.(signalR.HubConnectionState.Disconnected);
      });

      this.connection.onreconnecting(() => {
        this.callbacks.onConnectionStateChanged?.(signalR.HubConnectionState.Reconnecting);
      });

      await this.connection.start();
      this.callbacks.onConnectionStateChanged?.(signalR.HubConnectionState.Connected);
    }
  }

  async stop() {
    try {
      if (this.connection.state !== signalR.HubConnectionState.Disconnected) {
        await this.connection.stop();
      }
    } catch {
      // Stop failed silently
    }
  }

  async joinRoom(roomId: string) {
    await this.connection.invoke('JoinRoom', roomId);
    this.joinedRooms.add(roomId);
  }

  async leaveRoom(roomId: string) {
    try {
      await this.connection.invoke('LeaveRoom', roomId);
    } catch {
      // Leave failed silently
    } finally {
      this.joinedRooms.delete(roomId);
    }
  }

  async sendMessage(roomId: string, content: string) {
    try {
      await this.connection.invoke('SendMessage', { roomId, content });
    } catch {
      // Legacy positional-args fallback while BE is migrating to request-object signature
      try {
        await this.connection.invoke('SendMessage', roomId, content);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        this.callbacks.onSendError?.(error);
        throw error;
      }
    }
  }

  async sendTypingIndicator(roomId: string, isTyping: boolean) {
    try {
      if (isTyping) {
        await this.connection.invoke('NotifyTyping', roomId);
        return;
      }

      await this.connection.invoke('StopTyping', roomId);
    } catch {
      try {
        if (isTyping) {
          await this.connection.invoke('StartTyping', roomId);
        } else {
          await this.connection.invoke('TypingIndicator', roomId, false);
        }
      } catch {
        // Typing indicator failed silently
      }
    }
  }

  setCallbacks(callbacks: ChatHubCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  getState() {
    return this.connection.state;
  }
}

export const chatHub = new ChatHub();
