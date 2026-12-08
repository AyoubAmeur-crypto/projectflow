import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictError, NotFoundError } from '../../src/exceptions/app-error';

vi.mock('../../src/config/db', () => ({
  pingDatabase: vi.fn(),
  withTransaction: vi.fn(),
  getPool: vi.fn(),
  closePool: vi.fn(),
}));

vi.mock('../../src/services/projects.service', () => ({
  projectsService: {
    listProjects: vi.fn(),
    getProjectById: vi.fn(),
    createProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
    listProjectMembers: vi.fn(),
    addMemberToProject: vi.fn(),
    removeMemberFromProject: vi.fn(),
  },
}));

vi.mock('../../src/services/tasks.service', () => ({
  tasksService: {
    listProjectTasks: vi.fn(),
    getTaskById: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    moveTask: vi.fn(),
    deleteTask: vi.fn(),
    listTaskComments: vi.fn(),
    addTaskComment: vi.fn(),
  },
}));

vi.mock('../../src/services/members.service', () => ({
  membersService: {
    listWorkspaceMembers: vi.fn(),
  },
}));

import { app } from '../../src/app';
import { pingDatabase } from '../../src/config/db';
import { membersService } from '../../src/services/members.service';
import { projectsService } from '../../src/services/projects.service';
import { tasksService } from '../../src/services/tasks.service';

const sampleProject = {
  id: 1,
  name: 'Mobile App',
  description: 'Product delivery board',
  color: '#7AC555',
  taskCount: 7,
  memberCount: 6,
  createdAt: '2026-12-08T19:00:00.000Z',
  updatedAt: '2026-12-08T19:00:00.000Z',
};

const sampleTask = {
  id: 1,
  projectId: 1,
  title: 'Brainstorming',
  description: 'Team session',
  status: 'TODO' as const,
  priority: 'LOW' as const,
  position: 0,
  dueDate: '2026-12-08',
  assignees: [],
  commentCount: 2,
  attachmentCount: 0,
  attachments: [],
  createdAt: '2026-12-08T19:00:00.000Z',
  updatedAt: '2026-12-08T19:00:00.000Z',
};

describe('ProjectFlow REST API routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('returns 200 when database responds', async () => {
      vi.mocked(pingDatabase).mockResolvedValueOnce(undefined);

      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.database).toBe('connected');
    });

    it('returns 503 when database check fails', async () => {
      vi.mocked(pingDatabase).mockRejectedValueOnce(new Error('ECONNREFUSED'));

      const res = await request(app).get('/api/health');
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
    });
  });

  describe('Projects endpoints', () => {
    it('lists projects', async () => {
      vi.mocked(projectsService.listProjects).mockResolvedValueOnce([sampleProject]);

      const res = await request(app).get('/api/projects');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Mobile App');
    });

    it('creates a project with normalized uppercase color', async () => {
      vi.mocked(projectsService.createProject).mockResolvedValueOnce({
        ...sampleProject,
        id: 5,
        name: 'API Sprint',
        color: '#5030E5',
      });

      const res = await request(app)
        .post('/api/projects')
        .send({ name: 'API Sprint', description: 'Sprint 1', color: '#5030e5' });

      expect(res.status).toBe(201);
      expect(projectsService.createProject).toHaveBeenCalledWith({
        name: 'API Sprint',
        description: 'Sprint 1',
        color: '#5030E5',
      });
    });

    it('rejects unknown fields or invalid hex colors with 400 VALIDATION_ERROR', async () => {
      const res = await request(app)
        .post('/api/projects')
        .send({ name: 'Bad', color: 'blue', extraField: true });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.length).toBeGreaterThan(0);
    });

    it('returns 404 when project is missing', async () => {
      vi.mocked(projectsService.getProjectById).mockRejectedValueOnce(
        new NotFoundError('Project 999 not found'),
      );

      const res = await request(app).get('/api/projects/999');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('deletes a project with 204', async () => {
      vi.mocked(projectsService.deleteProject).mockResolvedValueOnce(undefined);

      const res = await request(app).delete('/api/projects/1');
      expect(res.status).toBe(204);
    });
  });

  describe('Tasks endpoints', () => {
    it('passes validated filters to listProjectTasks', async () => {
      vi.mocked(tasksService.listProjectTasks).mockResolvedValueOnce([sampleTask]);

      const res = await request(app).get(
        '/api/projects/1/tasks?search=brain&priority=LOW&dueDate=today&assigneeId=2',
      );

      expect(res.status).toBe(200);
      expect(tasksService.listProjectTasks).toHaveBeenCalledWith(1, {
        search: 'brain',
        priority: 'LOW',
        dueDate: 'today',
        assigneeId: 2,
      });
    });

    it('rejects unknown query parameter on task list', async () => {
      const res = await request(app).get('/api/projects/1/tasks?bogus=1');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('creates a task with 201', async () => {
      vi.mocked(tasksService.createTask).mockResolvedValueOnce(sampleTask);

      const res = await request(app).post('/api/projects/1/tasks').send({
        title: 'Brainstorming',
        description: 'Team session',
        status: 'TODO',
        priority: 'LOW',
        dueDate: '2026-12-08',
        assigneeIds: [1, 1],
      });

      expect(res.status).toBe(201);
      expect(tasksService.createTask).toHaveBeenCalledWith(1, {
        title: 'Brainstorming',
        description: 'Team session',
        status: 'TODO',
        priority: 'LOW',
        dueDate: '2026-12-08',
        assigneeIds: [1],
      });
    });

    it('returns 409 when creating a task with cross-project assignee', async () => {
      vi.mocked(tasksService.createTask).mockRejectedValueOnce(
        new ConflictError('All assignees must be existing members of project 1'),
      );

      const res = await request(app).post('/api/projects/1/tasks').send({
        title: 'Invalid assignee',
        assigneeIds: [9],
      });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('validates move task payload and calls moveTask', async () => {
      vi.mocked(tasksService.moveTask).mockResolvedValueOnce({
        ...sampleTask,
        status: 'IN_PROGRESS',
        position: 0,
      });

      const res = await request(app)
        .patch('/api/tasks/1/move')
        .send({ status: 'IN_PROGRESS', position: 0 });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('IN_PROGRESS');
    });

    it('rejects negative position on PATCH /api/tasks/:id/move', async () => {
      const res = await request(app)
        .patch('/api/tasks/1/move')
        .send({ status: 'DONE', position: -1 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Members & Comments endpoints', () => {
    it('lists workspace members', async () => {
      vi.mocked(membersService.listWorkspaceMembers).mockResolvedValueOnce([
        {
          id: 1,
          name: 'Anima Agrawal',
          email: 'anima.agrawal@projectflow.dev',
          avatarPath: '/assets/figma/avatar-invite-1.png',
          createdAt: '2026-12-08T19:00:00.000Z',
        },
      ]);

      const res = await request(app).get('/api/members');
      expect(res.status).toBe(200);
      expect(res.body.data[0].name).toBe('Anima Agrawal');
    });

    it('returns 409 on duplicate project member addition', async () => {
      vi.mocked(projectsService.addMemberToProject).mockRejectedValueOnce(
        new ConflictError('Member 1 is already assigned to project 1'),
      );

      const res = await request(app).post('/api/projects/1/members').send({ memberId: 1 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('removes member from project with 204', async () => {
      vi.mocked(projectsService.removeMemberFromProject).mockResolvedValueOnce(undefined);

      const res = await request(app).delete('/api/projects/1/members/2');
      expect(res.status).toBe(204);
    });

    it('adds a comment to a task with 201', async () => {
      vi.mocked(tasksService.addTaskComment).mockResolvedValueOnce({
        id: 99,
        taskId: 1,
        memberId: 1,
        body: 'Looks good!',
        createdAt: '2026-12-08T19:00:00.000Z',
        member: { id: 1, name: 'Anima Agrawal', avatarPath: '/assets/figma/avatar-invite-1.png' },
      });

      const res = await request(app)
        .post('/api/tasks/1/comments')
        .send({ memberId: 1, body: 'Looks good!' });

      expect(res.status).toBe(201);
      expect(res.body.data.body).toBe('Looks good!');
    });

    it('returns 404 JSON for unknown API routes', async () => {
      const res = await request(app).get('/api/nonexistent');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});
