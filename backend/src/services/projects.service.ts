import { ConflictError, NotFoundError } from '../exceptions/app-error';
import { withTransaction } from '../config/db';
import { membersRepository } from '../repositories/members.repository';
import { projectsRepository } from '../repositories/projects.repository';
import { CreateProjectInput, UpdateProjectInput } from '../schemas/project.schema';
import { MemberDto, ProjectDto } from '../types/domain';

export const projectsService = {
  async listProjects(): Promise<ProjectDto[]> {
    return projectsRepository.findAll();
  },

  async getProjectById(id: number): Promise<ProjectDto> {
    const project = await projectsRepository.findById(id);
    if (!project) {
      throw new NotFoundError(`Project ${id} not found`);
    }
    return project;
  },

  async createProject(input: CreateProjectInput): Promise<ProjectDto> {
    return projectsRepository.create(input);
  },

  async updateProject(id: number, input: UpdateProjectInput): Promise<ProjectDto> {
    const updated = await projectsRepository.update(id, input);
    if (!updated) {
      throw new NotFoundError(`Project ${id} not found`);
    }
    return updated;
  },

  async deleteProject(id: number): Promise<void> {
    const deleted = await projectsRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Project ${id} not found`);
    }
  },

  async listProjectMembers(projectId: number): Promise<MemberDto[]> {
    const project = await projectsRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError(`Project ${projectId} not found`);
    }
    return membersRepository.findByProjectId(projectId);
  },

  async addMemberToProject(projectId: number, memberId: number): Promise<MemberDto[]> {
    return withTransaction(async (conn) => {
      const exists = await projectsRepository.lockById(projectId, conn);
      if (!exists) {
        throw new NotFoundError(`Project ${projectId} not found`);
      }

      const member = await membersRepository.findById(memberId, conn);
      if (!member) {
        throw new NotFoundError(`Member ${memberId} not found`);
      }

      const alreadyMember = await membersRepository.isProjectMember(projectId, memberId, conn);
      if (alreadyMember) {
        throw new ConflictError(`Member ${memberId} is already assigned to project ${projectId}`);
      }

      await membersRepository.addToProject(projectId, memberId, conn);
      return membersRepository.findByProjectId(projectId, conn);
    });
  },

  async removeMemberFromProject(projectId: number, memberId: number): Promise<void> {
    return withTransaction(async (conn) => {
      const exists = await projectsRepository.lockById(projectId, conn);
      if (!exists) {
        throw new NotFoundError(`Project ${projectId} not found`);
      }

      const removed = await membersRepository.removeFromProjectWithAssignments(
        projectId,
        memberId,
        conn,
      );
      if (!removed) {
        throw new NotFoundError(`Member ${memberId} is not a member of project ${projectId}`);
      }
    });
  },
};
