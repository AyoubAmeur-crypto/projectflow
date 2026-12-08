import { z, ZodTypeAny } from 'zod';
import { ValidationError } from '../exceptions/app-error';

export function parseSchema<T extends ZodTypeAny>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join('.') : 'root',
      message: issue.message,
    }));
    throw new ValidationError('Invalid request payload', details);
  }
  return result.data;
}
