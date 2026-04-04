/**
 * Validation utilities
 * 
 * These helpers are designed to work with i18n validation message patterns.
 * 
 * Usage Pattern (i18n validators):
 * ```typescript
 * const buildSchemas = (t: TFunction<'moduleName'>) => {
 *   const message = (key, defaultValue, options) => t(key, { defaultValue, ...options });
 *   
 *   return {
 *     mySchema: z.object({
 *       email: emailField({
 *         invalid: message('validation.invalidEmail', 'Invalid email'),
 *         tooLong: message('validation.emailTooLong', 'Email is too long'),
 *       }),
 *       name: stringField('Name', 1, 100, {
 *         min: message('validation.requiredField', '{{field}} is required', { field: 'Name' }),
 *         max: message('validation.maxLength', '...', { field: 'Name', max: 100 }),
 *       }),
 *     }),
 *   };
 * };
 * ```
 * 
 * Form usage:
 * ```typescript
 * const MyForm = () => {
 *   const { t, i18n } = useTranslation('moduleName');
 *   
 *   // Schema regenerates when language changes
 *   const { mySchema } = useMemo(
 *     () => buildSchemas(t),
 *     [t, i18n.language]
 *   );
 *   
 *   const form = useForm({
 *     resolver: zodResolver(mySchema),
 *   });
 *   // ...
 * };
 * ```
 * 
 * See: src/core/utils/I18N_VALIDATOR_PATTERN.md for full pattern guide
 */

import { z } from 'zod';

type StringFieldMessages = {
  min?: string;
  max?: string;
};

type EmailFieldMessages = {
  invalid?: string;
  tooLong?: string;
};

type PasswordFieldMessages = {
  min?: string;
  max?: string;
  pattern?: string;
};

type PhoneFieldMessages = {
  invalid?: string;
};

/**
 * Helper to build a Zod string schema with common options
 */
export const stringField = (label: string, min = 1, max = 255, messages?: StringFieldMessages) =>
  z
    .string()
    .min(min, messages?.min ?? `${label} must be at least ${min} characters`)
    .max(max, messages?.max ?? `${label} must be at most ${max} characters`);

/**
 * Email schema
 */
export const emailField = (messages?: EmailFieldMessages) =>
  z.string().email(messages?.invalid ?? 'Invalid email address').max(320, messages?.tooLong ?? 'Email is too long');

/**
 * Password schema with basic strength
 */
export const passwordField = (min = 8, max = 128, messages?: PasswordFieldMessages) =>
  z
    .string()
    .min(min, messages?.min ?? `Password must be at least ${min} characters`)
    .max(max, messages?.max ?? `Password must be at most ${max} characters`)
    .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, messages?.pattern ?? 'Password must include upper, lower, and number');

/**
 * Optional string schema
 */
export const optionalString = (max = 255) => z.string().max(max).optional();

/**
 * Phone schema (simple international pattern)
 * Accepts empty string (treated as "not provided") or a valid phone number.
 */
export const phoneField = (messages?: PhoneFieldMessages) =>
  z
    .string()
    .regex(/^$|^[+]?\d[\d\s-]{6,20}$/i, messages?.invalid ?? 'Invalid phone number')
    .transform((val) => (val === '' ? undefined : val))
    .optional();

/**
 * ID schema (UUID or general non-empty)
 */
export const idField = (message = 'Invalid identifier') => z.string().min(1, message);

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
