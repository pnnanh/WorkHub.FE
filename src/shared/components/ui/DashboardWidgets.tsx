/**
 * Dashboard Widget System
 */

import { memo, useState } from 'react';
import { X, Settings, GripVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface Widget {
  id: string;
  title: string;
  type: string;
  size: 'small' | 'medium' | 'large';
  component: React.ComponentType<unknown>;
  config?: Record<string, unknown>;
}

interface DashboardWidgetProps {
  widget: Widget;
  onRemove?: () => void;
  onConfigure?: () => void;
  isDraggable?: boolean;
}

export const DashboardWidget = memo<DashboardWidgetProps>(({
  widget,
  onRemove,
  onConfigure,
  isDraggable = false,
}) => {
  const { t } = useTranslation('common');
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    small: 'col-span-1',
    medium: 'col-span-2',
    large: 'col-span-3',
  };

  const WidgetComponent = widget.component;

  return (
    <div
      className={`bg-card rounded-lg shadow-sm border border-border p-4 ${sizeClasses[widget.size]}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isDraggable && (
            <button
              className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
              aria-label={t('a11y.dragToReorder')}
            >
              <GripVertical className="w-4 h-4" />
            </button>
          )}
          <h3 className="font-semibold text-foreground">{widget.title}</h3>
        </div>

        {isHovered && (
          <div className="flex items-center gap-1">
            {onConfigure && (
              <button
                onClick={onConfigure}
                className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded transition-colors"
                aria-label={t('a11y.configureWidget')}
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            {onRemove && (
              <button
                onClick={onRemove}
                className="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                aria-label={t('a11y.removeWidget')}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="widget-content">
        <WidgetComponent {...widget.config} />
      </div>
    </div>
  );
});

DashboardWidget.displayName = 'DashboardWidget';

interface DashboardGridProps {
  widgets: Widget[];
  onRemoveWidget?: (widgetId: string) => void;
  onConfigureWidget?: (widgetId: string) => void;
  editable?: boolean;
}

export const DashboardGrid = memo<DashboardGridProps>(({
  widgets,
  onRemoveWidget,
  onConfigureWidget,
  editable = false,
}) => {
  const { t } = useTranslation('common');

  return (
    <div className="grid grid-cols-3 gap-4 auto-rows-min">
      {widgets.map((widget) => (
        <DashboardWidget
          key={widget.id}
          widget={widget}
          onRemove={editable ? () => onRemoveWidget?.(widget.id) : undefined}
          onConfigure={editable ? () => onConfigureWidget?.(widget.id) : undefined}
          isDraggable={editable}
        />
      ))}

      {widgets.length === 0 && (
        <div className="col-span-3 text-center py-12 text-muted-foreground">
          <p>{t('dashboard.noWidgets')}</p>
          {editable && (
            <button className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
              {t('dashboard.addWidget')}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

DashboardGrid.displayName = 'DashboardGrid';

// Example widget components
export const TaskSummaryWidget = memo(() => {
  const { t } = useTranslation('common');

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between p-2 bg-primary/10 rounded">
        <span className="text-sm text-muted-foreground">{t('dashboard.todo')}</span>
        <span className="font-semibold text-primary">12</span>
      </div>
      <div className="flex items-center justify-between p-2 bg-yellow-500/10 rounded">
        <span className="text-sm text-muted-foreground">{t('dashboard.inProgress')}</span>
        <span className="font-semibold text-yellow-600">8</span>
      </div>
      <div className="flex items-center justify-between p-2 bg-green-500/10 rounded">
        <span className="text-sm text-muted-foreground">{t('dashboard.completed')}</span>
        <span className="font-semibold text-green-600">24</span>
      </div>
    </div>
  );
});

TaskSummaryWidget.displayName = 'TaskSummaryWidget';

export const RecentActivityWidget = memo(() => {
  const activities = [
    { id: 1, text: 'John completed task "Update documentation"', time: '2 hours ago' },
    { id: 2, text: 'Sarah created new meeting', time: '3 hours ago' },
    { id: 3, text: 'Mike uploaded file "Report.pdf"', time: '5 hours ago' },
  ];

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div key={activity.id} className="text-sm">
          <p className="text-gray-900">{activity.text}</p>
          <p className="text-gray-500 text-xs mt-1">{activity.time}</p>
        </div>
      ))}
    </div>
  );
});

RecentActivityWidget.displayName = 'RecentActivityWidget';

export const UpcomingMeetingsWidget = memo(() => {
  const meetings = [
    { id: 1, title: 'Team Standup', time: 'Today at 10:00 AM' },
    { id: 2, title: 'Project Review', time: 'Tomorrow at 2:00 PM' },
  ];

  return (
    <div className="space-y-3">
      {meetings.map((meeting) => (
        <div key={meeting.id} className="p-3 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-900">{meeting.title}</p>
          <p className="text-sm text-gray-600 mt-1">{meeting.time}</p>
        </div>
      ))}
    </div>
  );
});

UpcomingMeetingsWidget.displayName = 'UpcomingMeetingsWidget';
