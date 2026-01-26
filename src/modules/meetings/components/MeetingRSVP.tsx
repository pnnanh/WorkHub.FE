import React from 'react';
import { Button } from '@/shared/components/ui/Button';
import { AttendeeResponseStatus } from '../types/meeting.types';
import clsx from 'clsx';

interface MeetingRSVPProps {
    currentStatus?: AttendeeResponseStatus;
    onRespond: (status: AttendeeResponseStatus) => void;
    isLoading?: boolean;
}

export const MeetingRSVP: React.FC<MeetingRSVPProps> = ({
    currentStatus,
    onRespond,
    isLoading,
}) => {
    const options = [
        {
            status: AttendeeResponseStatus.Accepted,
            label: 'Accept',
            activeColor: 'ring-2 ring-green-500 ring-offset-2 bg-green-50 text-green-700 border-green-200',
        },
        {
            status: AttendeeResponseStatus.Tentative,
            label: 'Maybe',
            activeColor: 'ring-2 ring-yellow-400 ring-offset-2 bg-yellow-50 text-yellow-700 border-yellow-200',
        },
        {
            status: AttendeeResponseStatus.Declined,
            label: 'Decline',
            activeColor: 'ring-2 ring-red-500 ring-offset-2 bg-red-50 text-red-700 border-red-200',
        },
    ];

    const getStatusLabel = (status: AttendeeResponseStatus) => {
        switch (status) {
            case AttendeeResponseStatus.Accepted: return 'Accepted';
            case AttendeeResponseStatus.Declined: return 'Declined';
            case AttendeeResponseStatus.Tentative: return 'Tentative';
            case AttendeeResponseStatus.Pending: return 'Pending';
            default: return 'Unknown';
        }
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">
                Meeting Attendance
            </h3>
            <div className="flex flex-wrap gap-3">
                {options.map((option) => (
                    <Button
                        key={option.status}
                        onClick={() => onRespond(option.status)}
                        isLoading={isLoading && currentStatus === option.status}
                        disabled={isLoading}
                        className={clsx(
                            'px-6 py-2 transition-all duration-200 min-w-[100px]',
                            currentStatus === option.status
                                ? option.activeColor
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                        )}
                        variant="ghost"
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
            {currentStatus !== undefined && currentStatus !== AttendeeResponseStatus.Pending && (
                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span>Current status: <span className="font-semibold text-slate-700">{getStatusLabel(currentStatus)}</span></span>
                </div>
            )}
        </div>
    );
};

export default MeetingRSVP;
