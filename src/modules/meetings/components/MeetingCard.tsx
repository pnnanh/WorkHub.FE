import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import type { KeyboardEvent } from 'react';
import type { Meeting } from '../types/meeting.types';
import { MeetingStatus } from '../types/meeting.types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

interface MeetingCardProps {
  meeting: Meeting;
  onClick?: () => void;
}

export const MeetingCard = ({ meeting, onClick }: MeetingCardProps) => {
  const { t } = useTranslation('meetings');
  const statusColors: Record<MeetingStatus, BadgeColor> = {
    [MeetingStatus.Scheduled]: 'blue',
    [MeetingStatus.InProgress]: 'green',
    [MeetingStatus.Completed]: 'gray',
    [MeetingStatus.Cancelled]: 'red',
  };

  const statusLabels: Record<MeetingStatus, string> = {
    [MeetingStatus.Scheduled]: t('status.scheduled'),
    [MeetingStatus.InProgress]: t('status.inProgress'),
    [MeetingStatus.Completed]: t('status.completed'),
    [MeetingStatus.Cancelled]: t('status.cancelled'),
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <Card
      className="p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={handleKeyDown}
      aria-label={meeting.title}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg">{meeting.title}</h3>
        <Badge color={statusColors[meeting.status]}>
          {statusLabels[meeting.status]}
        </Badge>
      </div>

      {meeting.description && (
        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{meeting.description}</p>
      )}

      <div className="space-y-1 text-sm text-muted-foreground">
        <div>📅 {formatLocaleDateTime(meeting.startTime)}</div>
        {meeting.location && <div>📍 {meeting.location}</div>}
        {meeting.meetingUrl && <div>🔗 {t('detail.joinOnline')}</div>}
        {meeting.organizerName && (
          <div className="text-xs text-muted-foreground">{t('detail.organizer')}: {meeting.organizerName}</div>
        )}
      </div>
    </Card>
  );
};


