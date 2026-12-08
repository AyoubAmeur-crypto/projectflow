import {
  ApiErrorPayload,
  Comment,
  Member,
  Project,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStatus,
} from '../types/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Array<{ field: string; message: string }>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const json = (await response.json().catch(() => null)) as
    | { data: T }
    | { error: ApiErrorPayload }
    | null;

  if (!response.ok) {
    const errorPayload: ApiErrorPayload =
      json && 'error' in json
        ? json.error
        : {
            code: 'HTTP_ERROR',
            message: `Request failed with status ${response.status}`,
          };
    throw new ApiClientError(response.status, errorPayload);
  }

  if (!json || !('data' in json)) {
    throw new ApiClientError(response.status, {
      code: 'INVALID_RESPONSE',
      message: 'Malformed API response',
    });
  }

  return json.data;
}

export const api = {
  getHealth(): Promise<{ status: string; database: string; timestamp: string }> {
    return requestJson('/api/health');
  },

  listProjects(): Promise<Project[]> {
    return requestJson('/api/projects');
  },

  getProject(id: number): Promise<Project> {
    return requestJson(`/api/projects/${id}`);
  },

  createProject(payload: { name: string; description: string; color: string }): Promise<Project> {
    return requestJson('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateProject(
    id: number,
    payload: { name?: string; description?: string; color?: string },
  ): Promise<Project> {
    return requestJson(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteProject(id: number): Promise<void> {
    return requestJson(`/api/projects/${id}`, {
      method: 'DELETE',
    });
  },

  listProjectTasks(projectId: number, filters: TaskFilters = {}): Promise<Task[]> {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.assigneeId) params.set('assigneeId', String(filters.assigneeId));
    if (filters.dueDate) params.set('dueDate', filters.dueDate);
    const qs = params.toString();
    return requestJson(`/api/projects/${projectId}/tasks${qs ? `?${qs}` : ''}`);
  },

  getTask(taskId: number): Promise<Task> {
    return requestJson(`/api/tasks/${taskId}`);
  },

  createTask(
    projectId: number,
    payload: {
      title: string;
      description: string;
      status: TaskStatus;
      priority: TaskPriority;
      dueDate: string | null;
      assigneeIds: number[];
    },
  ): Promise<Task> {
    return requestJson(`/api/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTask(
    taskId: number,
    payload: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string | null;
      assigneeIds?: number[];
    },
  ): Promise<Task> {
    return requestJson(`/api/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  moveTask(taskId: number, payload: { status: TaskStatus; position: number }): Promise<Task> {
    return requestJson(`/api/tasks/${taskId}/move`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteTask(taskId: number): Promise<void> {
    return requestJson(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  listWorkspaceMembers(): Promise<Member[]> {
    return requestJson('/api/members');
  },

  listProjectMembers(projectId: number): Promise<Member[]> {
    return requestJson(`/api/projects/${projectId}/members`);
  },

  addProjectMember(projectId: number, memberId: number): Promise<Member[]> {
    return requestJson(`/api/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify({ memberId }),
    });
  },

  removeProjectMember(projectId: number, memberId: number): Promise<void> {
    return requestJson(`/api/projects/${projectId}/members/${memberId}`, {
      method: 'DELETE',
    });
  },

  listTaskComments(taskId: number): Promise<Comment[]> {
    return requestJson(`/api/tasks/${taskId}/comments`);
  },

  addTaskComment(taskId: number, payload: { memberId: number; body: string }): Promise<Comment> {
    return requestJson(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
