import { z } from 'zod';
import type { TFunction } from 'i18next';

type MeetingsTranslator = TFunction<'meetings'>;

const buildMeetingSchemas = (t: MeetingsTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const titleLabel = t('form.title', { defaultValue: 'Title' });
  const descriptionLabel = t('form.description', { defaultValue: 'Description' });
  const startTimeLabel = t('form.startTime', { defaultValue: 'Start Time' });
  const endTimeLabel = t('form.endTime', { defaultValue: 'End Time' });

  const createMeetingSchema = z.object({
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
    location: z.string().optional(),
    meetingUrl: z.string().url(message('validation.invalidUrl', 'Invalid URL')).optional().or(z.literal('')),
    attendeeIds: z.array(z.string()).min(1, message('validation.atLeastOneAttendee', 'At least one attendee is required')),
    requiredAttendeeIds: z.array(z.string()).optional(),
  }).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: message('validation.endAfterStart', '{{end}} must be after {{start}}', { end: endTimeLabel, start: startTimeLabel }),
    path: ['endTime'],
  });

  const addAgendaItemSchema = z.object({
    title: z.string()
      .min(1, message('validation.requiredField', '{{field}} is required', { field: t('agenda.itemTitle', { defaultValue: 'Title' }) }))
      .max(200, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('agenda.itemTitle', { defaultValue: 'Title' }), max: 200 })),
    description: z.string().max(1000).optional(),
    durationMinutes: z.number().min(1, message('validation.durationMin', 'Duration must be at least 1 minute')),
    order: z.number().min(0),
  });

  const addMinutesSchema = z.object({
    minutes: z.string().min(1, message('validation.minutesRequired', 'Minutes cannot be empty')),
    actionItems: z.array(
      z.object({
        description: z.string().min(1, message('validation.requiredField', '{{field}} is required', { field: descriptionLabel })).max(500),
        assignedToId: z.string().optional(),
        dueDate: z.string().refine((val) => !val || !isNaN(Date.parse(val)), {
          message: message('validation.invalidDueDate', 'Invalid due date'),
        }).optional(),
      })
    ).optional(),
  });

  const rescheduleMeetingSchema = z.object({
    startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: startTimeLabel }),
    }),
    endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: message('validation.invalidDateTime', 'Invalid {{field}}', { field: endTimeLabel }),
    }),
  }).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: message('validation.endAfterStart', '{{end}} must be after {{start}}', { end: endTimeLabel, start: startTimeLabel }),
    path: ['endTime'],
  });

  return {
    createMeetingSchema,
    addAgendaItemSchema,
    addMinutesSchema,
    rescheduleMeetingSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as MeetingsTranslator;

const defaultSchemas = buildMeetingSchemas(defaultTranslator);

export const {
  createMeetingSchema,
  addAgendaItemSchema,
  addMinutesSchema,
  rescheduleMeetingSchema,
} = defaultSchemas;

export const createMeetingSchemas = (t: MeetingsTranslator) => buildMeetingSchemas(t);

export type CreateMeetingFormData = z.infer<typeof createMeetingSchema>;
export type AddAgendaItemFormData = z.infer<typeof addAgendaItemSchema>;
export type AddMinutesFormData = z.infer<typeof addMinutesSchema>;
export type RescheduleMeetingFormData = z.infer<typeof rescheduleMeetingSchema>;
