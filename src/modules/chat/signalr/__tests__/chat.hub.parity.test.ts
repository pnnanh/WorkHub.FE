import { beforeEach, describe, expect, it, vi } from 'vitest';

const { handlers, mockConnection } = vi.hoisted(() => {
  const eventHandlers = new Map<string, (...args: unknown[]) => void>();
  return {
    handlers: eventHandlers,
    mockConnection: {
      state: 'Connected',
      on: vi.fn((event: string, callback: (...args: unknown[]) => void) => {
        eventHandlers.set(event, callback);
      }),
      invoke: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    },
  };
});

vi.mock('@/core/api/signalr.config', () => ({
  createHubConnection: vi.fn(() => mockConnection),
  HubPaths: { chat: '/hubs/chat' },
}));

vi.mock('@microsoft/signalr', () => ({
  HubConnectionState: {
    Disconnected: 'Disconnected',
    Connected: 'Connected',
  },
}));

import { ChatHub } from '../chat.hub';

describe('ChatHub parity', () => {
  beforeEach(() => {
    handlers.clear();
    vi.clearAllMocks();
  });

  it('normalizes MessagePinned payload using chatRoomId', () => {
    const hub = new ChatHub();
    const onMessagePinned = vi.fn();
    hub.setCallbacks({ onMessagePinned });

    handlers.get('MessagePinned')?.({ chatRoomId: 'room-1', messageId: 'msg-1' });

    expect(onMessagePinned).toHaveBeenCalledWith('room-1', 'msg-1');
  });

  it('supports MemberAdded alias payload', () => {
    const hub = new ChatHub();
    const onMemberJoined = vi.fn();
    hub.setCallbacks({ onMemberJoined });

    handlers.get('MemberAdded')?.({ chatRoomId: 'room-1', userId: 'user-2', userName: 'Alice' });

    expect(onMemberJoined).toHaveBeenCalledWith('room-1', 'user-2', 'Alice');
  });

  it('invokes SendMessage with request object first', async () => {
    const hub = new ChatHub();
    await hub.sendMessage('room-1', 'hello');

    expect(mockConnection.invoke).toHaveBeenCalledWith('SendMessage', { roomId: 'room-1', content: 'hello' });
  });

  it('falls back to legacy SendMessage signature', async () => {
    mockConnection.invoke
      .mockRejectedValueOnce(new Error('new-signature-failed'))
      .mockResolvedValueOnce(undefined);

    const hub = new ChatHub();
    await hub.sendMessage('room-1', 'hello');

    expect(mockConnection.invoke).toHaveBeenNthCalledWith(1, 'SendMessage', {
      roomId: 'room-1',
      content: 'hello',
    });
    expect(mockConnection.invoke).toHaveBeenNthCalledWith(2, 'SendMessage', 'room-1', 'hello');
  });

  it('uses NotifyTyping for typing=true', async () => {
    const hub = new ChatHub();
    await hub.sendTypingIndicator('room-1', true);

    expect(mockConnection.invoke).toHaveBeenCalledWith('NotifyTyping', 'room-1');
  });

  it('handles RoomUpdated with chatRoomId payload', () => {
    const hub = new ChatHub();
    const onRoomUpdated = vi.fn();
    hub.setCallbacks({ onRoomUpdated });

    handlers.get('RoomUpdated')?.({ chatRoomId: 'room-1' });

    expect(onRoomUpdated).toHaveBeenCalledWith('room-1');
  });

  it('handles ReactionAdded event payload', () => {
    const hub = new ChatHub();
    const onReactionAdded = vi.fn();
    const onMessageReaction = vi.fn();
    hub.setCallbacks({ onReactionAdded, onMessageReaction });

    handlers.get('ReactionAdded')?.({ messageId: 'msg-1', userId: 'user-1', reaction: 'thumbs-up' });

    expect(onReactionAdded).toHaveBeenCalledWith('msg-1', 'user-1', 'thumbs-up');
    expect(onMessageReaction).toHaveBeenCalledWith('msg-1', 'user-1', 'thumbs-up');
  });
});
