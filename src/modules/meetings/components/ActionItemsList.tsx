import { useTranslation } from 'react-i18next';
import { Badge, type BadgeColor } from '@/shared/components/ui/Badge';
import type { ActionItem } from '../types/meeting.types';
import { ActionItemStatus } from '../types/meeting.types';
import { formatLocaleDate } from '@/core/utils/date.utils';

interface ActionItemsListProps {
  items: ActionItem[];
}

export const ActionItemsList = ({ items }: ActionItemsListProps) => {
  const { t } = useTranslation('meetings');

  const statusColors: Record<ActionItemStatus, BadgeColor> = {
    [ActionItemStatus.Open]: 'blue',
    [ActionItemStatus.InProgress]: 'yellow',
    [ActionItemStatus.Completed]: 'green',
  };

  const statusLabels: Record<ActionItemStatus, string> = {
    [ActionItemStatus.Open]: t('actionItems.status.open'),
    [ActionItemStatus.InProgress]: t('actionItems.status.inProgress'),
    [ActionItemStatus.Completed]: t('actionItems.status.completed'),
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        {t('actionItems.noActionItems')}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-start justify-between p-3 bg-muted rounded-lg">
          <div className="flex-1">
            <p className="font-medium">{item.description}</p>
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
              {item.assignedToName && (
                <span>👤 {item.assignedToName}</span>
              )}
              {item.dueDate && (
                <span>📅 {t('actionItems.due')}: {formatLocaleDate(item.dueDate)}</span>
              )}
            </div>
          </div>
          <Badge color={statusColors[item.status]}>
            {statusLabels[item.status]}
          </Badge>
        </div>
      ))}
    </div>
  );
};


