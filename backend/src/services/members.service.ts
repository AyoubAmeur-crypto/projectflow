import { membersRepository } from '../repositories/members.repository';
import { MemberDto } from '../types/domain';

export const membersService = {
  async listWorkspaceMembers(): Promise<MemberDto[]> {
    return membersRepository.findAll();
  },
};
