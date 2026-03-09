/**
 * ChecklistItem component
 */

import React from 'react';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Button from '../../../shared/components/ui/Button';
import type { TaskChecklistItem } from '../types';

interface ChecklistItemProps {
    item: TaskChecklistItem;
    onToggle: (id: string) => void;
    onDelete?: (id: string) => void;
    disabled?: boolean;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, onToggle, onDelete, disabled }) => {
    return (
        <div className="flex items-center gap-2 py-2 group">
            <Checkbox
                checked={item.isCompleted}
                onChange={() => onToggle(item.id)}
                id={`checklist-item-${item.id}`}
                disabled={disabled}
            />
            <label
                htmlFor={`checklist-item-${item.id}`}
                className={`flex-1 text-sm cursor-pointer select-none transition-colors ${item.isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
                    }`}
            >
                {item.description}
            </label>
            {onDelete && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(item.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500"
                    disabled={disabled}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </Button>
            )}
        </div>
    );
};

export default ChecklistItem;



