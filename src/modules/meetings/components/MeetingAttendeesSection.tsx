import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import Select from '@/shared/components/ui/Select';
import { AttendeeResponseStatus, MeetingStatus, type MeetingAttendee } from '../types/meeting.types';

interface MeetingAttendeesSectionProps {
  attendees: MeetingAttendee[];
  isOrganizer: boolean;
  meetingStatus: MeetingStatus;
  selectedUserId: string;
  onSelectedUserChange: (value: string) => void;
  isRequired: boolean;
  onRequiredChange: (value: boolean) => void;
  onAddAttendee: () => void;
  onRemoveAttendee: (userId: string) => void;
  isAddingAttendee: boolean;
  isRemovingAttendee: boolean;
  availableUsers: Array<{ id: string; firstName: string; lastName: string; email?: string }>;
  responseStatusColors: Record<AttendeeResponseStatus, BadgeColor>;
  responseStatusLabels: Record<AttendeeResponseStatus, string>;
}

export const MeetingAttendeesSection = ({
  attendees,
  isOrganizer,
  meetingStatus,
  selectedUserId,
  onSelectedUserChange,
  isRequired,
  onRequiredChange,
  onAddAttendee,
  onRemoveAttendee,
  isAddingAttendee,
  isRemovingAttendee,
  availableUsers,
  responseStatusColors,
  responseStatusLabels,
}: MeetingAttendeesSectionProps) => {
  const { t } = useTranslation('meetings');

  return (
    <>
      {attendees.length > 0 && (
        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">{t('detail.attendeesCount', { count: attendees.length })}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {attendees.map((attendee) => (
              <div key={attendee.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <div className="font-medium">
                    {attendee.userName || attendee.userId}
                    {attendee.isRequired && (
                      <span className="ml-2 text-xs text-red-600">{t('detail.required')}</span>
                    )}
                  </div>
                </div>
                <Badge color={responseStatusColors[attendee.responseStatus as AttendeeResponseStatus]}>
                  {responseStatusLabels[attendee.responseStatus as AttendeeResponseStatus]}
                </Badge>
                {isOrganizer && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveAttendee(attendee.userId)}
                    isLoading={isRemovingAttendee}
                  >
                    {t('detail.remove')}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {isOrganizer && meetingStatus === MeetingStatus.Scheduled && (
        <div className="bg-card p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold">{t('detail.manageAttendees')}</h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select aria-label={t('detail.selectUser')} value={selectedUserId} onChange={(event) => onSelectedUserChange(event.target.value)}>
              <option value="">{t('detail.selectUser')}</option>
              {availableUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} {user.email ? `(${user.email})` : ''}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={isRequired} onChange={(event) => onRequiredChange(event.target.checked)} />
              {t('detail.requiredLabel')}
            </label>
            <Button onClick={onAddAttendee} disabled={!selectedUserId} isLoading={isAddingAttendee}>
              {t('detail.addAttendee')}
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default MeetingAttendeesSection;