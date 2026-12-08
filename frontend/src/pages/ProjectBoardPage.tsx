import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BoardHeader } from '../components/board/BoardHeader';
import { KanbanBoard } from '../components/board/KanbanBoard';
import { TaskListView } from '../components/board/TaskListView';
import { useWorkspace } from '../components/layout/AppShell';
import { ProjectInviteDialog } from '../components/projects/ProjectInviteDialog';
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
import { Task, TaskFilters, TaskPriority, TaskStatus } from '../types/api';

const PREF_DEFAULT_VIEW = 'projectflow.defaultView';

export function ProjectBoardPage() {
  const { projectId: paramId } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const {
    projects,
    projectsLoading,
    projectsError,
    refetchProjects,
    members,
    activeMember,
    searchQuery,
    setSearchQuery,
    dueDateToday,
    setDueDateToday,
    openCreateProject,
    openEditProject,
    todayIso,
  } = useWorkspace();

  const resolvedProjectId = useMemo(() => {
    if (paramId) {
      const parsed = Number(paramId);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    return projects[0]?.id ?? null;
  }, [paramId, projects]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === resolvedProjectId) ?? null,
    [projects, resolvedProjectId],
  );

  useEffect(() => {
    if (!paramId && projects[0]) {
      navigate(`/projects/${projects[0].id}`, { replace: true });
    }
  }, [paramId, projects, navigate]);

  const [viewMode, setViewMode] = useState<'board' | 'list'>(() => {
    const saved = localStorage.getItem(PREF_DEFAULT_VIEW);
    return saved === 'list' ? 'list' : 'board';
  });

  const [localFilters, setLocalFilters] = useState<Omit<TaskFilters, 'search' | 'dueDate'>>({});
  const [inviteOpen, setInviteOpen] = useState(false);
  const [detailTaskId, setDetailTaskId] = useState<number | null>(null);
  const [taskModal, setTaskModal] = useState<
    | { mode: 'closed' }
    | { mode: 'create'; defaultStatus: TaskStatus }
    | { mode: 'edit'; task: Task }
  >({ mode: 'closed' });

  const combinedFilters: TaskFilters = useMemo(
    () => ({
      ...localFilters,
      ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
      ...(dueDateToday ? { dueDate: todayIso } : {}),
    }),
    [localFilters, searchQuery, dueDateToday, todayIso],
  );

  const hasActiveFilters = Boolean(
    combinedFilters.search ||
      combinedFilters.priority ||
      combinedFilters.status ||
      combinedFilters.assigneeId ||
      combinedFilters.dueDate,
  );

  const tasksQuery = useProjectTasks(resolvedProjectId, combinedFilters);
  const projectMembersQuery = useProjectMembers(resolvedProjectId);
  const createTask = useCreateTask(resolvedProjectId ?? 0);
  const updateTask = useUpdateTask(resolvedProjectId ?? 0);
  const moveTask = useMoveTask(resolvedProjectId ?? 0);
  const deleteTask = useDeleteTask(resolvedProjectId ?? 0);

  const projectMembers = projectMembersQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];

  const handleCopyLink = async () => {
    if (!activeProject) return;
    const shareUrl = `${window.location.origin}/projects/${activeProject.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify(`Project link copied: ${shareUrl}`, 'success');
    } catch {
      notify(`Share URL: ${shareUrl}`, 'info');
    }
  };

  const handleMoveTask = (taskId: number, status: TaskStatus, position: number) => {
    moveTask.mutate(
      { taskId, status, position },
      {
        onError: (err) => {
          notify(
            err instanceof Error
              ? `Failed to move task (reverted): ${err.message}`
              : 'Failed to move task; reverted board state',
            'error',
          );
        },
      },
    );
  };

  const handleQuickStatusMove = (task: Task, targetStatus: TaskStatus) => {
    const targetCount = tasks.filter((t) => t.status === targetStatus).length;
    handleMoveTask(task.id, targetStatus, targetCount);
  };

  const handleDeleteTask = async (task: Task) => {
    try {
      await deleteTask.mutateAsync(task.id);
      notify(`Deleted task "${task.title}"`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete task', 'error');
    }
  };

  const handleTaskFormSubmit = async (values: {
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
      setTaskModal({ mode: 'closed' });
    } else if (taskModal.mode === 'edit') {
      await updateTask.mutateAsync({ taskId: taskModal.task.id, payload: values });
      notify(`Updated task "${values.title}"`, 'success');
      setTaskModal({ mode: 'closed' });
    }
  };

  if (projectsLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-12 w-64 animate-pulse rounded bg-[#F5F5F5]" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[460px] animate-pulse rounded-[16px] bg-[#F5F5F5]" />
          ))}
        </div>
      </div>
    );
  }

  if (projectsError) {
    return (
      <div className="p-8">
        <div className="rounded-[16px] border border-[#D8727D]/40 bg-[#FFF5F6] p-6 text-center">
          <h2 className="text-[18px] font-semibold text-[#0D062D]">Unable to load projects</h2>
          <p className="mt-1 text-[13px] text-[#787486]">{projectsError.message}</p>
          <button
            type="button"
            onClick={refetchProjects}
            className="mt-4 rounded-[6px] bg-[#5030E5] px-4 py-2 text-[13px] font-medium text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="p-10 text-center">
        <div className="mx-auto max-w-md rounded-[16px] border border-dashed border-[#DBDBDB] bg-[#F5F5F5]/60 p-8">
          <h2 className="text-[20px] font-semibold text-[#0D062D]">No projects yet</h2>
          <p className="mt-2 text-[14px] text-[#787486]">
            Create your first ProjectFlow workspace board to start organizing tasks.
          </p>
          <button
            type="button"
            onClick={openCreateProject}
            className="mt-4 rounded-[6px] bg-[#5030E5] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#4124C9]"
          >
            + Create Project
          </button>
        </div>
      </div>
    );
  }

  if (!activeProject) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-[18px] font-semibold text-[#0D062D]">Project not found</h2>
        <p className="mt-1 text-[13px] text-[#787486]">
          Select an existing project from the sidebar.
        </p>
        {projects[0] && (
          <button
            type="button"
            onClick={() => navigate(`/projects/${projects[0]!.id}`)}
            className="mt-4 rounded-[6px] bg-[#5030E5] px-4 py-2 text-[13px] font-medium text-white"
          >
            Go to {projects[0].name}
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <BoardHeader
        project={activeProject}
        projectMembers={projectMembers}
        filters={combinedFilters}
        dueDateToday={dueDateToday}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onEditProject={() => openEditProject(activeProject)}
        onCopyLink={() => void handleCopyLink()}
        onOpenInvite={() => setInviteOpen(true)}
        onToggleToday={() => setDueDateToday((prev) => !prev)}
        onUpdateFilters={(next) => setLocalFilters((prev) => ({ ...prev, ...next }))}
        onClearAllFilters={() => {
          setLocalFilters({});
          setSearchQuery('');
          setDueDateToday(false);
        }}
      />

      {tasksQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 px-4 pt-8 sm:px-8 lg:grid-cols-3 lg:px-[48px]">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[460px] animate-pulse rounded-[16px] bg-[#F5F5F5]" />
          ))}
        </div>
      ) : tasksQuery.error ? (
        <div className="px-4 pt-8 sm:px-8 lg:px-[48px]">
          <div className="rounded-[16px] border border-[#D8727D]/40 bg-[#FFF5F6] p-6 text-center">
            <p className="text-[14px] font-medium text-[#B43C4A]">
              Failed to load board tasks: {tasksQuery.error.message}
            </p>
            <button
              type="button"
              onClick={() => void tasksQuery.refetch()}
              className="mt-3 rounded-[6px] bg-[#5030E5] px-4 py-1.5 text-[13px] font-medium text-white"
            >
              Retry
            </button>
          </div>
        </div>
      ) : viewMode === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          dragDisabled={hasActiveFilters}
          onMoveTask={handleMoveTask}
          onAddTask={(defaultStatus) => setTaskModal({ mode: 'create', defaultStatus })}
          onOpenDetails={(task) => setDetailTaskId(task.id)}
          onEditTask={(task) => setTaskModal({ mode: 'edit', task })}
          onMoveStatus={handleQuickStatusMove}
          onDeleteTask={(task) => void handleDeleteTask(task)}
        />
      ) : (
        <TaskListView
          tasks={tasks}
          onAddTask={() => setTaskModal({ mode: 'create', defaultStatus: 'TODO' })}
          onOpenDetails={(task) => setDetailTaskId(task.id)}
          onEditTask={(task) => setTaskModal({ mode: 'edit', task })}
          onMoveStatus={handleQuickStatusMove}
          onDeleteTask={(task) => void handleDeleteTask(task)}
        />
      )}

      <TaskFormDialog
        open={taskModal.mode !== 'closed'}
        mode={taskModal.mode === 'edit' ? 'edit' : 'create'}
        defaultStatus={taskModal.mode === 'create' ? taskModal.defaultStatus : 'TODO'}
        initialTask={taskModal.mode === 'edit' ? taskModal.task : null}
        projectMembers={projectMembers}
        isSubmitting={createTask.isPending || updateTask.isPending}
        onOpenChange={(open) => {
          if (!open) setTaskModal({ mode: 'closed' });
        }}
        onSubmit={handleTaskFormSubmit}
      />

      <TaskDetailDialog
        taskId={detailTaskId}
        projectId={activeProject.id}
        activeMember={activeMember}
        workspaceMembers={members}
        onOpenChange={(open) => {
          if (!open) setDetailTaskId(null);
        }}
        onEditTask={(task) => {
          setDetailTaskId(null);
          setTaskModal({ mode: 'edit', task });
        }}
      />

      <ProjectInviteDialog
        open={inviteOpen}
        projectId={activeProject.id}
        projectName={activeProject.name}
        projectMembers={projectMembers}
        workspaceMembers={members}
        onOpenChange={setInviteOpen}
      />
    </div>
  );
}
