/**
 * Dashboard Widget System
 */

import { memo, useState } from 'react';
import { X, Settings, GripVertical } from 'lucide-react';

export interface Widget {
  id: string;
  title: string;
  type: string;
  size: 'small' | 'medium' | 'large';
  component: React.ComponentType<any>;
  config?: Record<string, any>;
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
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    small: 'col-span-1',
    medium: 'col-span-2',
    large: 'col-span-3',
  };

  const WidgetComponent = widget.component;

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 ${sizeClasses[widget.size]}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isDraggable && (
            <button
              className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
              aria-label="Drag to reorder"
            >
              <GripVertical className="w-4 h-4" />
            </button>
          )}
          <h3 className="font-semibold text-gray-900">{widget.title}</h3>
        </div>

        {isHovered && (
          <div className="flex items-center gap-1">
            {onConfigure && (
              <button
                onClick={onConfigure}
                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                aria-label="Configure widget"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            {onRemove && (
              <button
                onClick={onRemove}
                className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                aria-label="Remove widget"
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
        <div className="col-span-3 text-center py-12 text-gray-500">
          <p>No widgets added yet</p>
          {editable && (
            <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
              Add Widget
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
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
        <span className="text-sm text-gray-600">To Do</span>
        <span className="font-semibold text-blue-600">12</span>
      </div>
      <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
        <span className="text-sm text-gray-600">In Progress</span>
        <span className="font-semibold text-yellow-600">8</span>
      </div>
      <div className="flex items-center justify-between p-2 bg-green-50 rounded">
        <span className="text-sm text-gray-600">Completed</span>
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
