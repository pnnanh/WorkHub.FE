/**
 * Checklist component
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import ChecklistItem from './ChecklistItem';
import type { TaskChecklistItem } from '../types';

interface ChecklistProps {
    items: TaskChecklistItem[];
    onAdd: (description: string) => void;
    onToggle: (id: string) => void;
    onDelete?: (id: string) => void;
    isAdding?: boolean;
    disabled?: boolean;
}

const Checklist: React.FC<ChecklistProps> = ({ items, onAdd, onToggle, onDelete, isAdding, disabled }) => {
    const { t } = useTranslation('tasks');
    const [newItem, setNewItem] = useState('');

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (newItem.trim()) {
            onAdd(newItem);
            setNewItem('');
        }
    };

    const completedCount = items.filter((i) => i.isCompleted).length;
    const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    // Sort items by order
    const sortedItems = [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">{t('checklist.title')}</h3>
                {items.length > 0 && (
                    <span className="text-sm text-muted-foreground">
                        {t('checklist.progress', { completed: completedCount, total: items.length, percent: progress })}
                    </span>
                )}
            </div>

            {items.length > 0 && (
                <div className="bg-border rounded-full h-2 w-full overflow-hidden">
                    <div
                        className="bg-emerald-500 h-full transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}

            <div className="space-y-1">
                {sortedItems.map((item) => (
                    <ChecklistItem
                        key={item.id}
                        item={item}
                        onToggle={onToggle}
                        onDelete={onDelete}
                        disabled={disabled}
                    />
                ))}
            </div>

            {!disabled && (
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        placeholder={t('checklist.addPlaceholder')}
                        className="flex-1"
                    />
                    <Button
                        type="submit"
                        isLoading={isAdding}
                        disabled={!newItem.trim() || isAdding}
                        size="sm"
                    >
                        {t('checklist.addButton')}
                    </Button>
                </form>
            )}
        </div>
    );
};

export default Checklist;



