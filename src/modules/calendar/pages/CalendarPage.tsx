import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { useCalendarConflicts, useUserAvailability, useSuggestedTimes } from '../hooks';
import { useCalendarMutations } from '../hooks/useCalendarMutations';
import type { CreateEventFormData } from '../validators/calendar.validators';
import type { CalendarEvent } from '../types/calendar.types';
import { LeaveType } from '../types/calendar.types';
import { useUsers } from '../../users/hooks';

export const CalendarPage = () => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  });
  const [conflictStart, setConflictStart] = useState('');
  const [conflictEnd, setConflictEnd] = useState('');
  const [availabilityUserId, setAvailabilityUserId] = useState('');
  const [availabilityDate, setAvailabilityDate] = useState('');
  const [suggestedAttendees, setSuggestedAttendees] = useState<string[]>([]);
  const [suggestedStartDate, setSuggestedStartDate] = useState('');
  const [suggestedEndDate, setSuggestedEndDate] = useState('');
  const [suggestedDuration, setSuggestedDuration] = useState(30);
  const [leaveStartDate, setLeaveStartDate] = useState('');
  const [leaveEndDate, setLeaveEndDate] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.Annual);
  const [leaveDescription, setLeaveDescription] = useState('');

  const { data: usersData } = useUsers({ pageSize: 50 });

  const { data, isLoading, error } = useCalendarEvents({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });
  const { createEvent, markLeave } = useCalendarMutations();

  const conflictsQuery = useCalendarConflicts(
    { startTime: conflictStart, endTime: conflictEnd },
    Boolean(conflictStart && conflictEnd)
  );

  const availabilityQuery = useUserAvailability(
    { userId: availabilityUserId, date: availabilityDate },
    Boolean(availabilityUserId && availabilityDate)
  );

  const suggestedQuery = useSuggestedTimes(
    {
      attendeeIds: suggestedAttendees,
      durationMinutes: suggestedDuration,
      startDate: suggestedStartDate,
      endDate: suggestedEndDate,
    },
    Boolean(
      suggestedAttendees.length > 0 &&
      suggestedStartDate &&
      suggestedEndDate &&
      suggestedDuration > 0
    )
  );

  const handleCreateEvent = async (formData: CreateEventFormData) => {
    try {
      await createEvent.mutateAsync(formData);
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create event:', err);
    }
  };

  const handleEventClick = (eventId: string) => {
    navigate(`/calendar/${eventId}`);
  };

  const handleMarkLeave = async () => {
    if (!leaveStartDate || !leaveEndDate) return;
    try {
      await markLeave.mutateAsync({
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        leaveType,
        description: leaveDescription || undefined,
      });
      setShowLeaveModal(false);
      setLeaveStartDate('');
      setLeaveEndDate('');
      setLeaveDescription('');
      setLeaveType(LeaveType.Annual);
    } catch (err) {
      console.error('Failed to mark leave:', err);
    }
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const currentStart = new Date(dateRange.startDate);
    const newDate = new Date(currentStart);
    
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }

    const startDate = new Date(newDate.getFullYear(), newDate.getMonth(), 1);
    const endDate = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0);

    setDateRange({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  };

  const getCurrentMonthYear = () => {
    const date = new Date(dateRange.startDate);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage message="Failed to load calendar events" />;

  const events = data?.value || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Calendar</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => handleMonthChange('prev')}>
              ←
            </Button>
            <span className="text-lg font-semibold min-w-[200px] text-center">
              {getCurrentMonthYear()}
            </span>
            <Button variant="secondary" onClick={() => handleMonthChange('next')}>
              →
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setShowLeaveModal(true)}>
            Mark Leave
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>Create Event</Button>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No events scheduled for this month
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event: CalendarEvent) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => handleEventClick(event.id)}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Conflict Check</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Start</label>
              <Input
                type="datetime-local"
                value={conflictStart}
                onChange={(e) => setConflictStart(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">End</label>
              <Input
                type="datetime-local"
                value={conflictEnd}
                onChange={(e) => setConflictEnd(e.target.value)}
              />
            </div>
            {conflictsQuery.isLoading && <div className="text-sm text-slate-500">Checking...</div>}
            {conflictsQuery.error && (
              <div className="text-sm text-rose-600">{conflictsQuery.error.message}</div>
            )}
            {conflictsQuery.data !== undefined && !conflictsQuery.isLoading && (
              <div className={`text-sm font-semibold ${conflictsQuery.data ? 'text-rose-600' : 'text-emerald-600'}`}>
                {conflictsQuery.data ? 'Conflict detected' : 'No conflicts'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select
              value={availabilityUserId}
              onChange={(e) => setAvailabilityUserId(e.target.value)}
            >
              <option value="">Select user</option>
              {usersData?.items.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </Select>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
              <Input
                type="date"
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
              />
            </div>
            {availabilityQuery.isLoading && <div className="text-sm text-slate-500">Loading...</div>}
            {availabilityQuery.error && (
              <div className="text-sm text-rose-600">{availabilityQuery.error.message}</div>
            )}
            {availabilityQuery.data && availabilityQuery.data.length > 0 && (
              <ul className="space-y-2 text-sm text-slate-700">
                {availabilityQuery.data.map((slot) => (
                  <li key={`${slot.startTime}-${slot.endTime}`}>
                    {new Date(slot.startTime).toLocaleTimeString()} -{' '}
                    {new Date(slot.endTime).toLocaleTimeString()}
                  </li>
                ))}
              </ul>
            )}
            {availabilityQuery.data && availabilityQuery.data.length === 0 && (
              <div className="text-sm text-slate-500">No availability found</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Suggested Times</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select
              multiple
              value={suggestedAttendees}
              onChange={(e) =>
                setSuggestedAttendees(Array.from(e.target.selectedOptions).map((o) => o.value))
              }
              className="h-32"
            >
              {usersData?.items.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </Select>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Start date</label>
              <Input
                type="date"
                value={suggestedStartDate}
                onChange={(e) => setSuggestedStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">End date</label>
              <Input
                type="date"
                value={suggestedEndDate}
                onChange={(e) => setSuggestedEndDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Duration (minutes)</label>
              <Input
                type="number"
                min={15}
                value={suggestedDuration}
                onChange={(e) => setSuggestedDuration(Number(e.target.value))}
              />
            </div>
            {suggestedQuery.isLoading && <div className="text-sm text-slate-500">Loading...</div>}
            {suggestedQuery.error && (
              <div className="text-sm text-rose-600">{suggestedQuery.error.message}</div>
            )}
            {suggestedQuery.data && suggestedQuery.data.length > 0 && (
              <ul className="space-y-2 text-sm text-slate-700">
                {suggestedQuery.data.map((slot) => (
                  <li key={`${slot.startTime}-${slot.endTime}`}>
                    {new Date(slot.startTime).toLocaleString()} -{' '}
                    {new Date(slot.endTime).toLocaleString()}
                  </li>
                ))}
              </ul>
            )}
            {suggestedQuery.data && suggestedQuery.data.length === 0 && (
              <div className="text-sm text-slate-500">No suggestions available</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Event"
      >
        <EventForm
          onSubmit={handleCreateEvent}
          onCancel={() => setShowCreateModal(false)}
          isLoading={createEvent.isPending}
        />
      </Modal>

      <Modal
        open={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        title="Mark Leave"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowLeaveModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleMarkLeave} isLoading={markLeave.isPending}>
              Submit
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Start date</label>
            <Input
              type="date"
              value={leaveStartDate}
              onChange={(e) => setLeaveStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">End date</label>
            <Input
              type="date"
              value={leaveEndDate}
              onChange={(e) => setLeaveEndDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Leave type</label>
            <Select value={leaveType} onChange={(e) => setLeaveType(Number(e.target.value) as LeaveType)}>
              <option value={LeaveType.Annual}>Annual</option>
              <option value={LeaveType.Sick}>Sick</option>
              <option value={LeaveType.Unpaid}>Unpaid</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <Input
              value={leaveDescription}
              onChange={(e) => setLeaveDescription(e.target.value)}
              placeholder="Optional notes"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
