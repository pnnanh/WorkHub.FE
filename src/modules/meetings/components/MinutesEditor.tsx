import { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';

interface MinutesEditorProps {
  initialMinutes?: string;
  onSave: (minutes: string) => void;
  isLoading?: boolean;
}

export const MinutesEditor = ({ initialMinutes = '', onSave, isLoading }: MinutesEditorProps) => {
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
          <h3 className="font-semibold text-lg">Meeting Minutes</h3>
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
          {minutes}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-lg">
        {initialMinutes ? 'Edit Meeting Minutes' : 'Add Meeting Minutes'}
      </h3>
      <textarea
        className="w-full h-64 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Enter meeting minutes, key discussion points, and decisions made..."
        value={minutes}
        onChange={(e) => setMinutes(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        {initialMinutes && (
          <Button variant="secondary" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        )}
        <Button onClick={handleSave} isLoading={isLoading} disabled={!minutes.trim()}>
          Save Minutes
        </Button>
      </div>
    </div>
  );
};
