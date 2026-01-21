import { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Textarea } from '@/shared/components/ui/Textarea';
import { Label } from '@/shared/components/ui/Label';
import type { AddAgendaItemRequest } from '../types/meeting.types';

interface AddAgendaItemFormProps {
    onAdd: (data: AddAgendaItemRequest) => Promise<void>;
    isLoading?: boolean;
    nextOrder: number;
}

export const AddAgendaItemForm = ({ onAdd, isLoading, nextOrder }: AddAgendaItemFormProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [duration, setDuration] = useState('15');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        await onAdd({
            title,
            description,
            durationMinutes: parseInt(duration),
            order: nextOrder,
        });

        setTitle('');
        setDescription('');
        setDuration('15');
        setIsOpen(false);
    };

    if (!isOpen) {
        return (
            <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="w-full mt-2"
            >
                + Add Agenda Item
            </Button>
        );
    }

    return (
        <div className="bg-gray-50 p-4 rounded-lg mt-4 border border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="agenda-title">Title</Label>
                    <Input
                        id="agenda-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Agenda item title"
                        required
                    />
                </div>

                <div>
                    <Label htmlFor="agenda-duration">Duration (minutes)</Label>
                    <Input
                        id="agenda-duration"
                        type="number"
                        min="1"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-24"
                    />
                </div>

                <div>
                    <Label htmlFor="agenda-desc">Description (Optional)</Label>
                    <Textarea
                        id="agenda-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Additional details..."
                        rows={2}
                    />
                </div>

                <div className="flex gap-2 justify-end">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button type="submit" size="sm" isLoading={isLoading}>
                        Add Item
                    </Button>
                </div>
            </form>
        </div>
    );
};
