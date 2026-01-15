import { request } from '@/core/api/axios.config';
import { PaginatedResponse } from '@/core/types/api.types';
import type {
  ChatRoom,
  Message,
  CreateRoomRequest,
  SendMessageRequest,
  EditMessageRequest,
  ReactToMessageRequest,
  AddMemberRequest,
  GetMessagesParams,
  SearchMessagesParams,
} from '../types/chat.types';

export const chatApi = {
  // Room management
  createRoom: (data: CreateRoomRequest) =>
    request<ChatRoom>({
      url: '/api/v1/chat/rooms',
      method: 'POST',
      data,
    }),

  getRooms: () =>
    request<ChatRoom[]>({
      url: '/api/v1/chat/rooms',
      method: 'GET',
    }),

  getRoom: (roomId: string) =>
    request<ChatRoom>({
      url: `/api/v1/chat/rooms/${roomId}`,
      method: 'GET',
    }),

  addMember: (roomId: string, data: AddMemberRequest) =>
    request<void>({
      url: `/api/v1/chat/rooms/${roomId}/members`,
      method: 'POST',
      data,
    }),

  removeMember: (roomId: string, userId: string) =>
    request<void>({
      url: `/api/v1/chat/rooms/${roomId}/members/${userId}`,
      method: 'DELETE',
    }),

  leaveRoom: (roomId: string) =>
    request<void>({
      url: `/api/v1/chat/rooms/${roomId}/leave`,
      method: 'POST',
    }),

  markRead: (roomId: string, messageId: string) =>
    request<void>({
      url: `/api/v1/chat/rooms/${roomId}/read`,
      method: 'PUT',
      data: { lastReadMessageId: messageId },
    }),

  // Message management
  sendMessage: (roomId: string, data: SendMessageRequest) =>
    request<Message>({
      url: `/api/v1/chat/rooms/${roomId}/messages`,
      method: 'POST',
      data,
    }),

  getMessages: (roomId: string, params?: GetMessagesParams) =>
    request<Message[]>({
      url: `/api/v1/chat/rooms/${roomId}/messages`,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  editMessage: (messageId: string, data: EditMessageRequest) =>
    request<Message>({
      url: `/api/v1/chat/messages/${messageId}`,
      method: 'PUT',
      data,
    }),

  deleteMessage: (messageId: string) =>
    request<void>({
      url: `/api/v1/chat/messages/${messageId}`,
      method: 'DELETE',
    }),

  reactToMessage: (messageId: string, data: ReactToMessageRequest) =>
    request<void>({
      url: `/api/v1/chat/messages/${messageId}/react`,
      method: 'POST',
      data,
    }),

  searchMessages: (roomId: string, params: SearchMessagesParams) =>
    request<PaginatedResponse<Message>>({
      url: `/api/v1/chat/rooms/${roomId}/search`,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),
};
