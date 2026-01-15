import * as signalR from '@microsoft/signalr';
import { createHubConnection, HubPaths } from '@/core/api/signalr.config';
import type { Message } from '../types/chat.types';

export interface ChatHubCallbacks {
  onReceiveMessage?: (message: Message) => void;
  onMessageEdited?: (messageId: string, content: string, editedAt: string) => void;
  onMessageDeleted?: (messageId: string) => void;
  onUserTyping?: (roomId: string, userId: string, userName: string, isTyping: boolean) => void;
  onMessageReaction?: (messageId: string, userId: string, reaction: string) => void;
  onMemberJoined?: (roomId: string, userId: string, userName: string) => void;
  onMemberLeft?: (roomId: string, userId: string) => void;
}

export class ChatHub {
  private connection: signalR.HubConnection;
  private callbacks: ChatHubCallbacks = {};

  constructor() {
    this.connection = createHubConnection(HubPaths.chat);
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.connection.on('ReceiveMessage', (message: Message) => {
      this.callbacks.onReceiveMessage?.(message);
    });

    this.connection.on('MessageEdited', (messageId: string, content: string, editedAt: string) => {
      this.callbacks.onMessageEdited?.(messageId, content, editedAt);
    });

    this.connection.on('MessageDeleted', (messageId: string) => {
      this.callbacks.onMessageDeleted?.(messageId);
    });

    this.connection.on('UserTyping', (roomId: string, userId: string, userName: string, isTyping: boolean) => {
      this.callbacks.onUserTyping?.(roomId, userId, userName, isTyping);
    });

    this.connection.on('MessageReaction', (messageId: string, userId: string, reaction: string) => {
      this.callbacks.onMessageReaction?.(messageId, userId, reaction);
    });

    this.connection.on('MemberJoined', (roomId: string, userId: string, userName: string) => {
      this.callbacks.onMemberJoined?.(roomId, userId, userName);
    });

    this.connection.on('MemberLeft', (roomId: string, userId: string) => {
      this.callbacks.onMemberLeft?.(roomId, userId);
    });
  }

  async start() {
    try {
      if (this.connection.state === signalR.HubConnectionState.Disconnected) {
        await this.connection.start();
        console.log('Chat Hub connected');
      }
    } catch (error) {
      console.error('Error starting Chat Hub:', error);
      throw error;
    }
  }

  async stop() {
    try {
      if (this.connection.state !== signalR.HubConnectionState.Disconnected) {
        await this.connection.stop();
        console.log('Chat Hub disconnected');
      }
    } catch (error) {
      console.error('Error stopping Chat Hub:', error);
    }
  }

  async joinRoom(roomId: string) {
    try {
      await this.connection.invoke('JoinRoom', roomId);
    } catch (error) {
      console.error('Error joining room:', error);
    }
  }

  async leaveRoom(roomId: string) {
    try {
      await this.connection.invoke('LeaveRoom', roomId);
    } catch (error) {
      console.error('Error leaving room:', error);
    }
  }

  async sendMessage(roomId: string, content: string) {
    try {
      await this.connection.invoke('SendMessage', roomId, content);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async sendTypingIndicator(roomId: string, isTyping: boolean) {
    try {
      await this.connection.invoke('TypingIndicator', roomId, isTyping);
    } catch (error) {
      console.error('Error sending typing indicator:', error);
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
