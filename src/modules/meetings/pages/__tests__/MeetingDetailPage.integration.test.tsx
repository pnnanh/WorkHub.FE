import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { createMutationState, createPaginatedResponse, createQueryResult } from '@/test/builders/integration';
import { MeetingStatus, AttendeeResponseStatus, type MeetingDetails } from '../../types/meeting.types';
import * as meetingHookModule from '../../hooks/useMeeting';
import * as meetingMutationsModule from '../../hooks/useMeetingMutations';
import * as usersHooks from '@/modules/users/hooks';
import * as authHooks from '@/core/hooks/useAuth';
import { MeetingDetailPage } from '../MeetingDetailPage';

const mockNavigate = vi.fn();
const mockConfirm = vi.fn(async () => true);

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: 'meeting-1' }),
  };
});

vi.mock('@/shared/components/ui', async () => {
  const actual = await vi.importActual('@/shared/components/ui');
  return {
    ...actual,
    useDialog: () => ({ confirm: mockConfirm }),
  };
});

const renderPage = () => {
  return render(
    <BrowserRouter>
      <MeetingDetailPage />
    </BrowserRouter>
  );
};

describe('MeetingDetailPage Integration', () => {
  const startMeetingMutate = vi.fn(async () => undefined);

  const meetingDetails: MeetingDetails = {
    id: 'meeting-1',
    organizerId: 'user-1',
    organizerName: 'Organizer User',
    title: 'Quarterly Planning',
    description: 'Roadmap planning for next quarter',
    startTime: '2026-04-12T09:00:00.000Z',
    endTime: '2026-04-12T10:00:00.000Z',
    status: MeetingStatus.Scheduled,
    location: 'Room A',
    meetingUrl: 'https://example.com/meeting',
    createdAt: '2026-04-11T00:00:00.000Z',
    attendees: [
      {
        id: 'att-1',
        meetingId: 'meeting-1',
        userId: 'user-2',
        userName: 'John Attendee',
        isRequired: true,
        responseStatus: AttendeeResponseStatus.Pending,
      },
    ],
    agendaItems: [
      {
        id: 'agenda-1',
        meetingId: 'meeting-1',
        title: 'Status updates',
        durationMinutes: 20,
        order: 1,
      },
    ],
    actionItems: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(authHooks, 'useAuth').mockReturnValue({
      user: { id: 'user-1' },
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
      loading: false,
    } as unknown as ReturnType<typeof authHooks.useAuth>);

    vi.spyOn(meetingHookModule, 'useMeeting').mockReturnValue(
      createQueryResult({
        data: {
          value: meetingDetails,
          isSuccess: true,
          isFailure: false,
          error: null,
        },
      }) as unknown as ReturnType<typeof meetingHookModule.useMeeting>
    );

    vi.spyOn(usersHooks, 'useUsers').mockReturnValue(
      createQueryResult({
        data: createPaginatedResponse([
          {
            id: 'user-3',
            firstName: 'Anna',
            lastName: 'User',
            email: 'anna@example.com',
          },
        ]),
      }) as unknown as ReturnType<typeof usersHooks.useUsers>
    );

    vi.spyOn(meetingMutationsModule, 'useMeetingMutations').mockReturnValue({
      createMeeting: createMutationState(),
      updateMeeting: createMutationState(),
      rescheduleMeeting: createMutationState(),
      addAttendee: createMutationState(),
      removeAttendee: createMutationState(),
      addAgendaItem: createMutationState(),
      updateAgendaItem: createMutationState(),
      deleteAgendaItem: createMutationState(),
      startMeeting: createMutationState({ mutateAsync: startMeetingMutate }),
      endMeeting: createMutationState(),
      addMinutes: createMutationState(),
      updateMinutes: createMutationState(),
      respondToMeeting: createMutationState(),
      cancelMeeting: createMutationState(),
    } as unknown as ReturnType<typeof meetingMutationsModule.useMeetingMutations>);
  });

  it('renders summary and attendees sections from extracted components', () => {
    renderPage();

    expect(screen.getByText('Quarterly Planning')).toBeInTheDocument();
    expect(screen.getByText('Roadmap planning for next quarter')).toBeInTheDocument();
    expect(screen.getByText('detail.attendeesCount')).toBeInTheDocument();
    expect(screen.getByText('John Attendee')).toBeInTheDocument();
  });

  it('starts meeting when organizer clicks start button', async () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'detail.startMeeting' }));

    await waitFor(() => {
      expect(startMeetingMutate).toHaveBeenCalledWith('meeting-1');
    });
  });

  it('opens reschedule modal when clicking reschedule action', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'detail.reschedule' }));

    expect(screen.getByRole('heading', { name: 'detail.rescheduleTitle' })).toBeInTheDocument();
    expect(screen.getByLabelText('detail.startTime')).toBeInTheDocument();
    expect(screen.getByLabelText('detail.endTime')).toBeInTheDocument();
  });
});
