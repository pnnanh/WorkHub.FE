import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';

interface MinutesEditorProps {
  initialMinutes?: string;
  onSave: (minutes: string) => void;
  isLoading?: boolean;
}

export const MinutesEditor = ({ initialMinutes = '', onSave, isLoading }: MinutesEditorProps) => {
  const { t } = useTranslation('meetings');
  const [minutes, setMinutes] = useState(initialMinutes);
  const [isEditing, setIsEditing] = useState(!initialMinutes);

  const handleSave = () => {
    onSave(minutes);
    setIsEditing(false);
  };

  if (!isEditing && minutes) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">{t('minutes.title')}</h3>
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            {t('actions.edit')}
          </Button>
        </div>
        <div className="bg-muted p-4 rounded-lg whitespace-pre-wrap">
          {minutes}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-lg">
        {initialMinutes ? t('minutes.editMinutes') : t('minutes.addMinutes')}
      </h3>
      <textarea
        className="w-full h-64 p-3 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        placeholder={t('minutes.placeholder')}
        value={minutes}
        onChange={(e) => setMinutes(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        {initialMinutes && (
          <Button variant="secondary" onClick={() => setIsEditing(false)}>
            {t('actions.cancel')}
          </Button>
        )}
        <Button onClick={handleSave} isLoading={isLoading} disabled={!minutes.trim()}>
          {t('minutes.save')}
        </Button>
      </div>
    </div>
  );
};


