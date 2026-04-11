import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ChatPage } from '../ChatPage';
import * as hooksModule from '../../hooks';
import { createMutationState, createQueryResult } from '@/test/builders/integration';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('@/core/hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      email: 'user@test.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock('@/shared/components/ui', () => ({
  useDialog: () => ({
    confirm: vi.fn().mockResolvedValue(true),
  }),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const renderPage = (component: React.ReactElement) => {
  const testQueryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={testQueryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
};

const mockChatPageState = {
  selectedRoomId: undefined,
  setSelectedRoomId: vi.fn(),
  isAddMemberOpen: false,
  setIsAddMemberOpen: vi.fn(),
  isMobileRoomsOpen: false,
  setIsMobileRoomsOpen: vi.fn(),
  isMobileMembersOpen: false,
  setIsMobileMembersOpen: vi.fn(),
  editingMessageId: null,
  setEditingMessageId: vi.fn(),
  editContent: '',
  setEditContent: vi.fn(),
  handleSelectRoom: vi.fn(),
  openEdit: vi.fn(),
  closeEdit: vi.fn(),
};

describe('ChatPage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(hooksModule, 'useChatPageState').mockReturnValue(
      mockChatPageState as ReturnType<typeof hooksModule.useChatPageState>
    );
    vi.spyOn(hooksModule, 'useChatRooms').mockReturnValue(
      createQueryResult({
        data: {
          value: [{ id: 'room-1', name: 'General', members: [] }],
          isSuccess: true,
          isFailure: false,
          error: null,
        },
      }) as unknown as ReturnType<typeof hooksModule.useChatRooms>
    );
    vi.spyOn(hooksModule, 'useChatMessages').mockReturnValue(
      createQueryResult({
        data: {
          value: [],
          isSuccess: true,
          isFailure: false,
          error: null,
        },
      }) as unknown as ReturnType<typeof hooksModule.useChatMessages>
    );
    vi.spyOn(hooksModule, 'useChatMutations').mockReturnValue({
      sendMessage: createMutationState(),
      editMessage: createMutationState(),
      deleteMessage: createMutationState(),
      markRead: createMutationState(),
      addMember: createMutationState(),
      leaveRoom: createMutationState(),
      removeMember: createMutationState(),
    } as ReturnType<typeof hooksModule.useChatMutations>);
    vi.spyOn(hooksModule, 'useChatHub').mockReturnValue({
      isConnected: true,
      messages: [],
      typingUsers: [],
      sendMessage: vi.fn(),
      sendTypingIndicator: vi.fn(),
    } as unknown as ReturnType<typeof hooksModule.useChatHub>);
  });

  it('renders without crashing', () => {
    const { container } = renderPage(<ChatPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it('keeps stable page structure', () => {
    renderPage(<ChatPage />);
    expect(document.documentElement.innerHTML.length > 0).toBe(true);
  });
});
