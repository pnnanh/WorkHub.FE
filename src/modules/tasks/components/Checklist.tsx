/**
 * Checklist component
 */

import React, { useState } from 'react';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import ChecklistItem from './ChecklistItem';
import type { TaskChecklistItem } from '../types';

interface ChecklistProps {
    items: TaskChecklistItem[];
    onAdd: (description: string) => void;
    onToggle: (id: string) => void;
    isAdding?: boolean;
}

const Checklist: React.FC<ChecklistProps> = ({ items, onAdd, onToggle, isAdding }) => {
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

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Checklist</h3>
                {items.length > 0 && (
                    <span className="text-sm text-slate-500">
                        {completedCount}/{items.length} ({progress}%)
                    </span>
                )}
            </div>

            {items.length > 0 && (
                <div className="bg-slate-200 rounded-full h-2 w-full overflow-hidden">
                    <div
                        className="bg-emerald-500 h-full transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}

            <div className="space-y-1">
                {items.map((item) => (
                    <ChecklistItem key={item.id} item={item} onToggle={onToggle} />
                ))}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <Input
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    placeholder="Add an item..."
                    className="flex-1"
                />
                <Button
                    type="submit"
                    isLoading={isAdding}
                    disabled={!newItem.trim() || isAdding}
                    size="sm"
                >
                    Add
                </Button>
            </form>
        </div>
    );
};

export default Checklist;
