import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/types/api.types';
import { chatApi } from '../api/chat.api';
import { chatKeys } from '../api/queryKeys';
import type {
  CreateRoomRequest,
  SendMessageRequest,
  EditMessageRequest,
  ReactToMessageRequest,
  AddMemberRequest,
  Message,
} from '../types/chat.types';

export const useChatMutations = () => {
  const queryClient = useQueryClient();

  const updateMessagePinnedState = (
    previous: ApiResponse<Message[]> | undefined,
    messageId: string,
    isPinned: boolean,
    pinnedAt?: string
  ): ApiResponse<Message[]> | undefined => {
    if (!previous?.value) return previous;

    return {
      ...previous,
      value: previous.value.map((message) =>
        message.id === messageId
          ? {
              ...message,
              isPinned,
              pinnedAt: isPinned ? (pinnedAt ?? message.pinnedAt ?? new Date().toISOString()) : undefined,
            }
          : message
      ),
    };
  };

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

  const deleteRoom = useApiMutation({
    mutationFn: (roomId: string) => chatApi.deleteRoom(roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesRoot() });
    },
  });

  const muteRoom = useApiMutation({
    mutationFn: ({ roomId, muteDurationMinutes }: { roomId: string; muteDurationMinutes?: number }) =>
      chatApi.muteRoom(roomId, muteDurationMinutes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });

  const unmuteRoom = useApiMutation({
    mutationFn: (roomId: string) => chatApi.unmuteRoom(roomId),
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

  const pinMessage = useApiMutation({
    mutationFn: ({ messageId }: { roomId: string; messageId: string }) =>
      chatApi.pinMessage(messageId),
    onMutate: async (variables: { roomId: string; messageId: string }) => {
      await queryClient.cancelQueries({ queryKey: chatKeys.messagesByRoom(variables.roomId) });
      await queryClient.cancelQueries({ queryKey: chatKeys.pinnedMessages(variables.roomId) });

      const previousMessages = queryClient.getQueriesData<ApiResponse<Message[]>>({
        queryKey: chatKeys.messagesByRoom(variables.roomId),
      });
      const previousPinned = queryClient.getQueryData<ApiResponse<Message[]>>(
        chatKeys.pinnedMessages(variables.roomId)
      );

      const optimisticPinnedAt = new Date().toISOString();

      queryClient.setQueriesData<ApiResponse<Message[]>>(
        { queryKey: chatKeys.messagesByRoom(variables.roomId) },
        (current) => updateMessagePinnedState(current, variables.messageId, true, optimisticPinnedAt)
      );

      const pinnedCandidate = previousMessages
        .flatMap(([, data]) => data?.value ?? [])
        .find((message) => message.id === variables.messageId);

      if (pinnedCandidate) {
        queryClient.setQueryData<ApiResponse<Message[]>>(chatKeys.pinnedMessages(variables.roomId), (current) => {
          if (!current?.value) return current;
          const existing = current.value.some((message) => message.id === variables.messageId);
          if (existing) return current;

          return {
            ...current,
            value: [
              {
                ...pinnedCandidate,
                isPinned: true,
                pinnedAt: pinnedCandidate.pinnedAt ?? optimisticPinnedAt,
              },
              ...current.value,
            ],
          };
        });
      }

      return { previousMessages, previousPinned };
    },
    onError: (_error, variables, context) => {
      context?.previousMessages.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      queryClient.setQueryData(chatKeys.pinnedMessages(variables.roomId), context?.previousPinned);
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesByRoom(variables.roomId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.pinnedMessages(variables.roomId) });
    },
  });

  const unpinMessage = useApiMutation({
    mutationFn: ({ messageId }: { roomId: string; messageId: string }) =>
      chatApi.unpinMessage(messageId),
    onMutate: async (variables: { roomId: string; messageId: string }) => {
      await queryClient.cancelQueries({ queryKey: chatKeys.messagesByRoom(variables.roomId) });
      await queryClient.cancelQueries({ queryKey: chatKeys.pinnedMessages(variables.roomId) });

      const previousMessages = queryClient.getQueriesData<ApiResponse<Message[]>>({
        queryKey: chatKeys.messagesByRoom(variables.roomId),
      });
      const previousPinned = queryClient.getQueryData<ApiResponse<Message[]>>(
        chatKeys.pinnedMessages(variables.roomId)
      );

      queryClient.setQueriesData<ApiResponse<Message[]>>(
        { queryKey: chatKeys.messagesByRoom(variables.roomId) },
        (current) => updateMessagePinnedState(current, variables.messageId, false)
      );

      queryClient.setQueryData<ApiResponse<Message[]>>(chatKeys.pinnedMessages(variables.roomId), (current) => {
        if (!current?.value) return current;
        return {
          ...current,
          value: current.value.filter((message) => message.id !== variables.messageId),
        };
      });

      return { previousMessages, previousPinned };
    },
    onError: (_error, variables, context) => {
      context?.previousMessages.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      queryClient.setQueryData(chatKeys.pinnedMessages(variables.roomId), context?.previousPinned);
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messagesByRoom(variables.roomId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.pinnedMessages(variables.roomId) });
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
    deleteRoom,
    muteRoom,
    unmuteRoom,
    markRead,
    pinMessage,
    unpinMessage,
  };
};
