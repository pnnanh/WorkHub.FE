import React, { useState } from 'react';
import { AgendaList } from './AgendaList';
import { AgendaItemForm } from './AgendaItemForm';
import { Button } from '@/shared/components/ui/Button';
import type { AgendaItem, AddAgendaItemRequest } from '../types/meeting.types';

interface MeetingAgendaManagerProps {
    items: AgendaItem[];
    onAdd: (data: AddAgendaItemRequest) => Promise<void>;
    onUpdate: (itemId: string, data: Partial<AddAgendaItemRequest>) => Promise<void>;
    onDelete: (itemId: string) => Promise<void>;
    isEditable?: boolean;
}

export const MeetingAgendaManager: React.FC<MeetingAgendaManagerProps> = ({
    items,
    onAdd,
    onUpdate,
    onDelete,
    isEditable,
}) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingItem, setEditingItem] = useState<AgendaItem | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleAdd = async (data: AddAgendaItemRequest) => {
        setIsLoading(true);
        try {
            await onAdd(data);
            setIsAdding(false);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = async (data: AddAgendaItemRequest) => {
        if (!editingItem) return;
        setIsLoading(true);
        try {
            await onUpdate(editingItem.id, data);
            setEditingItem(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (itemId: string) => {
        if (window.confirm('Are you sure you want to remove this agenda item?')) {
            setIsLoading(true);
            try {
                await onDelete(itemId);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const nextOrder = items.length > 0
        ? Math.max(...items.map(i => i.order)) + 1
        : 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Agenda
                </h3>
                {isEditable && !isAdding && !editingItem && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsAdding(true)}
                    >
                        Add Item
                    </Button>
                )}
            </div>

            {isAdding && (
                <AgendaItemForm
                    onSave={handleAdd}
                    onCancel={() => setIsAdding(false)}
                    isLoading={isLoading}
                    nextOrder={nextOrder}
                />
            )}

            {editingItem && (
                <AgendaItemForm
                    initialData={editingItem}
                    onSave={handleUpdate}
                    onCancel={() => setEditingItem(null)}
                    isLoading={isLoading}
                    nextOrder={editingItem.order}
                />
            )}

            <AgendaList
                items={items}
                isEditable={isEditable && !isAdding && !editingItem}
                onEdit={setEditingItem}
                onDelete={handleDelete}
            />
        </div>
    );
};

export default MeetingAgendaManager;
