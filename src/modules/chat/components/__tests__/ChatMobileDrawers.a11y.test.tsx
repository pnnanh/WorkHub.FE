import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ChatMobileMembersDrawer } from '../ChatMobileMembersDrawer';
import { ChatMobileRoomsDrawer } from '../ChatMobileRoomsDrawer';
import { ChatRoomType, RoomMemberRole, type ChatRoom } from '../../types/chat.types';

const roomFixture: ChatRoom = {
  id: 'room-1',
  name: 'General',
  type: ChatRoomType.Group,
  creatorId: 'user-1',
  createdAt: new Date().toISOString(),
  members: [
    {
      id: 'member-1',
      roomId: 'room-1',
      userId: 'user-1',
      userName: 'Alice',
      role: RoomMemberRole.Creator,
      joinedAt: new Date().toISOString(),
    },
    {
      id: 'member-2',
      roomId: 'room-1',
      userId: 'user-2',
      userName: 'Bob',
      role: RoomMemberRole.Member,
      joinedAt: new Date().toISOString(),
    },
  ],
};

describe('Chat mobile drawers accessibility', () => {
  it('rooms drawer exposes dialog semantics, auto-focuses, and closes on escape', async () => {
    const onClose = vi.fn();

    render(
      <ChatMobileRoomsDrawer
        isOpen
        rooms={[roomFixture]}
        selectedRoomId={roomFixture.id}
        onClose={onClose}
        onSelectRoom={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const buttons = within(dialog).getAllByRole('button');
    await waitFor(() => expect(buttons[0]).toHaveFocus());

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('members drawer exposes dialog semantics, auto-focuses, and closes on escape', async () => {
    const onClose = vi.fn();

    render(
      <ChatMobileMembersDrawer
        isOpen
        room={roomFixture}
        currentUserId="user-2"
        onClose={onClose}
        onRemoveMember={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const buttons = within(dialog).getAllByRole('button');
    await waitFor(() => expect(buttons[0]).toHaveFocus());

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
