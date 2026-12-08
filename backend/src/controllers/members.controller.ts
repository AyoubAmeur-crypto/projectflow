import { Request, Response } from 'express';
import { membersService } from '../services/members.service';

export const membersController = {
  async list(_req: Request, res: Response): Promise<void> {
    const members = await membersService.listWorkspaceMembers();
    res.status(200).json({ data: members });
  },
};
