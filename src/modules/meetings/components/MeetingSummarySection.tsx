import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { formatLocaleDateTime } from '@/core/utils/date.utils';
import type { MeetingDetails, MeetingStatus } from '../types/meeting.types';

interface MeetingSummarySectionProps {
  meeting: MeetingDetails;
  statusColors: Record<MeetingStatus, BadgeColor>;
  statusLabels: Record<MeetingStatus, string>;
}

export const MeetingSummarySection = ({ meeting, statusColors, statusLabels }: MeetingSummarySectionProps) => {
  const { t } = useTranslation('meetings');

  return (
    <div className="bg-card p-6 rounded-lg shadow space-y-4">
      <div className="flex items-start justify-between">
        <h1 className="text-2xl font-bold">{meeting.title}</h1>
        <Badge color={statusColors[meeting.status as MeetingStatus]}>
          {statusLabels[meeting.status as MeetingStatus]}
        </Badge>
      </div>

      {meeting.description && <p className="text-muted-foreground">{meeting.description}</p>}

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="font-semibold">{t('detail.start')}:</span>{' '}
          {formatLocaleDateTime(meeting.startTime, { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
        <div>
          <span className="font-semibold">{t('detail.end')}:</span>{' '}
          {formatLocaleDateTime(meeting.endTime, { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
        {meeting.location && (
          <div>
            <span className="font-semibold">{t('detail.location')}:</span> {meeting.location}
          </div>
        )}
        {meeting.meetingUrl && (
          <div>
            <span className="font-semibold">{t('detail.meetingUrl')}:</span>{' '}
            <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              {t('detail.joinOnline')}
            </a>
          </div>
        )}
        {meeting.organizerName && (
          <div>
            <span className="font-semibold">{t('detail.organizer')}:</span> {meeting.organizerName}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingSummarySection;