import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import { Select } from '@/shared/components/ui/Select';
import Input from '@/shared/components/ui/Input';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Alert from '@/shared/components/ui/Alert';
import { DataState } from '@/shared/components/feedback';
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
  const { t } = useTranslation('meetings');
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

  const isSearching = searchQuery.trim().length > 0;
  const meetings = useMemo(
    () => (isSearching ? searchQueryResult.data?.items : listQuery.data?.items) ?? [],
    [isSearching, searchQueryResult.data?.items, listQuery.data?.items]
  );

  const handleMeetingClick = useCallback(
    (meetingId: string) => { navigate(`/meetings/${meetingId}`); },
    [navigate]
  );
  const handleCloseModal = useCallback(() => setShowCreateModal(false), []);
  const handleRetry = useCallback(
    () => (isSearching ? searchQueryResult.refetch() : listQuery.refetch()),
    [isSearching, searchQueryResult, listQuery]
  );

  if (listQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="h-16 animate-pulse rounded-xl bg-muted/80" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted/70" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="h-48 animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-48 animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-48 animate-pulse rounded-2xl bg-muted/60" />
        </div>
      </div>
    );
  }
  if (listQuery.error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" description={t('page.failedToLoad')} />
        <Button variant="outline" onClick={() => listQuery.refetch()}>
          {t('page.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t('page.title')}</h1>
        <Button onClick={() => setShowCreateModal(true)}>{t('page.scheduleMeeting')}</Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">{t('page.filterByStatus')}</label>
          <Select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value as MeetingStatus | '')}
          >
            <option value="">{t('page.allMeetings')}</option>
            <option value={MeetingStatus.Scheduled}>{t('status.scheduled')}</option>
            <option value={MeetingStatus.InProgress}>{t('status.inProgress')}</option>
            <option value={MeetingStatus.Completed}>{t('status.completed')}</option>
            <option value={MeetingStatus.Cancelled}>{t('status.cancelled')}</option>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">{t('page.search')}</label>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
          />
        </div>
        <Button variant="outline" onClick={() => listQuery.refetch()}>
          {t('page.retry')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('page.upcomingMeetings')}</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingQuery.error && <Alert variant="error" description={upcomingQuery.error.message} />}
          {upcomingQuery.error && (
            <div className="mt-2">
              <Button variant="outline" size="sm" onClick={() => upcomingQuery.refetch()}>
                {t('page.retry')}
              </Button>
            </div>
          )}
          <UpcomingMeetings meetings={upcomingQuery.data || []} isLoading={upcomingQuery.isLoading} />
        </CardContent>
      </Card>

      <DataState
        isLoading={isSearching ? searchQueryResult.isLoading : listQuery.isLoading}
        error={isSearching ? searchQueryResult.error : listQuery.error}
        isEmpty={meetings.length === 0}
        emptyTitle={isSearching ? t('page.noMeetingsMatch') : t('page.noMeetingsFound')}
        onRetry={handleRetry}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {meetings.map((meeting: Meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              onClick={() => handleMeetingClick(meeting.id)}
            />
          ))}
        </div>
      </DataState>

      <Modal
        open={showCreateModal}
        onClose={handleCloseModal}
        title={t('page.scheduleNewMeeting')}
      >
        <MeetingForm
          onSubmit={handleCreateMeeting}
          onCancel={handleCloseModal}
          isLoading={createMeeting.isPending}
          apiError={createMeeting.error ?? null}
        />
      </Modal>
    </div>
  );
};


