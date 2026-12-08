import { z } from 'zod';
import { positiveIntIdSchema } from './common.schema';

export const addProjectMemberSchema = z
  .object({
    memberId: positiveIntIdSchema,
  })
  .strict();

export const createCommentSchema = z
  .object({
    memberId: positiveIntIdSchema,
    body: z.string().trim().min(1, 'Comment body is required').max(2000, 'Comment must be at most 2000 characters'),
  })
  .strict();

export type AddProjectMemberInput = z.infer<typeof addProjectMemberSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
