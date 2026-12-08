import { z } from 'zod';
import { isoDateSchema, positiveIntIdSchema } from './common.schema';

export const taskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'DONE']);
export const taskPrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH']);

const uniqueAssigneeIdsSchema = z
  .array(positiveIntIdSchema)
  .max(50, 'Too many assignees')
  .transform((ids) => Array.from(new Set(ids)));

export const createTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title is required').max(160, 'Task title must be at most 160 characters'),
    description: z.string().trim().max(5000, 'Description must be at most 5000 characters').default(''),
    status: taskStatusSchema.default('TODO'),
    priority: taskPrioritySchema.default('MEDIUM'),
    dueDate: isoDateSchema.nullable().optional().default(null),
    assigneeIds: uniqueAssigneeIdsSchema.optional().default([]),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title cannot be empty').max(160, 'Task title must be at most 160 characters').optional(),
    description: z.string().trim().max(5000, 'Description must be at most 5000 characters').optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: isoDateSchema.nullable().optional(),
    assigneeIds: uniqueAssigneeIdsSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.priority !== undefined ||
      data.dueDate !== undefined ||
      data.assigneeIds !== undefined,
    { message: 'At least one field must be provided for update' },
  );

export const moveTaskSchema = z
  .object({
    status: taskStatusSchema,
    position: z.number().int('Position must be an integer').min(0, 'Position must be non-negative'),
  })
  .strict();

export const taskFilterQuerySchema = z
  .object({
    search: z.string().trim().max(120, 'Search query too long').optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    assigneeId: positiveIntIdSchema.optional(),
    dueDate: z.union([z.literal('today'), isoDateSchema]).optional(),
  })
  .strict();

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
export type TaskFilterQuery = z.infer<typeof taskFilterQuerySchema>;
