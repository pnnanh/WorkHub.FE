import { useCallback, useState } from 'react';
import type { Message } from '../types/chat.types';

export const useChatPageState = () => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isMobileRoomsOpen, setIsMobileRoomsOpen] = useState(false);
  const [isMobileMembersOpen, setIsMobileMembersOpen] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleSelectRoom = useCallback((roomId: string) => {
    setSelectedRoomId(roomId);
    setIsMobileRoomsOpen(false);
    setIsMobileMembersOpen(false);
  }, []);

  const openEdit = useCallback((messageId: string, allMessages: Message[]) => {
    const message = allMessages.find((item) => item.id === messageId);
    if (!message || message.isDeleted) return;
    setEditingMessageId(messageId);
    setEditContent(message.content);
  }, []);

  const closeEdit = useCallback(() => {
    setEditingMessageId(null);
    setEditContent('');
  }, []);

  return {
    selectedRoomId,
    setSelectedRoomId,
    isAddMemberOpen,
    setIsAddMemberOpen,
    isMobileRoomsOpen,
    setIsMobileRoomsOpen,
    isMobileMembersOpen,
    setIsMobileMembersOpen,
    editingMessageId,
    setEditingMessageId,
    editContent,
    setEditContent,
    handleSelectRoom,
    openEdit,
    closeEdit,
  };
};

export default useChatPageState;