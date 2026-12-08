import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Task, TaskFilters, TaskPriority, TaskStatus } from '../types/api';

export const queryKeys = {
  projects: ['projects'] as const,
  project: (id: number) => ['project', id] as const,
  projectTasks: (id: number, filters: TaskFilters = {}) => ['tasks', id, filters] as const,
  task: (id: number) => ['task', id] as const,
  taskComments: (id: number) => ['task-comments', id] as const,
  workspaceMembers: ['members'] as const,
  projectMembers: (id: number) => ['project-members', id] as const,
};

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: () => api.listProjects(),
  });
}

export function useProject(projectId: number | null) {
  return useQuery({
    queryKey: queryKeys.project(projectId ?? 0),
    queryFn: () => api.getProject(projectId!),
    enabled: projectId !== null && projectId > 0,
  });
}

export function useWorkspaceMembers() {
  return useQuery({
    queryKey: queryKeys.workspaceMembers,
    queryFn: () => api.listWorkspaceMembers(),
  });
}

export function useProjectMembers(projectId: number | null) {
  return useQuery({
    queryKey: queryKeys.projectMembers(projectId ?? 0),
    queryFn: () => api.listProjectMembers(projectId!),
    enabled: projectId !== null && projectId > 0,
  });
}

export function useProjectTasks(projectId: number | null, filters: TaskFilters = {}) {
  return useQuery({
    queryKey: queryKeys.projectTasks(projectId ?? 0, filters),
    queryFn: () => api.listProjectTasks(projectId!, filters),
    enabled: projectId !== null && projectId > 0,
  });
}

export function useTask(taskId: number | null) {
  return useQuery({
    queryKey: queryKeys.task(taskId ?? 0),
    queryFn: () => api.getTask(taskId!),
    enabled: taskId !== null && taskId > 0,
  });
}

export function useTaskComments(taskId: number | null) {
  return useQuery({
    queryKey: queryKeys.taskComments(taskId ?? 0),
    queryFn: () => api.listTaskComments(taskId!),
    enabled: taskId !== null && taskId > 0,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; description: string; color: string }) =>
      api.createProject(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: { name?: string; description?: string; color?: string };
    }) => api.updateProject(id, payload),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
      void qc.invalidateQueries({ queryKey: queryKeys.project(updated.id) });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.deleteProject(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useCreateTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      title: string;
      description: string;
      status: TaskStatus;
      priority: TaskPriority;
      dueDate: string | null;
      assigneeIds: number[];
    }) => api.createTask(projectId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useUpdateTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: number;
      payload: {
        title?: string;
        description?: string;
        status?: TaskStatus;
        priority?: TaskPriority;
        dueDate?: string | null;
        assigneeIds?: number[];
      };
    }) => api.updateTask(taskId, payload),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      void qc.invalidateQueries({ queryKey: queryKeys.task(updated.id) });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useDeleteTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: number) => api.deleteTask(taskId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

function applyOptimisticMove(
  tasks: Task[],
  taskId: number,
  targetStatus: TaskStatus,
  targetPosition: number,
): Task[] {
  const moving = tasks.find((t) => t.id === taskId);
  if (!moving) return tasks;

  const remaining = tasks.filter((t) => t.id !== taskId);
  const byStatus: Record<TaskStatus, Task[]> = {
    TODO: remaining.filter((t) => t.status === 'TODO').sort((a, b) => a.position - b.position),
    IN_PROGRESS: remaining
      .filter((t) => t.status === 'IN_PROGRESS')
      .sort((a, b) => a.position - b.position),
    DONE: remaining.filter((t) => t.status === 'DONE').sort((a, b) => a.position - b.position),
  };

  const targetList = byStatus[targetStatus];
  const clampedIdx = Math.max(0, Math.min(targetPosition, targetList.length));
  targetList.splice(clampedIdx, 0, { ...moving, status: targetStatus, position: clampedIdx });

  const normalized: Task[] = [];
  (['TODO', 'IN_PROGRESS', 'DONE'] as TaskStatus[]).forEach((status) => {
    byStatus[status].forEach((task, idx) => {
      normalized.push({ ...task, status, position: idx });
    });
  });

  return normalized;
}

export function useMoveTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      status,
      position,
    }: {
      taskId: number;
      status: TaskStatus;
      position: number;
    }) => api.moveTask(taskId, { status, position }),
    onMutate: async ({ taskId, status, position }) => {
      await qc.cancelQueries({ queryKey: ['tasks', projectId] });
      const previous = qc.getQueriesData<Task[]>({ queryKey: ['tasks', projectId] });

      previous.forEach(([key, data]) => {
        if (data) {
          qc.setQueryData<Task[]>(key, applyOptimisticMove(data, taskId, status, position));
        }
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      context?.previous.forEach(([key, data]) => {
        qc.setQueryData(key, data);
      });
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useAddProjectMember(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: number) => api.addProjectMember(projectId, memberId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.projectMembers(projectId) });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useRemoveProjectMember(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: number) => api.removeProjectMember(projectId, memberId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.projectMembers(projectId) });
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      void qc.invalidateQueries({ queryKey: queryKeys.projects });
    },
  });
}

export function useAddTaskComment(projectId: number, taskId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { memberId: number; body: string }) =>
      api.addTaskComment(taskId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.taskComments(taskId) });
      void qc.invalidateQueries({ queryKey: queryKeys.task(taskId) });
      void qc.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
}
