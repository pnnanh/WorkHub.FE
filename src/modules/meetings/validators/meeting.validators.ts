import { z } from 'zod';

export const createMeetingSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z.string().optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start time',
  }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end time',
  }),
  location: z.string().optional(),
  meetingUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  attendeeIds: z.array(z.string()).min(1, 'At least one attendee is required'),
  requiredAttendeeIds: z.array(z.string()).optional(),
}).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: 'End time must be after start time',
  path: ['endTime'],
});

export const addAgendaItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z.string().max(1000).optional(),
  durationMinutes: z.number().min(1, 'Duration must be at least 1 minute'),
  order: z.number().min(0),
});

export const addMinutesSchema = z.object({
  minutes: z.string().min(1, 'Minutes cannot be empty'),
  actionItems: z.array(
    z.object({
      description: z.string().min(1, 'Description is required').max(500),
      assignedToId: z.string().optional(),
      dueDate: z.string().refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Invalid due date',
      }).optional(),
    })
  ).optional(),
});

export const rescheduleMeetingSchema = z.object({
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start time',
  }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end time',
  }),
}).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: 'End time must be after start time',
  path: ['endTime'],
});

export type CreateMeetingFormData = z.infer<typeof createMeetingSchema>;
export type AddAgendaItemFormData = z.infer<typeof addAgendaItemSchema>;
export type AddMinutesFormData = z.infer<typeof addMinutesSchema>;
export type RescheduleMeetingFormData = z.infer<typeof rescheduleMeetingSchema>;
