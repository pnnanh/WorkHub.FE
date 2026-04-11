import React from 'react';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '../../../core/hooks/useApi';
import type { TaskStatistics } from '../types';
import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Spinner from '../../../shared/components/ui/Spinner';

interface TasksOverviewCardProps {
  stats?: TaskStatistics;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

const TasksOverviewCard: React.FC<TasksOverviewCardProps> = ({ stats, isLoading, error, onRetry }) => {
  const { t } = useTranslation('tasks');
  const typedStats = stats as any;
  const typedError = error as any;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('overview.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        {typedError && (
          <div className="space-y-2">
            <Alert variant="error" description={getApiErrorMessage(typedError)} />
            <Button variant="outline" size="sm" onClick={onRetry}>
              {t('refresh')}
            </Button>
          </div>
        )}
        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <Spinner />
          </div>
        )}
        {typedStats && !isLoading && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.total')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).totalTasks}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.toDo')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).todoCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.inProgress')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).inProgressCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.inReview')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).inReviewCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.done')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).doneCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="text-sm text-muted-foreground">{t('overview.cancelled')}</div>
              <div className="text-2xl font-semibold text-foreground">{(stats as any).cancelledCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-rose-50 p-4">
              <div className="text-sm text-rose-600">{t('overview.overdue')}</div>
              <div className="text-2xl font-semibold text-rose-700">{(stats as any).overdueCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-amber-50 p-4">
              <div className="text-sm text-amber-600">{t('overview.dueToday')}</div>
              <div className="text-2xl font-semibold text-amber-700">{(stats as any).dueTodayCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-primary/10 p-4">
              <div className="text-sm text-primary">{t('overview.dueThisWeek')}</div>
              <div className="text-2xl font-semibold text-primary">{(stats as any).dueThisWeekCount}</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TasksOverviewCard;