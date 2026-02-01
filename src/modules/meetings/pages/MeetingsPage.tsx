import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import { Select } from '@/shared/components/ui/Select';
import Input from '@/shared/components/ui/Input';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Loading from '@/shared/components/feedback/Loading';
import ErrorMessage from '@/shared/components/feedback/ErrorMessage';
import { MeetingCard } from '../components/MeetingCard';
import { MeetingForm } from '../components/MeetingForm';
import { UpcomingMeetings } from '../components/UpcomingMeetings';
import { useMeetings } from '../hooks/useMeetings';
import { useSearchMeetings } from '../hooks/useSearchMeetings';
import { useUpcomingMeetings } from '../hooks/useUpcomingMeetings';
import { useMeetingMutations } from '../hooks/useMeetingMutations';
import { MeetingStatus, type Meeting } from '../types/meeting.types';
import type { CreateMeetingFormData } from '../validators/meeting.validators';

export const MeetingsPage = () => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<MeetingStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const listQuery = useMeetings({
    status: statusFilter || undefined,
  });
  const searchQueryResult = useSearchMeetings(
    { query: searchQuery.trim(), status: statusFilter || undefined },
    searchQuery.trim().length > 0
  );
  const upcomingQuery = useUpcomingMeetings(5);
  const { createMeeting } = useMeetingMutations();

  const handleCreateMeeting = async (formData: CreateMeetingFormData) => {
    try {
      await createMeeting.mutateAsync(formData);
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create meeting:', err);
    }
  };

  const handleMeetingClick = (meetingId: string) => {
    navigate(`/meetings/${meetingId}`);
  };

  if (listQuery.isLoading) return <Loading />;
  if (listQuery.error) return <ErrorMessage message="Failed to load meetings" />;

  const isSearching = searchQuery.trim().length > 0;
  const meetings = isSearching
    ? searchQueryResult.data?.items || []
    : listQuery.data?.value?.items || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Meetings</h1>
        <Button onClick={() => setShowCreateModal(true)}>Schedule Meeting</Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Filter by Status</label>
          <Select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value as MeetingStatus | '')}
          >
            <option value="">All Meetings</option>
            <option value={MeetingStatus.Scheduled}>Scheduled</option>
            <option value={MeetingStatus.InProgress}>In Progress</option>
            <option value={MeetingStatus.Completed}>Completed</option>
            <option value={MeetingStatus.Cancelled}>Cancelled</option>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Search</label>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search meetings..."
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Meetings</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingQuery.error && (
            <div className="text-sm text-rose-600">{upcomingQuery.error.message}</div>
          )}
          <UpcomingMeetings meetings={upcomingQuery.data || []} isLoading={upcomingQuery.isLoading} />
        </CardContent>
      </Card>

      {meetings.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {isSearching ? 'No meetings match your search' : 'No meetings found'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {meetings.map((meeting: Meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              onClick={() => handleMeetingClick(meeting.id)}
            />
          ))}
        </div>
      )}

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Schedule New Meeting"
      >
        <MeetingForm
          onSubmit={handleCreateMeeting}
          onCancel={() => setShowCreateModal(false)}
          isLoading={createMeeting.isPending}
        />
      </Modal>
    </div>
  );
};
