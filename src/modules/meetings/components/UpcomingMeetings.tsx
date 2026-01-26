import React from 'react';
import { Meeting, MeetingStatus } from '../types/meeting.types';
import Button from '@/shared/components/ui/Button';
import { useNavigate } from 'react-router-dom';

interface UpcomingMeetingsProps {
    meetings: Meeting[];
    isLoading?: boolean;
}

export const UpcomingMeetings: React.FC<UpcomingMeetingsProps> = ({
    meetings,
    isLoading,
}) => {
    const navigate = useNavigate();

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
        });
    };

    if (isLoading) {
        return (
            <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-xl" />
                ))}
            </div>
        );
    }

    if (meetings.length === 0) {
        return (
            <div className="text-center py-10 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                <p className="text-sm text-slate-500">No upcoming meetings scheduled.</p>
                <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => navigate('/meetings')}
                >
                    View all
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {meetings.map((meeting) => (
                <div
                    key={meeting.id}
                    className="group flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer"
                    onClick={() => navigate(`/meetings/${meeting.id}`)}
                >
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-indigo-50 text-indigo-700 font-bold">
                        <span className="text-xs uppercase leading-none">
                            {formatDate(meeting.startTime).split(' ')[0]}
                        </span>
                        <span className="text-lg">
                            {formatDate(meeting.startTime).split(' ')[1]}
                        </span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                            {meeting.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>
                                {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}
                            </span>
                        </div>
                        {meeting.location && (
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="truncate">{meeting.location}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex-shrink-0">
                        {meeting.status === MeetingStatus.InProgress && (
                            <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default UpcomingMeetings;
