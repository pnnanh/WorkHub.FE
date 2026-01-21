/**
 * ChecklistItem component
 */

import React from 'react';
import Checkbox from '../../../shared/components/ui/Checkbox';
import type { TaskChecklistItem } from '../types';

interface ChecklistItemProps {
    item: TaskChecklistItem;
    onToggle: (id: string) => void;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, onToggle }) => {
    return (
        <div className="flex items-center gap-2 py-2 group">
            <Checkbox
                checked={item.isCompleted}
                onChange={() => onToggle(item.id)}
                id={`checklist-item-${item.id}`}
            />
            <label
                htmlFor={`checklist-item-${item.id}`}
                className={`flex-1 text-sm cursor-pointer select-none transition-colors ${item.isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
            >
                {item.description}
            </label>
        </div>
    );
};

export default ChecklistItem;
