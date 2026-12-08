import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { resolveFigmaAsset } from '../../assets/figma';
import { getInitials } from '../../lib/utils';
import { Member, Task, TaskPriority, TaskStatus } from '../../types/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';

const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(160, 'Max 160 characters'),
  description: z.string().trim().max(5000, 'Max 5000 characters'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Use YYYY-MM-DD format'),
  assigneeIds: z.array(z.number().int().positive()),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  defaultStatus?: TaskStatus;
  initialTask?: Task | null;
  projectMembers: Member[];
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    assigneeIds: number[];
  }) => Promise<void>;
}

export function TaskFormDialog({
  open,
  mode,
  defaultStatus = 'TODO',
  initialTask = null,
  projectMembers,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: TaskFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      status: defaultStatus,
      priority: 'MEDIUM',
      dueDate: '',
      assigneeIds: [],
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: initialTask?.title ?? '',
        description: initialTask?.description ?? '',
        status: initialTask?.status ?? defaultStatus,
        priority: initialTask?.priority ?? 'MEDIUM',
        dueDate: initialTask?.dueDate ?? '',
        assigneeIds: initialTask?.assignees.map((a) => a.id) ?? [],
      });
    }
  }, [open, initialTask, defaultStatus, reset]);

  const selectedAssignees = watch('assigneeIds');

  const toggleAssignee = (memberId: number) => {
    const next = selectedAssignees.includes(memberId)
      ? selectedAssignees.filter((id) => id !== memberId)
      : [...selectedAssignees, memberId];
    setValue('assigneeIds', next, { shouldValidate: true });
  };

  const handleFormSubmit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        title: values.title,
        description: values.description,
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate ? values.dueDate : null,
        assigneeIds: values.assigneeIds,
      });
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to save task',
      });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create New Task' : 'Edit Task'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Add a task card to this project board. Changes persist immediately in MySQL.'
              : 'Update task properties, status, due date, and project assignees.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label htmlFor="task-title" className="mb-1 block text-[13px] font-medium text-[#0D062D]">
              Title
            </label>
            <input
              id="task-title"
              {...register('title')}
              placeholder="e.g., Implement OAuth callback"
              className="w-full rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-[12px] text-[#D8727D]">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1 block text-[13px] font-medium text-[#0D062D]"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              {...register('description')}
              placeholder="Acceptance criteria and notes..."
              className="w-full rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-[12px] text-[#D8727D]">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="task-status"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Status
              </label>
              <select
                id="task-status"
                {...register('status')}
                className="w-full rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">On Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Priority
              </label>
              <select
                id="task-priority"
                {...register('priority')}
                className="w-full rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                {...register('dueDate')}
                className="w-full rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              />
              {errors.dueDate && (
                <p className="mt-1 text-[12px] text-[#D8727D]">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-medium text-[#0D062D]">
              Assignees (Project Members)
            </span>
            {projectMembers.length === 0 ? (
              <p className="rounded-[6px] bg-[#F5F5F5] px-3 py-2 text-[12px] text-[#787486]">
                No members are assigned to this project yet. Use Invite to add project members.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {projectMembers.map((member) => {
                  const selected = selectedAssignees.includes(member.id);
                  const src = resolveFigmaAsset(member.avatarPath);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleAssignee(member.id)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        selected
                          ? 'border-[#5030E5] bg-[#5030E5]/10 text-[#5030E5]'
                          : 'border-[#DBDBDB] bg-white text-[#787486] hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <span className="h-5 w-5 overflow-hidden rounded-full bg-[#F5F5F5] flex items-center justify-center text-[10px]">
                        {src ? (
                          <img src={src} alt="" className="h-full w-full object-cover" />
                        ) : (
                          getInitials(member.name)
                        )}
                      </span>
                      <span>{member.name}</span>
                    </button>
                  );
                })}
              </div>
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
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Task' : 'Save Changes'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
