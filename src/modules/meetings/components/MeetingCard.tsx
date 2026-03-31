import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import type { Meeting } from '../types/meeting.types';
import { MeetingStatus } from '../types/meeting.types';

interface MeetingCardProps {
  meeting: Meeting;
  onClick?: () => void;
}

export const MeetingCard = ({ meeting, onClick }: MeetingCardProps) => {
  const statusColors: Record<MeetingStatus, BadgeColor> = {
    [MeetingStatus.Scheduled]: 'blue',
    [MeetingStatus.InProgress]: 'green',
    [MeetingStatus.Completed]: 'gray',
    [MeetingStatus.Cancelled]: 'red',
  };

  const statusLabels: Record<MeetingStatus, string> = {
    [MeetingStatus.Scheduled]: 'Scheduled',
    [MeetingStatus.InProgress]: 'In Progress',
    [MeetingStatus.Completed]: 'Completed',
    [MeetingStatus.Cancelled]: 'Cancelled',
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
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
        <div>📅 {formatDateTime(meeting.startTime)}</div>
        {meeting.location && <div>📍 {meeting.location}</div>}
        {meeting.meetingUrl && <div>🔗 Online Meeting</div>}
        {meeting.organizerName && (
          <div className="text-xs text-muted-foreground">Organizer: {meeting.organizerName}</div>
        )}
      </div>
    </Card>
  );
};


