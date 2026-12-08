import { z } from 'zod';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a 6-digit hex code like #5030E5')
  .transform((val) => val.toUpperCase());

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1, 'Project name is required').max(120, 'Project name must be at most 120 characters'),
    description: z.string().trim().max(2000, 'Description must be at most 2000 characters').default(''),
    color: hexColorSchema.default('#5030E5'),
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1, 'Project name cannot be empty').max(120, 'Project name must be at most 120 characters').optional(),
    description: z.string().trim().max(2000, 'Description must be at most 2000 characters').optional(),
    color: hexColorSchema.optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.description !== undefined || data.color !== undefined, {
    message: 'At least one field (name, description, color) must be provided',
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
