import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Project } from '../../types/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';

const projectSchema = z.object({
  name: z.string().trim().min(1, 'Project name is required').max(120, 'Max 120 characters'),
  description: z.string().trim().max(2000, 'Max 2000 characters'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Pick a valid hex color'),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

const PRESET_COLORS = ['#7AC555', '#FFA500', '#E4CCFD', '#76A5EA', '#5030E5', '#D8727D'];

interface ProjectFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialProject: Project | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
}

export function ProjectFormDialog({
  open,
  mode,
  initialProject,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: ProjectFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      description: '',
      color: '#5030E5',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: initialProject?.name ?? '',
        description: initialProject?.description ?? '',
        color: initialProject?.color ?? '#5030E5',
      });
    }
  }, [open, initialProject, reset]);

  const selectedColor = watch('color');

  const submitHandler = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to save project',
      });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create New Project' : 'Edit Project'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Add a new project board stored in MySQL.'
              : 'Update project title, description, or sidebar indicator color.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitHandler} className="space-y-4">
          <div>
            <label htmlFor="project-name" className="mb-1 block text-[13px] font-medium text-[#0D062D]">
              Project Name
            </label>
            <input
              id="project-name"
              {...register('name')}
              placeholder="e.g., Customer Portal"
              className="w-full rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-[12px] text-[#D8727D]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-1 block text-[13px] font-medium text-[#0D062D]"
            >
              Description
            </label>
            <textarea
              id="project-description"
              rows={3}
              {...register('description')}
              placeholder="Goals and deliverables for this project..."
              className="w-full rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-[12px] text-[#D8727D]">{errors.description.message}</p>
            )}
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-medium text-[#0D062D]">Indicator Color</span>
            <div className="flex flex-wrap items-center gap-2.5">
              {PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select color ${hex}`}
                  onClick={() => setValue('color', hex, { shouldValidate: true })}
                  className={`h-7 w-7 rounded-full border-2 transition-transform ${
                    selectedColor.toUpperCase() === hex.toUpperCase()
                      ? 'scale-110 border-[#0D062D]'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <input
                type="text"
                aria-label="Custom hex color"
                {...register('color')}
                className="ml-auto w-24 rounded-[6px] border border-[#DBDBDB] px-2 py-1 text-[12px] uppercase text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              />
            </div>
            {errors.color && (
              <p className="mt-1 text-[12px] text-[#D8727D]">{errors.color.message}</p>
            )}
          </div>

          {errors.root && (
            <p className="rounded-[6px] bg-[#FFF5F6] px-3 py-2 text-[12px] text-[#B43C4A]">
              {errors.root.message}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-[6px] border border-[#DBDBDB] px-4 py-2 text-[14px] font-medium text-[#787486] hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-[6px] bg-[#5030E5] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#4124C9] disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Project' : 'Save Changes'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
