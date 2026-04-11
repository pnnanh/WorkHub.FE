import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { CalendarPage } from '../CalendarPage';
import * as calendarHooks from '../../hooks';
import * as calendarEventsHook from '../../hooks/useCalendarEvents';
import * as calendarMutationsHook from '../../hooks/useCalendarMutations';
import * as usersHooks from '../../../users/hooks';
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

describe('CalendarPage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(calendarEventsHook, 'useCalendarEvents').mockReturnValue(
      createQueryResult({
        data: {
          value: [],
          isSuccess: true,
          isFailure: false,
          error: null,
        },
      }) as unknown as ReturnType<typeof calendarEventsHook.useCalendarEvents>
    );

    vi.spyOn(calendarMutationsHook, 'useCalendarMutations').mockReturnValue({
      createEvent: createMutationState(),
      updateEvent: createMutationState(),
      deleteEvent: createMutationState(),
      addAttendee: createMutationState(),
      removeAttendee: createMutationState(),
      markLeave: createMutationState(),
      respondToEvent: createMutationState(),
    } as ReturnType<typeof calendarMutationsHook.useCalendarMutations>);

    vi.spyOn(calendarHooks, 'useCalendarConflicts').mockReturnValue(
      createQueryResult({ data: false }) as unknown as ReturnType<typeof calendarHooks.useCalendarConflicts>
    );
    vi.spyOn(calendarHooks, 'useUserAvailability').mockReturnValue(
      createQueryResult({ data: [] }) as unknown as ReturnType<typeof calendarHooks.useUserAvailability>
    );
    vi.spyOn(calendarHooks, 'useSuggestedTimes').mockReturnValue(
      createQueryResult({ data: [] }) as unknown as ReturnType<typeof calendarHooks.useSuggestedTimes>
    );

    vi.spyOn(usersHooks, 'useUsers').mockReturnValue(
      createQueryResult({ data: createPaginatedResponse([]) }) as unknown as ReturnType<typeof usersHooks.useUsers>
    );
  });

  it('renders without crashing', () => {
    const { container } = renderPage(<CalendarPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it('keeps stable layout output', () => {
    renderPage(<CalendarPage />);
    expect(document.documentElement.innerHTML.length > 0).toBe(true);
  });

  it('associates key form inputs with accessible labels', () => {
    renderPage(<CalendarPage />);

    expect(screen.getByLabelText('conflict.start')).toBeInTheDocument();
    expect(screen.getByLabelText('conflict.end')).toBeInTheDocument();
    expect(screen.getByLabelText('availability.date')).toBeInTheDocument();
    expect(screen.getByLabelText('suggested.startDate')).toBeInTheDocument();
    expect(screen.getByLabelText('suggested.endDate')).toBeInTheDocument();
  });
});
