/**
 * Kanban Board Component for Task Management
 */

import { memo, useEffect, useRef, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Task {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: 'low' | 'medium' | 'high';
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

interface KanbanBoardProps {
  columns: Column[];
  onTaskMove?: (taskId: string, fromColumn: string, toColumn: string) => void;
  onTaskClick?: (task: Task) => void;
  onAddTask?: (columnId: string) => void;
}

const TaskCard = memo(({ task, onClick }: { task: Task; onClick?: () => void }) => {
  const { t } = useTranslation('common');
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
          aria-label={t('a11y.dragToReorder')}
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 truncate">{task.title}</h4>
          {task.description && (
            <p className="mt-1 text-sm text-gray-600 line-clamp-2">{task.description}</p>
          )}
          <div className="mt-2 flex items-center gap-2">
            {task.priority && (
              <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>
                {task.priority}
              </span>
            )}
            {task.assignee && (
              <span className="text-xs text-gray-500">{task.assignee}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

TaskCard.displayName = 'TaskCard';

export const KanbanBoard = memo<KanbanBoardProps>(({
  columns: initialColumns,
  onTaskMove,
  onTaskClick,
  onAddTask,
}) => {
  const { t } = useTranslation('common');
  const [columns, setColumns] = useState(initialColumns);
  const isDraggingRef = useRef(false);

  // Sync external prop changes into local state, but only when no drag is in
  // progress. Updating state mid-drag causes a 1-render desync that makes
  // the dragged card jump to its old position before settling.
  useEffect(() => {
    if (!isDraggingRef.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColumns(initialColumns);
    }
  }, [initialColumns]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    isDraggingRef.current = false;
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the columns containing the active and over items
    const activeColumn = columns.find((col) => col.tasks.some((task) => task.id === activeId));
    const overColumn = columns.find(
      (col) => col.tasks.some((task) => task.id === overId) || col.id === overId
    );

    if (!activeColumn || !overColumn) return;

    if (activeColumn.id === overColumn.id) {
      // Reordering within same column
      const oldIndex = activeColumn.tasks.findIndex((task) => task.id === activeId);
      const newIndex = activeColumn.tasks.findIndex((task) => task.id === overId);

      setColumns((cols) =>
        cols.map((col) => {
          if (col.id === activeColumn.id) {
            return {
              ...col,
              tasks: arrayMove(col.tasks, oldIndex, newIndex),
            };
          }
          return col;
        })
      );
    } else {
      // Moving between columns
      const task = activeColumn.tasks.find((t) => t.id === activeId);
      if (!task) return;

      setColumns((cols) =>
        cols.map((col) => {
          if (col.id === activeColumn.id) {
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== activeId),
            };
          }
          if (col.id === overColumn.id) {
            return {
              ...col,
              tasks: [...col.tasks, task],
            };
          }
          return col;
        })
      );

      onTaskMove?.(activeId, activeColumn.id, overColumn.id);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={() => { isDraggingRef.current = true; }}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4" role="region" aria-label={t('a11y.kanbanBoard')}>
        {columns.map((column) => (
          <div key={column.id} className="shrink-0 w-80 bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                {column.title}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({column.tasks.length})
                </span>
              </h3>
              <button
                onClick={() => onAddTask?.(column.id)}
                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label={t('a11y.addTaskToColumn', { column: column.title })}
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <SortableContext items={column.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3 min-h-50" role="list">
                {column.tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => onTaskClick?.(task)}
                  />
                ))}
              </div>
            </SortableContext>

            {column.tasks.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                {t('kanban.emptyColumn')}
              </div>
            )}
          </div>
        ))}
      </div>
    </DndContext>
  );
});

KanbanBoard.displayName = 'KanbanBoard';
