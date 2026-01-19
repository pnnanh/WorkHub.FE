import { http, HttpResponse } from 'msw';
import {
  type ChatRoom,
  type Message,
  type CreateRoomRequest,
  type SendMessageRequest,
  ChatRoomType,
  RoomMemberRole,
  type RoomMember,
} from '@/modules/chat/types/chat.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockMessages: Record<string, Message[]> = {
  'room-1': [
    {
      id: 'msg-1',
      roomId: 'room-1',
      senderId: 'user-1',
      content: 'Hello everyone!',
      sentAt: new Date('2024-03-10T15:00:00').toISOString(),
      isEdited: false,
      isDeleted: false,
      reactions: [],
    },
    {
      id: 'msg-2',
      roomId: 'room-1',
      senderId: 'user-2',
      content: 'Hi there!',
      sentAt: new Date('2024-03-10T15:30:00').toISOString(),
      isEdited: false,
      isDeleted: false,
      reactions: [],
    },
  ],
  'room-2': [
    {
      id: 'msg-3',
      roomId: 'room-2',
      senderId: 'user-1',
      content: 'Hey Jane, can we discuss the project?',
      sentAt: new Date('2024-03-12T10:00:00').toISOString(),
      isEdited: false,
      isDeleted: false,
      reactions: [],
    },
    {
      id: 'msg-4',
      roomId: 'room-2',
      senderId: 'user-2',
      content: 'Sure! Let me know when you are free.',
      sentAt: new Date('2024-03-12T10:15:00').toISOString(),
      isEdited: false,
      isDeleted: false,
      reactions: [],
    },
  ],
};

const mockRooms: ChatRoom[] = [
  {
    id: 'room-1',
    name: 'General Discussion',
    type: ChatRoomType.Group,
    creatorId: 'user-1',
    createdAt: new Date('2024-02-01').toISOString(),
    members: [
      {
        id: 'room-1-member-1',
        roomId: 'room-1',
        userId: 'user-1',
        role: RoomMemberRole.Creator,
        joinedAt: new Date('2024-02-01').toISOString(),
      },
      {
        id: 'room-1-member-2',
        roomId: 'room-1',
        userId: 'user-2',
        role: RoomMemberRole.Member,
        joinedAt: new Date('2024-02-01').toISOString(),
      },
      {
        id: 'room-1-member-3',
        roomId: 'room-1',
        userId: 'user-3',
        role: RoomMemberRole.Member,
        joinedAt: new Date('2024-02-02').toISOString(),
      },
    ],
    lastMessage: mockMessages['room-1'][1],
    unreadCount: 0,
  },
  {
    id: 'room-2',
    name: 'John & Jane',
    type: ChatRoomType.Direct,
    creatorId: 'user-1',
    createdAt: new Date('2024-02-15').toISOString(),
    members: [
      {
        id: 'room-2-member-1',
        roomId: 'room-2',
        userId: 'user-1',
        role: RoomMemberRole.Creator,
        joinedAt: new Date('2024-02-15').toISOString(),
      },
      {
        id: 'room-2-member-2',
        roomId: 'room-2',
        userId: 'user-2',
        role: RoomMemberRole.Member,
        joinedAt: new Date('2024-02-15').toISOString(),
      },
    ],
    lastMessage: mockMessages['room-2'][1],
    unreadCount: 0,
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findRoomIndex = (id: string) => mockRooms.findIndex((room) => room.id === id);

const getRoomMembers = (memberIds: string[], roomId: string): RoomMember[] => {
  return memberIds.map((userId, index) => ({
    id: `${roomId}-member-${index + 1}`,
    roomId,
    userId,
    role: index === 0 ? RoomMemberRole.Creator : RoomMemberRole.Member,
    joinedAt: new Date().toISOString(),
  }));
};

export const chatHandlers = [
  http.get(`${API_PREFIX}/chat/rooms`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const typeParam = url.searchParams.get('type');

    let filteredRooms = [...mockRooms];

    if (typeParam !== null) {
      const typeValue = Number(typeParam);
      if (!Number.isNaN(typeValue)) {
        filteredRooms = filteredRooms.filter((room) => room.type === typeValue);
      }
    }

    const items = paginate(filteredRooms, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredRooms.length));
  }),

  http.get(`${API_PREFIX}/chat/rooms/:id`, ({ params }) => {
    const room = mockRooms.find((r) => r.id === params.id);

    if (!room) {
      return HttpResponse.json(createErrorResponse('Room not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<ChatRoom>(room));
  }),

  http.post(`${API_PREFIX}/chat/rooms`, async ({ request }) => {
    const body = (await request.json()) as CreateRoomRequest;
    const roomId = `room-${Date.now()}`;
    const members = getRoomMembers(body.memberIds ?? ['user-1'], roomId);

    const newRoom: ChatRoom = {
      id: roomId,
      name: body.name ?? 'New Room',
      type: body.type ?? ChatRoomType.Group,
      creatorId: members[0].userId,
      createdAt: new Date().toISOString(),
      members,
      lastMessage: undefined,
      unreadCount: 0,
    };

    mockRooms.push(newRoom);
    mockMessages[roomId] = [];

    return HttpResponse.json(createSuccessResponse<ChatRoom>(newRoom), { status: 201 });
  }),

  http.delete(`${API_PREFIX}/chat/rooms/:id`, ({ params }) => {
    const roomIndex = findRoomIndex(params.id as string);

    if (roomIndex === -1) {
      return HttpResponse.json(createErrorResponse('Room not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockRooms.splice(roomIndex, 1);
    delete mockMessages[params.id as string];

    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.get(`${API_PREFIX}/chat/rooms/:roomId/messages`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const messages = mockMessages[params.roomId as string] ?? [];
    const items = paginate(messages, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, messages.length));
  }),

  http.post(`${API_PREFIX}/chat/rooms/:roomId/messages`, async ({ params, request }) => {
    const body = (await request.json()) as SendMessageRequest;
    const roomId = params.roomId as string;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      roomId,
      senderId: 'user-1',
      content: body.content,
      sentAt: new Date().toISOString(),
      isEdited: false,
      isDeleted: false,
      reactions: [],
    };

    if (!mockMessages[roomId]) {
      mockMessages[roomId] = [];
    }

    mockMessages[roomId].push(newMessage);

    const roomIndex = findRoomIndex(roomId);
    if (roomIndex !== -1) {
      mockRooms[roomIndex] = {
        ...mockRooms[roomIndex],
        lastMessage: newMessage,
      };
    }

    return HttpResponse.json(createSuccessResponse<Message>(newMessage), { status: 201 });
  }),

  http.put(`${API_PREFIX}/chat/rooms/:roomId/messages/:messageId`, async ({ params, request }) => {
    const body = (await request.json()) as { content: string };
    const { roomId, messageId } = params as { [key: string]: string };
    const messages = mockMessages[roomId];

    if (!messages) {
      return HttpResponse.json(createErrorResponse('Room not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const message = messages.find((m) => m.id === messageId);

    if (!message) {
      return HttpResponse.json(createErrorResponse('Message not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    message.content = body.content;
    message.isEdited = true;
    message.editedAt = new Date().toISOString();

    return HttpResponse.json(createSuccessResponse<Message>(message));
  }),

  http.delete(`${API_PREFIX}/chat/rooms/:roomId/messages/:messageId`, ({ params }) => {
    const { roomId, messageId } = params as { [key: string]: string };
    const messages = mockMessages[roomId];

    if (!messages) {
      return HttpResponse.json(createErrorResponse('Room not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const message = messages.find((m) => m.id === messageId);

    if (!message) {
      return HttpResponse.json(createErrorResponse('Message not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    message.isDeleted = true;
    message.deletedAt = new Date().toISOString();

    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.post(`${API_PREFIX}/chat/rooms/:roomId/typing`, async ({ request }) => {
    const body = (await request.json()) as { isTyping: boolean };
    void body;
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),
];
