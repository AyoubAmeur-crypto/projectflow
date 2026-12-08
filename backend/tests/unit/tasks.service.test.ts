import { describe, expect, it, vi } from 'vitest';
import { PoolConnection } from 'mysql2/promise';
import { ConflictError, NotFoundError } from '../../src/exceptions/app-error';
import { createTasksService } from '../../src/services/tasks.service';
import { TaskDto } from '../../src/types/domain';

function makeTask(overrides: Partial<TaskDto> = {}): TaskDto {
  return {
    id: 1,
    projectId: 1,
    title: 'Sample task',
    description: 'Sample description',
    status: 'TODO',
    priority: 'MEDIUM',
    position: 0,
    dueDate: null,
    assignees: [],
    commentCount: 0,
    attachmentCount: 0,
    attachments: [],
    createdAt: '2026-12-08T19:00:00.000Z',
    updatedAt: '2026-12-08T19:00:00.000Z',
    ...overrides,
  };
}

function makeDeps() {
  const fakeConn = {} as PoolConnection;
  const projectsRepo = {
    findAll: vi.fn(),
    findById: vi.fn(),
    lockById: vi.fn().mockResolvedValue(true),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const membersRepo = {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByProjectId: vi.fn(),
    isProjectMember: vi.fn(),
    countMatchingProjectMembers: vi.fn().mockResolvedValue(0),
    addToProject: vi.fn(),
    removeFromProjectWithAssignments: vi.fn(),
  };
  const tasksRepo = {
    findByProjectId: vi.fn(),
    findById: vi.fn(),
    findRawLocationById: vi.fn(),
    countByColumn: vi.fn(),
    getNextPosition: vi.fn().mockResolvedValue(0),
    insertTask: vi.fn().mockResolvedValue(10),
    replaceAssignees: vi.fn().mockResolvedValue(undefined),
    updateFields: vi.fn().mockResolvedValue(undefined),
    shiftPositionsAfterRemoval: vi.fn().mockResolvedValue(undefined),
    shiftPositionsForSameColumnMove: vi.fn().mockResolvedValue(undefined),
    shiftPositionsForInsertAt: vi.fn().mockResolvedValue(undefined),
    setStatusAndPosition: vi.fn().mockResolvedValue(undefined),
    deleteById: vi.fn().mockResolvedValue(true),
  };
  const commentsRepo = {
    findByTaskId: vi.fn(),
    create: vi.fn(),
  };

  const service = createTasksService({
    withTransaction: async (fn) => fn(fakeConn),
    projectsRepo,
    membersRepo,
    tasksRepo,
    commentsRepo,
  });

  return { service, fakeConn, projectsRepo, membersRepo, tasksRepo, commentsRepo };
}

describe('tasksService (unit)', () => {
  it('creates a task at the next contiguous position inside a locked project transaction', async () => {
    const { service, fakeConn, projectsRepo, membersRepo, tasksRepo } = makeDeps();
    membersRepo.countMatchingProjectMembers.mockResolvedValue(2);
    tasksRepo.getNextPosition.mockResolvedValue(3);
    tasksRepo.insertTask.mockResolvedValue(42);
    tasksRepo.findById.mockResolvedValue(makeTask({ id: 42, position: 3 }));

    const result = await service.createTask(1, {
      title: 'Implement API',
      description: 'Add REST routes',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2026-12-12',
      assigneeIds: [1, 2],
    });

    expect(projectsRepo.lockById).toHaveBeenCalledWith(1, fakeConn);
    expect(membersRepo.countMatchingProjectMembers).toHaveBeenCalledWith(1, [1, 2], fakeConn);
    expect(tasksRepo.getNextPosition).toHaveBeenCalledWith(1, 'TODO', fakeConn);
    expect(tasksRepo.replaceAssignees).toHaveBeenCalledWith(42, [1, 2], fakeConn);
    expect(result.id).toBe(42);
    expect(result.position).toBe(3);
  });

  it('rejects cross-project assignees with ConflictError', async () => {
    const { service, membersRepo, tasksRepo } = makeDeps();
    membersRepo.countMatchingProjectMembers.mockResolvedValue(1);

    await expect(
      service.createTask(1, {
        title: 'Cross project task',
        description: '',
        status: 'TODO',
        priority: 'LOW',
        dueDate: null,
        assigneeIds: [1, 99],
      }),
    ).rejects.toThrow(ConflictError);

    expect(tasksRepo.insertTask).not.toHaveBeenCalled();
  });

  it('moves a task across columns and compacts source and target positions', async () => {
    const { service, fakeConn, projectsRepo, tasksRepo } = makeDeps();
    tasksRepo.findRawLocationById.mockResolvedValue({
      id: 5,
      projectId: 1,
      status: 'TODO',
      position: 1,
    });
    tasksRepo.countByColumn.mockResolvedValue(2);
    tasksRepo.findById.mockResolvedValue(
      makeTask({ id: 5, status: 'IN_PROGRESS', position: 1 }),
    );

    const moved = await service.moveTask(5, { status: 'IN_PROGRESS', position: 1 });

    expect(projectsRepo.lockById).toHaveBeenCalledWith(1, fakeConn);
    expect(tasksRepo.shiftPositionsAfterRemoval).toHaveBeenCalledWith(1, 'TODO', 1, fakeConn);
    expect(tasksRepo.shiftPositionsForInsertAt).toHaveBeenCalledWith(1, 'IN_PROGRESS', 1, fakeConn);
    expect(tasksRepo.setStatusAndPosition).toHaveBeenCalledWith(5, 'IN_PROGRESS', 1, fakeConn);
    expect(moved.status).toBe('IN_PROGRESS');
  });

  it('clamps same-column move position to valid bounds', async () => {
    const { service, fakeConn, tasksRepo } = makeDeps();
    tasksRepo.findRawLocationById.mockResolvedValue({
      id: 7,
      projectId: 1,
      status: 'TODO',
      position: 0,
    });
    tasksRepo.countByColumn.mockResolvedValue(3);
    tasksRepo.findById.mockResolvedValue(makeTask({ id: 7, position: 2 }));

    await service.moveTask(7, { status: 'TODO', position: 99 });

    expect(tasksRepo.shiftPositionsForSameColumnMove).toHaveBeenCalledWith(1, 'TODO', 0, 2, fakeConn);
    expect(tasksRepo.setStatusAndPosition).toHaveBeenCalledWith(7, 'TODO', 2, fakeConn);
  });

  it('throws NotFoundError when deleting a missing task', async () => {
    const { service, tasksRepo } = makeDeps();
    tasksRepo.findRawLocationById.mockResolvedValue(null);

    await expect(service.deleteTask(999)).rejects.toThrow(NotFoundError);
  });
});
