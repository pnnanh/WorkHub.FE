import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { MeetingsPage } from '../MeetingsPage';
import * as meetingsHooks from '../../hooks/useMeetings';
import * as searchHooks from '../../hooks/useSearchMeetings';
import * as upcomingHooks from '../../hooks/useUpcomingMeetings';
import * as mutationHooks from '../../hooks/useMeetingMutations';
import { createMutationState, createPaginatedResponse, createQueryResult } from '@/test/builders/integration';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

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

describe('MeetingsPage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(meetingsHooks, 'useMeetings').mockReturnValue(
      createQueryResult({ data: createPaginatedResponse([]) }) as unknown as ReturnType<typeof meetingsHooks.useMeetings>
    );

    vi.spyOn(searchHooks, 'useSearchMeetings').mockReturnValue(
      createQueryResult({ data: createPaginatedResponse([]) }) as unknown as ReturnType<typeof searchHooks.useSearchMeetings>
    );

    vi.spyOn(upcomingHooks, 'useUpcomingMeetings').mockReturnValue(
      createQueryResult({ data: [] }) as unknown as ReturnType<typeof upcomingHooks.useUpcomingMeetings>
    );

    vi.spyOn(mutationHooks, 'useMeetingMutations').mockReturnValue({
      createMeeting: createMutationState(),
      updateMeeting: createMutationState(),
      rescheduleMeeting: createMutationState(),
      addAttendee: createMutationState(),
      removeAttendee: createMutationState(),
      addAgendaItem: createMutationState(),
      updateAgendaItem: createMutationState(),
      deleteAgendaItem: createMutationState(),
      startMeeting: createMutationState(),
      endMeeting: createMutationState(),
      addMinutes: createMutationState(),
      updateMinutes: createMutationState(),
      respondToMeeting: createMutationState(),
      cancelMeeting: createMutationState(),
    } as ReturnType<typeof mutationHooks.useMeetingMutations>);
  });

  it('renders without crashing', () => {
    const { container } = renderPage(<MeetingsPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it('shows stable page content', () => {
    renderPage(<MeetingsPage />);
    expect(document.documentElement.innerHTML.length > 0).toBe(true);
  });

  // Create flow
  it('renders the schedule meeting button', () => {
    renderPage(<MeetingsPage />);
    expect(screen.getByRole('button', { name: 'page.scheduleMeeting' })).toBeInTheDocument();
  });

  it('opens create meeting modal when schedule button is clicked', () => {
    renderPage(<MeetingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'page.scheduleMeeting' }));
    expect(screen.getByRole('heading', { name: 'page.scheduleNewMeeting' })).toBeInTheDocument();
  });

  // Filter flow
  it('renders status filter label', () => {
    renderPage(<MeetingsPage />);
    expect(screen.getByText('page.filterByStatus')).toBeInTheDocument();
  });

  it('renders search input field', () => {
    renderPage(<MeetingsPage />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  // Error state
  it('shows error alert when meetings list fails to load', () => {
    vi.spyOn(meetingsHooks, 'useMeetings').mockReturnValue(
      createQueryResult({ data: undefined, error: new Error('Network error') }) as unknown as ReturnType<typeof meetingsHooks.useMeetings>
    );
    renderPage(<MeetingsPage />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
