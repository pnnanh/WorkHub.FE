import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { AttendeeResponseStatus, MeetingStatus, type MeetingAttendee } from '../types/meeting.types';

interface MeetingDetailHeaderActionsProps {
  isOrganizer: boolean;
  meetingStatus: MeetingStatus;
  attendeeRecord?: MeetingAttendee;
  onBack: () => void;
  onStartMeeting: () => void;
  onOpenReschedule: () => void;
  onCancelMeeting: () => void;
  onEndMeeting: () => void;
  onRespond: (status: AttendeeResponseStatus) => void;
  isStartingMeeting: boolean;
  isRescheduling: boolean;
  isCancellingMeeting: boolean;
  isEndingMeeting: boolean;
  isResponding: boolean;
}

export const MeetingDetailHeaderActions = ({
  isOrganizer,
  meetingStatus,
  attendeeRecord,
  onBack,
  onStartMeeting,
  onOpenReschedule,
  onCancelMeeting,
  onEndMeeting,
  onRespond,
  isStartingMeeting,
  isRescheduling,
  isCancellingMeeting,
  isEndingMeeting,
  isResponding,
}: MeetingDetailHeaderActionsProps) => {
  const { t } = useTranslation('meetings');

  return (
    <div className="flex items-center justify-between">
      <Button variant="secondary" onClick={onBack}>
        ← {t('detail.backToMeetings')}
      </Button>
      <div className="flex gap-2">
        {isOrganizer && meetingStatus === MeetingStatus.Scheduled && (
          <>
            <Button onClick={onStartMeeting} isLoading={isStartingMeeting}>
              {t('detail.startMeeting')}
            </Button>
            <Button variant="secondary" onClick={onOpenReschedule} isLoading={isRescheduling}>
              {t('detail.reschedule')}
            </Button>
            <Button variant="destructive" onClick={onCancelMeeting} isLoading={isCancellingMeeting}>
              {t('detail.cancelMeeting')}
            </Button>
          </>
        )}

        {isOrganizer && meetingStatus === MeetingStatus.InProgress && (
          <Button onClick={onEndMeeting} isLoading={isEndingMeeting}>
            {t('detail.endMeeting')}
          </Button>
        )}

        {attendeeRecord && meetingStatus === MeetingStatus.Scheduled && !isOrganizer && (
          <div className="flex gap-2">
            {attendeeRecord.responseStatus !== AttendeeResponseStatus.Accepted && (
              <Button variant="primary" size="sm" onClick={() => onRespond(AttendeeResponseStatus.Accepted)} isLoading={isResponding}>
                {t('detail.accept')}
              </Button>
            )}
            {attendeeRecord.responseStatus !== AttendeeResponseStatus.Declined && (
              <Button variant="destructive" size="sm" onClick={() => onRespond(AttendeeResponseStatus.Declined)} isLoading={isResponding}>
                {t('detail.decline')}
              </Button>
            )}
            {attendeeRecord.responseStatus !== AttendeeResponseStatus.Tentative && (
              <Button variant="secondary" size="sm" onClick={() => onRespond(AttendeeResponseStatus.Tentative)} isLoading={isResponding}>
                {t('detail.tentative')}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingDetailHeaderActions;