import { z } from 'zod';
import { EventType, LeaveType } from '../types/calendar.types';

export const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z.string().optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start time',
  }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end time',
  }),
  eventType: z.nativeEnum(EventType),
  location: z.string().optional(),
  isAllDay: z.boolean(),
  attendeeIds: z.array(z.string()).optional(),
}).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: 'End time must be after start time',
  path: ['endTime'],
});

export const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start time',
  }).optional(),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end time',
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
  message: 'End time must be after start time',
  path: ['endTime'],
});

export const addAttendeeSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export const markLeaveSchema = z.object({
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start date',
  }),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end date',
  }),
  leaveType: z.nativeEnum(LeaveType),
  description: z.string().optional(),
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

export type CreateEventFormData = z.infer<typeof createEventSchema>;
export type UpdateEventFormData = z.infer<typeof updateEventSchema>;
export type AddAttendeeFormData = z.infer<typeof addAttendeeSchema>;
export type MarkLeaveFormData = z.infer<typeof markLeaveSchema>;
