import type { GetMessagesParams } from '../types/chat.types';

const toNullable = (value: string | number | undefined) => value ?? null;

export const chatKeys = {
  all: () => ['chat'] as const,
  rooms: () => ['chat', 'rooms'] as const,
  messagesRoot: () => ['chat', 'messages'] as const,
  messagesByRoom: (roomId: string) => ['chat', 'messages', roomId] as const,
  messages: (roomId: string, params?: GetMessagesParams) =>
    [
      'chat',
      'messages',
      roomId,
      toNullable(params?.beforeMessageId),
      toNullable(params?.pageSize),
    ] as const,
  threadReplies: (roomId: string, parentMessageId: string) =>
    ['chat', 'thread', roomId, parentMessageId] as const,
  pinnedMessages: (roomId: string) => ['chat', 'pinned', roomId] as const,
};
