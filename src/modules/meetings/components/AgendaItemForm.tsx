import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Textarea } from '@/shared/components/ui/Textarea';
import { Label } from '@/shared/components/ui/Label';
import type { AddAgendaItemRequest, AgendaItem } from '../types/meeting.types';

interface AgendaItemFormProps {
    onSave: (data: AddAgendaItemRequest) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    initialData?: AgendaItem;
    nextOrder: number;
}

export const AgendaItemForm = ({
    onSave,
    onCancel,
    isLoading,
    initialData,
    nextOrder
}: AgendaItemFormProps) => {
    const { t } = useTranslation('meetings');
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [duration, setDuration] = useState(initialData ? initialData.durationMinutes.toString() : '15');

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setDescription(initialData.description || '');
            setDuration(initialData.durationMinutes.toString());
        }
    }, [initialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        await onSave({
            title,
            description,
            durationMinutes: parseInt(duration),
            order: initialData ? initialData.order : nextOrder,
        });
    };

    return (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">
                {initialData ? t('agenda.editAgendaItem') : t('agenda.newAgendaItem')}
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <Label htmlFor="agenda-title" className="text-slate-700">{t('agenda.itemTitle')}</Label>
                    <Input
                        id="agenda-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t('agenda.itemTitlePlaceholder')}
                        required
                        className="bg-white"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="agenda-duration" className="text-slate-700">{t('agenda.itemDuration')}</Label>
                        <Input
                            id="agenda-duration"
                            type="number"
                            min="1"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="bg-white"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="agenda-desc" className="text-slate-700">{t('agenda.itemDescription')}</Label>
                    <Textarea
                        id="agenda-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t('agenda.itemDescriptionPlaceholder')}
                        rows={3}
                        className="bg-white"
                    />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        {t('actions.cancel')}
                    </Button>
                    <Button
                        type="submit"
                        isLoading={isLoading}
                        disabled={!title.trim()}
                    >
                        {initialData ? t('agenda.saveChanges') : t('agenda.addToAgenda')}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AgendaItemForm;
