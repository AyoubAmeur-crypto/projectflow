import { Request, Response } from 'express';
import { parseSchema } from '../middleware/validate';
import { idParamSchema } from '../schemas/common.schema';
import { createCommentSchema } from '../schemas/member.schema';
import {
  createTaskSchema,
  moveTaskSchema,
  taskFilterQuerySchema,
  updateTaskSchema,
} from '../schemas/task.schema';
import { tasksService } from '../services/tasks.service';

export const tasksController = {
  async listByProject(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const filters = parseSchema(taskFilterQuerySchema, req.query);
    const tasks = await tasksService.listProjectTasks(id, filters);
    res.status(200).json({ data: tasks });
  },

  async createForProject(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const body = parseSchema(createTaskSchema, req.body);
    const created = await tasksService.createTask(id, body);
    res.status(201).json({ data: created });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const task = await tasksService.getTaskById(id);
    res.status(200).json({ data: task });
  },

  async update(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const body = parseSchema(updateTaskSchema, req.body);
    const updated = await tasksService.updateTask(id, body);
    res.status(200).json({ data: updated });
  },

  async move(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const body = parseSchema(moveTaskSchema, req.body);
    const moved = await tasksService.moveTask(id, body);
    res.status(200).json({ data: moved });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    await tasksService.deleteTask(id);
    res.status(204).send();
  },

  async listComments(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const comments = await tasksService.listTaskComments(id);
    res.status(200).json({ data: comments });
  },

  async addComment(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const { memberId, body } = parseSchema(createCommentSchema, req.body);
    const comment = await tasksService.addTaskComment(id, memberId, body);
    res.status(201).json({ data: comment });
  },
};
