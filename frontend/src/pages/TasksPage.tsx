import { useState } from 'react';
import { TaskListView } from '../components/board/TaskListView';
import { useWorkspace } from '../components/layout/AppShell';
import { TaskDetailDialog } from '../components/tasks/TaskDetailDialog';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog';
import { useToast } from '../components/ui/Toast';
import {
  useCreateTask,
  useDeleteTask,
  useMoveTask,
  useProjectMembers,
  useProjectTasks,
  useUpdateTask,
} from '../hooks/useProjectFlow';
import { Task, TaskPriority, TaskStatus } from '../types/api';

export function TasksPage() {
  const { notify } = useToast();
  const { projects, members, activeMember, searchQuery, dueDateToday, todayIso } = useWorkspace();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const effectiveProjectId = selectedProjectId ?? projects[0]?.id ?? null;

  const tasksQuery = useProjectTasks(effectiveProjectId, {
    ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
    ...(dueDateToday ? { dueDate: todayIso } : {}),
  });
  const projectMembersQuery = useProjectMembers(effectiveProjectId);
  const createTask = useCreateTask(effectiveProjectId ?? 0);
  const updateTask = useUpdateTask(effectiveProjectId ?? 0);
  const moveTask = useMoveTask(effectiveProjectId ?? 0);
  const deleteTask = useDeleteTask(effectiveProjectId ?? 0);

  const [detailTaskId, setDetailTaskId] = useState<number | null>(null);
  const [taskModal, setTaskModal] = useState<
    { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; task: Task }
  >({ mode: 'closed' });

  const tasks = tasksQuery.data ?? [];

  const handleSubmit = async (values: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    assigneeIds: number[];
  }) => {
    if (taskModal.mode === 'create') {
      await createTask.mutateAsync(values);
      notify(`Created task "${values.title}"`, 'success');
    } else if (taskModal.mode === 'edit') {
      await updateTask.mutateAsync({ taskId: taskModal.task.id, payload: values });
      notify(`Updated task "${values.title}"`, 'success');
    }
    setTaskModal({ mode: 'closed' });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 pt-8 sm:px-8 lg:px-[48px]">
        <div>
          <h1 className="text-[28px] font-semibold text-[#0D062D]">Tasks Explorer</h1>
          <p className="mt-1 text-[14px] text-[#787486]">
            Browse, filter, and update tasks across your ProjectFlow boards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="tasks-project-select" className="text-[13px] font-medium text-[#787486]">
            Project:
          </label>
          <select
            id="tasks-project-select"
            value={effectiveProjectId ?? ''}
            onChange={(e) => setSelectedProjectId(Number(e.target.value))}
            className="rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] font-medium text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {effectiveProjectId === null ? (
        <p className="px-4 py-8 text-[14px] text-[#787486] sm:px-8 lg:px-[48px]">
          No projects available.
        </p>
      ) : (
        <TaskListView
          tasks={tasks}
          onAddTask={() => setTaskModal({ mode: 'create' })}
          onOpenDetails={(t) => setDetailTaskId(t.id)}
          onEditTask={(t) => setTaskModal({ mode: 'edit', task: t })}
          onMoveStatus={(t, status) => {
            const count = tasks.filter((item) => item.status === status).length;
            moveTask.mutate({ taskId: t.id, status, position: count });
          }}
          onDeleteTask={(t) => {
            void deleteTask.mutateAsync(t.id).then(() => notify(`Deleted "${t.title}"`, 'success'));
          }}
        />
      )}

      {effectiveProjectId !== null && (
        <>
          <TaskFormDialog
            open={taskModal.mode !== 'closed'}
            mode={taskModal.mode === 'edit' ? 'edit' : 'create'}
            initialTask={taskModal.mode === 'edit' ? taskModal.task : null}
            projectMembers={projectMembersQuery.data ?? []}
            isSubmitting={createTask.isPending || updateTask.isPending}
            onOpenChange={(open) => !open && setTaskModal({ mode: 'closed' })}
            onSubmit={handleSubmit}
          />
          <TaskDetailDialog
            taskId={detailTaskId}
            projectId={effectiveProjectId}
            activeMember={activeMember}
            workspaceMembers={members}
            onOpenChange={(open) => !open && setDetailTaskId(null)}
            onEditTask={(t) => {
              setDetailTaskId(null);
              setTaskModal({ mode: 'edit', task: t });
            }}
          />
        </>
      )}
    </div>
  );
}
