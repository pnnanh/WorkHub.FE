import { describe, expect, it } from 'vitest';
import { renderHook } from '@/test/test-utils';
import { act } from '@testing-library/react';
import { useChatPageState } from '../useChatPageState';
import type { Message } from '../../types/chat.types';

const message = (overrides?: Partial<Message>): Message => ({
  id: 'msg-1',
  roomId: 'room-1',
  senderId: 'user-1',
  content: 'Hello world',
  sentAt: new Date().toISOString(),
  isEdited: false,
  isDeleted: false,
  reactions: [],
  ...overrides,
});

describe('useChatPageState', () => {
  it('selects room and closes mobile drawers', () => {
    const { result } = renderHook(() => useChatPageState());

    act(() => {
      result.current.setIsMobileRoomsOpen(true);
      result.current.setIsMobileMembersOpen(true);
      result.current.handleSelectRoom('room-2');
    });

    expect(result.current.selectedRoomId).toBe('room-2');
    expect(result.current.isMobileRoomsOpen).toBe(false);
    expect(result.current.isMobileMembersOpen).toBe(false);
  });

  it('opens and closes edit state for valid message', () => {
    const { result } = renderHook(() => useChatPageState());

    act(() => {
      result.current.openEdit('msg-1', [message()]);
    });

    expect(result.current.editingMessageId).toBe('msg-1');
    expect(result.current.editContent).toBe('Hello world');

    act(() => {
      result.current.closeEdit();
    });

    expect(result.current.editingMessageId).toBeNull();
    expect(result.current.editContent).toBe('');
  });

  it('does not open edit state for deleted message', () => {
    const { result } = renderHook(() => useChatPageState());

    act(() => {
      result.current.openEdit('msg-1', [message({ isDeleted: true })]);
    });

    expect(result.current.editingMessageId).toBeNull();
    expect(result.current.editContent).toBe('');
  });
});