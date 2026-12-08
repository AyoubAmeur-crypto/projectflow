import { PoolConnection } from 'mysql2/promise';
import { withTransaction } from '../config/db';
import { ConflictError, NotFoundError } from '../exceptions/app-error';
import { commentsRepository } from '../repositories/comments.repository';
import { membersRepository } from '../repositories/members.repository';
import { projectsRepository } from '../repositories/projects.repository';
import { tasksRepository } from '../repositories/tasks.repository';
import {
  CreateTaskInput,
  MoveTaskInput,
  TaskFilterQuery,
  UpdateTaskInput,
} from '../schemas/task.schema';
import { CommentDto, TaskDto } from '../types/domain';

export interface TasksServiceDeps {
  withTransaction: <T>(fn: (conn: PoolConnection) => Promise<T>) => Promise<T>;
  projectsRepo: typeof projectsRepository;
  membersRepo: typeof membersRepository;
  tasksRepo: typeof tasksRepository;
  commentsRepo: typeof commentsRepository;
}

export function createTasksService(deps: TasksServiceDeps) {
  async function assertProjectAssignees(
    projectId: number,
    assigneeIds: number[],
    conn: PoolConnection,
  ): Promise<void> {
    if (assigneeIds.length === 0) {
      return;
    }
    const validCount = await deps.membersRepo.countMatchingProjectMembers(
      projectId,
      assigneeIds,
      conn,
    );
    if (validCount !== assigneeIds.length) {
      throw new ConflictError(
        `All assignees must be existing members of project ${projectId}`,
      );
    }
  }

  return {
    async listProjectTasks(projectId: number, filters: TaskFilterQuery): Promise<TaskDto[]> {
      const project = await deps.projectsRepo.findById(projectId);
      if (!project) {
        throw new NotFoundError(`Project ${projectId} not found`);
      }
      return deps.tasksRepo.findByProjectId(projectId, filters);
    },

    async getTaskById(taskId: number): Promise<TaskDto> {
      const task = await deps.tasksRepo.findById(taskId);
      if (!task) {
        throw new NotFoundError(`Task ${taskId} not found`);
      }
      return task;
    },

    async createTask(projectId: number, input: CreateTaskInput): Promise<TaskDto> {
      return deps.withTransaction(async (conn) => {
        const exists = await deps.projectsRepo.lockById(projectId, conn);
        if (!exists) {
          throw new NotFoundError(`Project ${projectId} not found`);
        }

        await assertProjectAssignees(projectId, input.assigneeIds, conn);

        const position = await deps.tasksRepo.getNextPosition(projectId, input.status, conn);
        const taskId = await deps.tasksRepo.insertTask(projectId, input, position, conn);

        if (input.assigneeIds.length > 0) {
          await deps.tasksRepo.replaceAssignees(taskId, input.assigneeIds, conn);
        }

        const created = await deps.tasksRepo.findById(taskId, conn);
        if (!created) {
          throw new Error('Failed to load created task');
        }
        return created;
      });
    },

    async updateTask(taskId: number, input: UpdateTaskInput): Promise<TaskDto> {
      return deps.withTransaction(async (conn) => {
        const current = await deps.tasksRepo.findRawLocationById(taskId, conn);
        if (!current) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }

        await deps.projectsRepo.lockById(current.projectId, conn);

        if (input.assigneeIds !== undefined) {
          await assertProjectAssignees(current.projectId, input.assigneeIds, conn);
        }

        let newPosition: number | undefined;
        if (input.status !== undefined && input.status !== current.status) {
          await deps.tasksRepo.shiftPositionsAfterRemoval(
            current.projectId,
            current.status,
            current.position,
            conn,
          );
          newPosition = await deps.tasksRepo.getNextPosition(current.projectId, input.status, conn);
        }

        await deps.tasksRepo.updateFields(taskId, input, newPosition, conn);

        if (input.assigneeIds !== undefined) {
          await deps.tasksRepo.replaceAssignees(taskId, input.assigneeIds, conn);
        }

        const updated = await deps.tasksRepo.findById(taskId, conn);
        if (!updated) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }
        return updated;
      });
    },

    async moveTask(taskId: number, input: MoveTaskInput): Promise<TaskDto> {
      return deps.withTransaction(async (conn) => {
        const current = await deps.tasksRepo.findRawLocationById(taskId, conn);
        if (!current) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }

        await deps.projectsRepo.lockById(current.projectId, conn);

        if (input.status === current.status) {
          const count = await deps.tasksRepo.countByColumn(current.projectId, current.status, conn);
          const maxPos = Math.max(0, count - 1);
          const targetPosition = Math.min(input.position, maxPos);

          if (targetPosition !== current.position) {
            await deps.tasksRepo.shiftPositionsForSameColumnMove(
              current.projectId,
              current.status,
              current.position,
              targetPosition,
              conn,
            );
            await deps.tasksRepo.setStatusAndPosition(taskId, current.status, targetPosition, conn);
          }
        } else {
          await deps.tasksRepo.shiftPositionsAfterRemoval(
            current.projectId,
            current.status,
            current.position,
            conn,
          );
          const targetCount = await deps.tasksRepo.countByColumn(
            current.projectId,
            input.status,
            conn,
          );
          const targetPosition = Math.min(input.position, targetCount);

          await deps.tasksRepo.shiftPositionsForInsertAt(
            current.projectId,
            input.status,
            targetPosition,
            conn,
          );
          await deps.tasksRepo.setStatusAndPosition(taskId, input.status, targetPosition, conn);
        }

        const moved = await deps.tasksRepo.findById(taskId, conn);
        if (!moved) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }
        return moved;
      });
    },

    async deleteTask(taskId: number): Promise<void> {
      return deps.withTransaction(async (conn) => {
        const current = await deps.tasksRepo.findRawLocationById(taskId, conn);
        if (!current) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }

        await deps.projectsRepo.lockById(current.projectId, conn);

        const deleted = await deps.tasksRepo.deleteById(taskId, conn);
        if (!deleted) {
          throw new NotFoundError(`Task ${taskId} not found`);
        }

        await deps.tasksRepo.shiftPositionsAfterRemoval(
          current.projectId,
          current.status,
          current.position,
          conn,
        );
      });
    },

    async listTaskComments(taskId: number): Promise<CommentDto[]> {
      const task = await deps.tasksRepo.findById(taskId);
      if (!task) {
        throw new NotFoundError(`Task ${taskId} not found`);
      }
      return deps.commentsRepo.findByTaskId(taskId);
    },

    async addTaskComment(taskId: number, memberId: number, body: string): Promise<CommentDto> {
      const task = await deps.tasksRepo.findById(taskId);
      if (!task) {
        throw new NotFoundError(`Task ${taskId} not found`);
      }
      const member = await deps.membersRepo.findById(memberId);
      if (!member) {
        throw new NotFoundError(`Member ${memberId} not found`);
      }
      return deps.commentsRepo.create(taskId, memberId, body);
    },
  };
}

export const tasksService = createTasksService({
  withTransaction,
  projectsRepo: projectsRepository,
  membersRepo: membersRepository,
  tasksRepo: tasksRepository,
  commentsRepo: commentsRepository,
});
