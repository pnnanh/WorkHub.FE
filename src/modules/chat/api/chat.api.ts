import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import { PaginatedResponse } from '@/core/types/api.types';
import type {
  ChatRoom,
  Message,
  CreateRoomRequest,
  SendMessageRequest,
  EditMessageRequest,
  ReactToMessageRequest,
  AddMemberRequest,
  MuteRoomRequest,
  GetMessagesParams,
  SearchMessagesParams,
  RoomMember,
  RoomMemberRole,
} from '../types/chat.types';

export const chatApi = {
  // Room management
  createRoom: (data: CreateRoomRequest) =>
    request<ChatRoom>({
      url: API_ENDPOINTS.chat.createRoom,
      method: 'POST',
      data,
    }),

  getRooms: () =>
    request<ChatRoom[]>({
      url: API_ENDPOINTS.chat.getRooms,
      method: 'GET',
    }),

  getRoom: (roomId: string) =>
    request<ChatRoom>({
      url: API_ENDPOINTS.chat.getRoom(roomId),
      method: 'GET',
    }),

  updateRoom: (roomId: string, data: Partial<CreateRoomRequest>) =>
    request<ChatRoom>({
      url: API_ENDPOINTS.chat.updateRoom(roomId),
      method: 'PUT',
      data,
    }),

  deleteRoom: (roomId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.deleteRoom(roomId),
      method: 'DELETE',
    }),

  muteRoom: (roomId: string, muteDurationMinutes?: number) =>
    request<void>({
      url: API_ENDPOINTS.chat.muteRoom(roomId),
      method: 'POST',
      data: {
        mutedUntil:
          muteDurationMinutes != null
            ? new Date(Date.now() + muteDurationMinutes * 60 * 1000).toISOString()
            : null,
      } satisfies MuteRoomRequest,
    }),

  unmuteRoom: (roomId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.unmuteRoom(roomId),
      method: 'DELETE',
    }),

  transferCreator: (roomId: string, newCreatorId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.transferCreator(roomId),
      method: 'PUT',
      data: { newCreatorId },
    }),

  addMember: (roomId: string, data: AddMemberRequest) =>
    request<void>({
      url: API_ENDPOINTS.chat.addMember(roomId),
      method: 'POST',
      data,
    }),

  removeMember: (roomId: string, userId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.removeMember(roomId, userId),
      method: 'DELETE',
    }),

  getMembers: (roomId: string) =>
    request<RoomMember[]>({
      url: API_ENDPOINTS.chat.getMembers(roomId),
      method: 'GET',
    }),

  changeMemberRole: (roomId: string, userId: string, role: RoomMemberRole) =>
    request<void>({
      url: API_ENDPOINTS.chat.changeMemberRole(roomId, userId),
      method: 'PUT',
      data: { role },
    }),

  leaveRoom: (roomId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.leaveRoom(roomId),
      method: 'POST',
    }),

  markRead: (roomId: string, messageId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.markRead(roomId),
      method: 'PUT',
      data: { lastReadMessageId: messageId },
    }),

  // Message management
  sendMessage: (roomId: string, data: SendMessageRequest) =>
    request<Message>({
      url: API_ENDPOINTS.chat.sendMessage(roomId),
      method: 'POST',
      data,
    }),

  getMessages: (roomId: string, params?: GetMessagesParams) =>
    request<Message[]>({
      url: API_ENDPOINTS.chat.getHistory(roomId),
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  getThreadReplies: (roomId: string, parentMessageId: string) =>
    request<Message[]>({
      url: API_ENDPOINTS.chat.getThreadReplies(roomId, parentMessageId),
      method: 'GET',
    }),

  getPinnedMessages: (roomId: string) =>
    request<Message[]>({
      url: API_ENDPOINTS.chat.getPinnedMessages(roomId),
      method: 'GET',
    }),

  editMessage: (messageId: string, data: EditMessageRequest) =>
    request<void>({
      url: API_ENDPOINTS.chat.editMessage(messageId),
      method: 'PUT',
      data,
    }),

  deleteMessage: (messageId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.deleteMessage(messageId),
      method: 'DELETE',
    }),

  pinMessage: (messageId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.pinMessage(messageId),
      method: 'POST',
    }),

  unpinMessage: (messageId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.unpinMessage(messageId),
      method: 'DELETE',
    }),

  reactToMessage: (messageId: string, data: ReactToMessageRequest) =>
    request<void>({
      url: API_ENDPOINTS.chat.reactToMessage(messageId),
      method: 'POST',
      data,
    }),

  removeReaction: (messageId: string) =>
    request<void>({
      url: API_ENDPOINTS.chat.removeReaction(messageId),
      method: 'DELETE',
    }),

  searchMessages: (roomId: string, params: SearchMessagesParams) =>
    request<PaginatedResponse<Message>>({
      url: API_ENDPOINTS.chat.searchMessages(roomId),
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),
};

