import { z } from 'zod';

export const positiveIntIdSchema = z.coerce
  .number({ invalid_type_error: 'ID must be a positive integer' })
  .int('ID must be an integer')
  .positive('ID must be a positive integer');

export const idParamSchema = z
  .object({
    id: positiveIntIdSchema,
  })
  .strict();

export const projectMemberParamsSchema = z
  .object({
    id: positiveIntIdSchema,
    memberId: positiveIntIdSchema,
  })
  .strict();

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((value) => {
    const parts = value.split('-').map(Number);
    const year = parts[0] ?? 0;
    const month = parts[1] ?? 0;
    const day = parts[2] ?? 0;
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, 'Invalid calendar date');
