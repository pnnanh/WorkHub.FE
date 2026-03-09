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

    const syncFromInitialData = (data: AgendaItem) => {
        setTitle(data.title);
        setDescription(data.description || '');
        setDuration(data.durationMinutes.toString());
    };

    useEffect(() => {
        if (initialData) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            syncFromInitialData(initialData);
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
        <div className="bg-muted p-6 rounded-xl border border-border shadow-sm">
            <h4 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
                {initialData ? t('agenda.editAgendaItem') : t('agenda.newAgendaItem')}
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <Label htmlFor="agenda-title" className="text-foreground">{t('agenda.itemTitle')}</Label>
                    <Input
                        id="agenda-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t('agenda.itemTitlePlaceholder')}
                        required
                        className="bg-card"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="agenda-duration" className="text-foreground">{t('agenda.itemDuration')}</Label>
                        <Input
                            id="agenda-duration"
                            type="number"
                            min="1"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="bg-card"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="agenda-desc" className="text-foreground">{t('agenda.itemDescription')}</Label>
                    <Textarea
                        id="agenda-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t('agenda.itemDescriptionPlaceholder')}
                        rows={3}
                        className="bg-card"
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


