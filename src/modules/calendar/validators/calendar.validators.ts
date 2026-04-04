import { z } from 'zod';
import type { TFunction } from 'i18next';
import { EventType, LeaveType } from '../types/calendar.types';

type CalendarTranslator = TFunction<'calendar'>;

const buildCalendarSchemas = (t: CalendarTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const titleLabel = t('form.title', { defaultValue: 'Title' });
  const startTimeLabel = t('form.startTime', { defaultValue: 'Start Time' });
  const endTimeLabel = t('form.endTime', { defaultValue: 'End Time' });

  const createEventSchema = z.object({
    title: z.string()
      .min(1, message('validation.requiredField', '{{field}} is required', { field: titleLabel }))
      .max(200, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: titleLabel, max: 200 })),
    description: z.string().optional(),
    startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: startTimeLabel }),
    }),
    endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: endTimeLabel }),
    }),
    eventType: z.nativeEnum(EventType),
    location: z.string().optional(),
    isAllDay: z.boolean(),
    attendeeIds: z.array(z.string()).optional(),
  }).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: message('validation.endAfterStart', '{{end}} must be after {{start}}', { end: endTimeLabel, start: startTimeLabel }),
    path: ['endTime'],
  });

  const updateEventSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().optional(),
    startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: startTimeLabel }),
    }).optional(),
    endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: endTimeLabel }),
    }).optional(),
    eventType: z.nativeEnum(EventType).optional(),
    location: z.string().optional(),
    isAllDay: z.boolean().optional(),
  }).refine((data) => {
    if (data.startTime && data.endTime) {
      return new Date(data.endTime) > new Date(data.startTime);
    }
    return true;
  }, {
    message: message('validation.endAfterStart', '{{end}} must be after {{start}}', { end: endTimeLabel, start: startTimeLabel }),
    path: ['endTime'],
  });

  const addAttendeeSchema = z.object({
    userId: z.string().min(1, message('validation.requiredField', '{{field}} is required', { field: t('availability.selectUser', { defaultValue: 'User ID' }) })),
  });

  const markLeaveSchema = z.object({
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDate', 'Invalid {{field}}', { field: t('form.startDate', { defaultValue: 'Start Date' }) }),
    }),
    endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDate', 'Invalid {{field}}', { field: t('form.endDate', { defaultValue: 'End Date' }) }),
    }),
    leaveType: z.nativeEnum(LeaveType),
    description: z.string().optional(),
  }).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: message('validation.endDateAfterStartDate', '{{end}} must be on or after {{start}}', {
      end: t('form.endDate', { defaultValue: 'End Date' }),
      start: t('form.startDate', { defaultValue: 'Start Date' }),
    }),
    path: ['endDate'],
  });

  return {
    createEventSchema,
    updateEventSchema,
    addAttendeeSchema,
    markLeaveSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as CalendarTranslator;

const defaultSchemas = buildCalendarSchemas(defaultTranslator);

export const {
  createEventSchema,
  updateEventSchema,
  addAttendeeSchema,
  markLeaveSchema,
} = defaultSchemas;

export const createCalendarSchemas = (t: CalendarTranslator) => buildCalendarSchemas(t);

export type CreateEventFormData = z.infer<typeof createEventSchema>;
export type UpdateEventFormData = z.infer<typeof updateEventSchema>;
export type AddAttendeeFormData = z.infer<typeof addAttendeeSchema>;
export type MarkLeaveFormData = z.infer<typeof markLeaveSchema>;
