/**
 * Validation utilities
 */

import { z } from 'zod';

/**
 * Helper to build a Zod string schema with common options
 */
export const stringField = (label: string, min = 1, max = 255) =>
  z
    .string()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

/**
 * Email schema
 */
export const emailField = () =>
  z.string().email('Invalid email address').max(320, 'Email is too long');

/**
 * Password schema with basic strength
 */
export const passwordField = (min = 8, max = 128) =>
  z
    .string()
    .min(min, `Password must be at least ${min} characters`)
    .max(max, `Password must be at most ${max} characters`)
    .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, 'Password must include upper, lower, and number');

/**
 * Optional string schema
 */
export const optionalString = (max = 255) => z.string().max(max).optional();

/**
 * Phone schema (simple international pattern)
 * Accepts empty string (treated as "not provided") or a valid phone number.
 */
export const phoneField = () =>
  z
    .string()
    .regex(/^$|^[+]?\d[\d\s-]{6,20}$/i, 'Invalid phone number')
    .transform((val) => (val === '' ? undefined : val))
    .optional();

/**
 * ID schema (UUID or general non-empty)
 */
export const idField = () => z.string().min(1, 'Invalid identifier');

/**
 * Pagination params schema
 */
export const paginationSchema = z.object({
  pageNumber: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().optional(),
});

/**
 * Utility to merge schemas
 */
export const mergeSchemas = <T extends z.ZodRawShape>(...schemas: Array<z.ZodObject<T>>) =>
  schemas.reduce((acc, schema) => acc.merge(schema), z.object({}) as z.ZodObject<T>);

export default {
  stringField,
  emailField,
  passwordField,
  optionalString,
  phoneField,
  idField,
  paginationSchema,
  mergeSchemas,
};
