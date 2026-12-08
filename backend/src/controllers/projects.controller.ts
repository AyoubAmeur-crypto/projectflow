import { Request, Response } from 'express';
import { parseSchema } from '../middleware/validate';
import { idParamSchema, projectMemberParamsSchema } from '../schemas/common.schema';
import { addProjectMemberSchema } from '../schemas/member.schema';
import { createProjectSchema, updateProjectSchema } from '../schemas/project.schema';
import { projectsService } from '../services/projects.service';

export const projectsController = {
  async list(_req: Request, res: Response): Promise<void> {
    const projects = await projectsService.listProjects();
    res.status(200).json({ data: projects });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const project = await projectsService.getProjectById(id);
    res.status(200).json({ data: project });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = parseSchema(createProjectSchema, req.body);
    const created = await projectsService.createProject(body);
    res.status(201).json({ data: created });
  },

  async update(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const body = parseSchema(updateProjectSchema, req.body);
    const updated = await projectsService.updateProject(id, body);
    res.status(200).json({ data: updated });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    await projectsService.deleteProject(id);
    res.status(204).send();
  },

  async listMembers(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const members = await projectsService.listProjectMembers(id);
    res.status(200).json({ data: members });
  },

  async addMember(req: Request, res: Response): Promise<void> {
    const { id } = parseSchema(idParamSchema, req.params);
    const { memberId } = parseSchema(addProjectMemberSchema, req.body);
    const members = await projectsService.addMemberToProject(id, memberId);
    res.status(201).json({ data: members });
  },

  async removeMember(req: Request, res: Response): Promise<void> {
    const { id, memberId } = parseSchema(projectMemberParamsSchema, req.params);
    await projectsService.removeMemberFromProject(id, memberId);
    res.status(204).send();
  },
};
