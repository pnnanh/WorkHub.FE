import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/shared/components/ui/Modal';
import {
  CalendarAvailabilityCard,
  CalendarConflictCheckerCard,
  CalendarEventsGrid,
  CalendarLeaveModal,
  CalendarPageHeader,
  CalendarSuggestedTimesCard,
  EventForm,
} from '../components';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import {
  useCalendarAvailabilityChecker,
  useCalendarConflictChecker,
  useCalendarSuggestedTimesTool,
} from '../hooks';
import { useCalendarMutations } from '../hooks/useCalendarMutations';
import { useCalendarDateRange } from '../hooks/useCalendarDateRange';
import { useCalendarLeaveForm } from '../hooks/useCalendarLeaveForm';
import type { CreateEventFormData } from '../validators/calendar.validators';
import { useUsers } from '../../users/hooks';

export const CalendarPage = () => {
  const { t } = useTranslation('calendar');
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { dateRange, handleMonthChange, getCurrentMonthYear } = useCalendarDateRange();
  const leaveForm = useCalendarLeaveForm();
  const {
    conflictStart,
    setConflictStart,
    conflictEnd,
    setConflictEnd,
    conflictsQuery,
  } = useCalendarConflictChecker();
  const {
    availabilityUserId,
    setAvailabilityUserId,
    availabilityDate,
    setAvailabilityDate,
    availabilityQuery,
  } = useCalendarAvailabilityChecker();
  const {
    suggestedAttendees,
    handleSuggestedAttendeesChange,
    suggestedStartDate,
    setSuggestedStartDate,
    suggestedEndDate,
    setSuggestedEndDate,
    suggestedDuration,
    setSuggestedDuration,
    suggestedQuery,
  } = useCalendarSuggestedTimesTool();

  const { data: usersData } = useUsers({ pageSize: 50 });

  const { data, isLoading, error } = useCalendarEvents({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });
  const { createEvent } = useCalendarMutations();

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

  const events = data?.value || [];

  return (
    <div className="space-y-6">
      <CalendarPageHeader
        currentMonthYear={getCurrentMonthYear()}
        onPreviousMonth={() => handleMonthChange('prev')}
        onNextMonth={() => handleMonthChange('next')}
        onOpenLeaveModal={() => leaveForm.setShowLeaveModal(true)}
        onOpenCreateModal={() => setShowCreateModal(true)}
      />

      <CalendarEventsGrid
        events={events}
        isLoading={isLoading}
        error={error ?? null}
        onEventClick={handleEventClick}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <CalendarConflictCheckerCard
          conflictStart={conflictStart}
          conflictEnd={conflictEnd}
          onConflictStartChange={setConflictStart}
          onConflictEndChange={setConflictEnd}
          conflictsQuery={conflictsQuery}
        />

        <CalendarAvailabilityCard
          availabilityUserId={availabilityUserId}
          availabilityDate={availabilityDate}
          onAvailabilityUserChange={setAvailabilityUserId}
          onAvailabilityDateChange={setAvailabilityDate}
          users={usersData?.items ?? []}
          availabilityQuery={availabilityQuery}
        />

        <CalendarSuggestedTimesCard
          suggestedAttendees={suggestedAttendees}
          suggestedStartDate={suggestedStartDate}
          suggestedEndDate={suggestedEndDate}
          suggestedDuration={suggestedDuration}
          onSuggestedAttendeesChange={handleSuggestedAttendeesChange}
          onSuggestedStartDateChange={setSuggestedStartDate}
          onSuggestedEndDateChange={setSuggestedEndDate}
          onSuggestedDurationChange={setSuggestedDuration}
          users={usersData?.items ?? []}
          suggestedQuery={suggestedQuery}
        />
      </div>

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title={t('createEvent')}
      >
        <EventForm
          onSubmit={handleCreateEvent}
          onCancel={() => setShowCreateModal(false)}
          isLoading={createEvent.isPending}
          apiError={createEvent.error ?? null}
        />
      </Modal>

      <CalendarLeaveModal
        open={leaveForm.showLeaveModal}
        onClose={() => leaveForm.setShowLeaveModal(false)}
        leaveStartDate={leaveForm.leaveStartDate}
        onLeaveStartDateChange={leaveForm.setLeaveStartDate}
        leaveEndDate={leaveForm.leaveEndDate}
        onLeaveEndDateChange={leaveForm.setLeaveEndDate}
        leaveType={leaveForm.leaveType}
        onLeaveTypeChange={leaveForm.setLeaveType}
        leaveDescription={leaveForm.leaveDescription}
        onLeaveDescriptionChange={leaveForm.setLeaveDescription}
        onSubmit={leaveForm.handleMarkLeave}
        isSubmitting={leaveForm.isPending}
      />
    </div>
  );
};
