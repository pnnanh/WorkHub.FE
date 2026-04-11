import React from 'react';
import { useTranslation } from 'react-i18next';
import { getDisplayErrorMessage } from '@/core/utils/error.utils';
import Alert from '@/shared/components/ui/Alert';
import { Button } from '@/shared/components/ui/Button';
import Loading from './Loading';
import EmptyState from './EmptyState';

interface DataStateProps {
  isLoading?: boolean;
  error?: unknown;
  isEmpty?: boolean;
  loadingText?: string;
  errorMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  retryLabel?: string;
  emptyActionLabel?: string;
  onRetry?: () => void;
  onEmptyAction?: () => void;
  loadingFallback?: React.ReactNode;
  children: React.ReactNode;
}

const DataState: React.FC<DataStateProps> = ({
  isLoading = false,
  error,
  isEmpty = false,
  loadingText,
  errorMessage,
  emptyTitle,
  emptyDescription,
  retryLabel,
  emptyActionLabel,
  onRetry,
  onEmptyAction,
  loadingFallback,
  children,
}) => {
  const { t } = useTranslation('common');

  if (isLoading) {
    return loadingFallback ?? <Loading text={loadingText ?? t('common.loading')} />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" description={getDisplayErrorMessage(error, errorMessage ?? t('errors.unknown'))} />
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            {retryLabel ?? t('common.retry')}
          </Button>
        )}
      </div>
    );
  }

  if (isEmpty && emptyTitle) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return <>{children}</>;
};

export default DataState;