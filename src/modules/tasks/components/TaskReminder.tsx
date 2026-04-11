/**
 * TaskReminder component
 * Allows setting and removing reminders for tasks
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

interface TaskReminderProps {
    currentReminder?: string;
    dueDate?: string;
    onSetReminder: (reminderAt: string) => void;
    onRemoveReminder: () => void;
    isLoading?: boolean;
    disabled?: boolean;
}

const TaskReminder: React.FC<TaskReminderProps> = ({
    currentReminder,
    dueDate,
    onSetReminder,
    onRemoveReminder,
    isLoading,
    disabled,
}) => {
    const { t } = useTranslation('tasks');
    const [isEditing, setIsEditing] = useState(false);
    const [reminderDate, setReminderDate] = useState('');
    const [reminderTime, setReminderTime] = useState('09:00');

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (reminderDate && reminderTime) {
            const reminderAt = new Date(`${reminderDate}T${reminderTime}`).toISOString();
            onSetReminder(reminderAt);
            setIsEditing(false);
            setReminderDate('');
            setReminderTime('09:00');
        }
    };

    const handleRemove = () => {
        onRemoveReminder();
        setIsEditing(false);
    };

    // Quick presets
    const setQuickReminder = (hours: number) => {
        const reminderAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
        onSetReminder(reminderAt);
    };

    // Minimum date is today
    const today = new Date().toISOString().split('T')[0];
    // Maximum date is due date if set
    const maxDate = dueDate ? new Date(dueDate).toISOString().split('T')[0] : undefined;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 text-amber-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                        />
                    </svg>
                    {t('reminder.title')}
                </h4>
                {!isEditing && !disabled && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                    >
                        {currentReminder ? t('reminder.change') : t('reminder.set')}
                    </Button>
                )}
            </div>

            {currentReminder && !isEditing && (
                <div className="flex items-center justify-between bg-amber-50 rounded-lg p-3 border border-amber-200">
                    <div className="flex items-center gap-2">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-amber-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <span className="text-sm text-amber-800">
                            {formatLocaleDateTime(currentReminder, { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                    </div>
                    {!disabled && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleRemove}
                            isLoading={isLoading}
                            className="text-amber-600 hover:text-red-600"
                        >
                            {t('reminder.remove')}
                        </Button>
                    )}
                </div>
            )}

            {!currentReminder && !isEditing && (
                <p className="text-sm text-muted-foreground">{t('reminder.none')}</p>
            )}

            {isEditing && (
                <div className="space-y-3 bg-muted rounded-lg p-3 border border-border">
                    {/* Quick presets */}
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setQuickReminder(1)}
                            disabled={isLoading}
                        >
                            {t('reminder.quick.oneHour')}
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setQuickReminder(24)}
                            disabled={isLoading}
                        >
                            {t('reminder.quick.tomorrow')}
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setQuickReminder(48)}
                            disabled={isLoading}
                        >
                            {t('reminder.quick.twoDays')}
                        </Button>
                    </div>

                    <div className="border-t border-border pt-3">
                        <p className="text-xs text-muted-foreground mb-2">{t('reminder.customPrompt')}</p>
                        <form onSubmit={handleSubmit} className="space-y-2">
                            <div className="flex gap-2">
                                <Input
                                    type="date"
                                    value={reminderDate}
                                    onChange={(e) => setReminderDate(e.target.value)}
                                    min={today}
                                    max={maxDate}
                                    className="flex-1"
                                />
                                <Input
                                    type="time"
                                    value={reminderTime}
                                    onChange={(e) => setReminderTime(e.target.value)}
                                    className="w-32"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    type="submit"
                                    size="sm"
                                    isLoading={isLoading}
                                    disabled={!reminderDate || !reminderTime || isLoading}
                                >
                                    {t('reminder.set')}
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsEditing(false)}
                                >
                                    {t('reminder.cancel')}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskReminder;


