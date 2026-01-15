import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../api/chat.api';
import type {
  CreateRoomRequest,
  SendMessageRequest,
  EditMessageRequest,
  ReactToMessageRequest,
  AddMemberRequest,
} from '../types/chat.types';

export const useChatMutations = () => {
  const queryClient = useQueryClient();

  const createRoom = useApiMutation({
    mutationFn: (data: CreateRoomRequest) => chatApi.createRoom(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  const sendMessage = useApiMutation({
    mutationFn: ({ roomId, data }: { roomId: string; data: SendMessageRequest }) =>
      chatApi.sendMessage(roomId, data),
    onSuccess: (_data, variables: { roomId: string; data: SendMessageRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', variables.roomId] });
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  const editMessage = useApiMutation({
    mutationFn: ({ messageId, data }: { messageId: string; data: EditMessageRequest }) =>
      chatApi.editMessage(messageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages'] });
    },
  });

  const deleteMessage = useApiMutation({
    mutationFn: (messageId: string) => chatApi.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages'] });
    },
  });

  const reactToMessage = useApiMutation({
    mutationFn: ({ messageId, data }: { messageId: string; data: ReactToMessageRequest }) =>
      chatApi.reactToMessage(messageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages'] });
    },
  });

  const addMember = useApiMutation({
    mutationFn: ({ roomId, data }: { roomId: string; data: AddMemberRequest }) =>
      chatApi.addMember(roomId, data),
    onSuccess: (_data, _variables: { roomId: string; data: AddMemberRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  const removeMember = useApiMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) =>
      chatApi.removeMember(roomId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  const leaveRoom = useApiMutation({
    mutationFn: (roomId: string) => chatApi.leaveRoom(roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  const markRead = useApiMutation({
    mutationFn: ({ roomId, messageId }: { roomId: string; messageId: string }) =>
      chatApi.markRead(roomId, messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });

  return {
    createRoom,
    sendMessage,
    editMessage,
    deleteMessage,
    reactToMessage,
    addMember,
    removeMember,
    leaveRoom,
    markRead,
  };
};
