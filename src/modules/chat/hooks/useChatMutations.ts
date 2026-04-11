import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../api/chat.api';
import { chatKeys } from '../api/queryKeys';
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
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const sendMessage = useApiMutation({
    mutationFn: ({ roomId, data }: { roomId: string; data: SendMessageRequest }) =>
      chatApi.sendMessage(roomId, data),
    onSuccess: (result, variables: { roomId: string; data: SendMessageRequest }) => {
      void result;
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesByRoom(variables.roomId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const editMessage = useApiMutation({
    mutationFn: ({ messageId, data }: { messageId: string; data: EditMessageRequest }) =>
      chatApi.editMessage(messageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesRoot() });
    },
  });

  const deleteMessage = useApiMutation({
    mutationFn: (messageId: string) => chatApi.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesRoot() });
    },
  });

  const reactToMessage = useApiMutation({
    mutationFn: ({ messageId, data }: { messageId: string; data: ReactToMessageRequest }) =>
      chatApi.reactToMessage(messageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesRoot() });
    },
  });

  const addMember = useApiMutation({
    mutationFn: ({ roomId, data }: { roomId: string; data: AddMemberRequest }) =>
      chatApi.addMember(roomId, data),
    onSuccess: (result) => {
      void result;
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const removeMember = useApiMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) =>
      chatApi.removeMember(roomId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const leaveRoom = useApiMutation({
    mutationFn: (roomId: string) => chatApi.leaveRoom(roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const markRead = useApiMutation({
    mutationFn: ({ roomId, messageId }: { roomId: string; messageId: string }) =>
      chatApi.markRead(roomId, messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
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
