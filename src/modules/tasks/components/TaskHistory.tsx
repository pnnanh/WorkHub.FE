/**
 * TaskHistory component
 * Displays a list of changes made to a task
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatLocaleDate } from '@/core/utils/date.utils';
import type { TaskHistoryEntry } from '../types';

interface TaskHistoryProps {
    history: TaskHistoryEntry[];
    isLoading?: boolean;
}

const TaskHistory: React.FC<TaskHistoryProps> = ({ history, isLoading }) => {
    const { t } = useTranslation('tasks');

    if (isLoading) {
        return (
            <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-muted rounded-lg" />
                ))}
            </div>
        );
    }

    if (history.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">{t('history.empty')}</p>
            </div>
        );
    }

    const formatValue = (value?: string) => {
        if (!value) return <span className="text-muted-foreground italic">{t('history.none')}</span>;
        if (value.length > 50) return `${value.substring(0, 50)}...`;
        return <span className="font-medium text-foreground">{value}</span>;
    };

    const getHistoryMessage = (entry: TaskHistoryEntry) => {
        if (entry.oldValue && entry.newValue) {
            return t('history.changedFromTo', {
                user: entry.userName || entry.userId,
                action: entry.action.toLowerCase(),
                oldValue: entry.oldValue.length > 50 ? `${entry.oldValue.substring(0, 50)}...` : entry.oldValue,
                newValue: entry.newValue.length > 50 ? `${entry.newValue.substring(0, 50)}...` : entry.newValue,
            });
        }

        if (entry.newValue) {
            return t('history.changedTo', {
                user: entry.userName || entry.userId,
                action: entry.action.toLowerCase(),
            });
        }

        return t('history.performedAction', {
            user: entry.userName || entry.userId,
            action: entry.action.toLowerCase(),
        });
    };

    return (
        <div className="flow-root">
            <ul className="-mb-8">
                {history.map((entry, idx) => (
                    <li key={entry.id}>
                        <div className="relative pb-8">
                            {idx !== history.length - 1 ? (
                                <span
                                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-border"
                                    aria-hidden="true"
                                />
                            ) : null}
                            <div className="relative flex space-x-3">
                                <div>
                                    <span className="h-8 w-8 rounded-full bg-muted flex items-center justify-center ring-8 ring-white">
                                        <svg
                                            className="h-5 w-5 text-muted-foreground"
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </span>
                                </div>
                                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            <span className="font-medium text-foreground">
                                                {entry.userName || entry.userId}
                                            </span>{' '}
                                            {getHistoryMessage(entry).replace(`${entry.userName || entry.userId} `, '')}{' '}
                                            {entry.oldValue && (
                                                <>
                                                    {t('history.from')} {formatValue(entry.oldValue)} {t('history.to')}{' '}
                                                </>
                                            )}
                                            {entry.newValue && !entry.oldValue && <>{t('history.to')} </>}
                                            {entry.newValue && formatValue(entry.newValue)}
                                        </p>
                                    </div>
                                    <div className="whitespace-nowrap text-right text-sm text-muted-foreground">
                                        <time dateTime={entry.timestamp}>
                                            {formatLocaleDate(entry.timestamp)}
                                        </time>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TaskHistory;


