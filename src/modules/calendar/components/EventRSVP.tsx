import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { AttendeeResponseStatus } from '../types/calendar.types';
import clsx from 'clsx';

interface EventRSVPProps {
    currentStatus?: AttendeeResponseStatus;
    onRespond: (status: AttendeeResponseStatus) => void;
    isLoading?: boolean;
}

export const EventRSVP: React.FC<EventRSVPProps> = ({
    currentStatus,
    onRespond,
    isLoading,
}) => {
    const { t } = useTranslation('calendar');
    const options = [
        {
            status: AttendeeResponseStatus.Accepted,
            label: t('actions.accept'),
            color: 'bg-green-600 hover:bg-green-700 text-white',
            activeColor: 'ring-2 ring-green-500 ring-offset-2 bg-green-700 text-white',
        },
        {
            status: AttendeeResponseStatus.Tentative,
            label: t('actions.maybe'),
            color: 'bg-yellow-500 hover:bg-yellow-600 text-white',
            activeColor: 'ring-2 ring-yellow-400 ring-offset-2 bg-yellow-600 text-white',
        },
        {
            status: AttendeeResponseStatus.Declined,
            label: t('actions.decline'),
            color: 'bg-red-600 hover:bg-red-700 text-white',
            activeColor: 'ring-2 ring-red-500 ring-offset-2 bg-red-700 text-white',
        },
    ];

    return (
        <div className="bg-muted border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
                {t('yourResponse')}
            </h3>
            <div className="flex flex-wrap gap-3">
                {options.map((option) => (
                    <Button
                        key={option.status}
                        onClick={() => onRespond(option.status)}
                        isLoading={isLoading && currentStatus === option.status}
                        disabled={isLoading}
                        className={clsx(
                            'px-6 py-2 transition-all duration-200',
                            currentStatus === option.status ? option.activeColor : 'bg-card text-card-foreground border border-border hover:bg-accent'
                        )}
                        variant="ghost"
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
            {currentStatus !== undefined && currentStatus !== AttendeeResponseStatus.Pending && (
                <p className="mt-3 text-xs text-muted-foreground">
                    {t('youResponded')}: <span className="font-medium">{t(`responseStatus.${AttendeeResponseStatus[currentStatus].toLowerCase()}`)}</span>
                </p>
            )}
        </div>
    );
};

export default EventRSVP;

