import React, { useState } from 'react';
import { MinutesEditor } from './MinutesEditor';
import { ActionItemsList } from './ActionItemsList';
import type { ActionItem } from '../types/meeting.types';

interface MeetingMinutesManagerProps {
    initialMinutes?: string;
    actionItems: ActionItem[];
    onSaveMinutes: (minutes: string) => Promise<void>;
    onAddActionItem?: (description: string) => Promise<void>;
    isEditable?: boolean;
}

export const MeetingMinutesManager: React.FC<MeetingMinutesManagerProps> = ({
    initialMinutes,
    actionItems,
    onSaveMinutes,
    onAddActionItem,
    isEditable,
}) => {
    const [activeTab, setActiveTab] = useState<'minutes' | 'actions'>('minutes');

    return (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="flex border-b border-border">
                <button
                    onClick={() => setActiveTab('minutes')}
                    className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'minutes'
                        ? 'text-primary border-b-2 border-primary bg-primary/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                >
                    Minutes & Summary
                </button>
                <button
                    onClick={() => setActiveTab('actions')}
                    className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'actions'
                        ? 'text-primary border-b-2 border-primary bg-primary/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                >
                    Action Items
                    {actionItems.length > 0 && (
                        <span className="ml-2 px-1.5 py-0.5 rounded-full bg-muted text-[10px] text-muted-foreground">
                            {actionItems.length}
                        </span>
                    )}
                </button>
            </div>

            <div className="p-6">
                {activeTab === 'minutes' ? (
                    <MinutesEditor
                        initialMinutes={initialMinutes}
                        onSave={onSaveMinutes}
                    />
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-foreground">Meeting Takeaways</h3>
                            {isEditable && onAddActionItem && (
                                <p className="text-xs text-muted-foreground italic">Add items to track following steps</p>
                            )}
                        </div>
                        <ActionItemsList items={actionItems} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MeetingMinutesManager;


