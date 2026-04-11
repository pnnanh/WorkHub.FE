import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';

interface TasksPageHeaderProps {
  viewMode: 'list' | 'board';
  onViewModeChange: (viewMode: 'list' | 'board') => void;
  onCreateTask: () => void;
  disableCreateTask: boolean;
}

const TasksPageHeader: React.FC<TasksPageHeaderProps> = ({
  viewMode,
  onViewModeChange,
  onCreateTask,
  disableCreateTask,
}) => {
  const { t } = useTranslation('tasks');

  return (
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          <Button
            variant={viewMode === 'list' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('list')}
          >
            {t('views.list')}
          </Button>
          <Button
            variant={viewMode === 'board' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('board')}
          >
            {t('views.board')}
          </Button>
        </div>
        <Button onClick={onCreateTask} disabled={disableCreateTask}>
          {t('createTask')}
        </Button>
      </div>
    </div>
  );
};

export default TasksPageHeader;