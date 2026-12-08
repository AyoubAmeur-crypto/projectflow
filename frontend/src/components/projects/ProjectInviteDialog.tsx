import { UserMinus, UserPlus } from 'lucide-react';
import { resolveFigmaAsset } from '../../assets/figma';
import { useAddProjectMember, useRemoveProjectMember } from '../../hooks/useProjectFlow';
import { getInitials } from '../../lib/utils';
import { Member } from '../../types/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import { useToast } from '../ui/Toast';

interface ProjectInviteDialogProps {
  open: boolean;
  projectId: number;
  projectName: string;
  projectMembers: Member[];
  workspaceMembers: Member[];
  onOpenChange: (open: boolean) => void;
}

export function ProjectInviteDialog({
  open,
  projectId,
  projectName,
  projectMembers,
  workspaceMembers,
  onOpenChange,
}: ProjectInviteDialogProps) {
  const { notify } = useToast();
  const addMember = useAddProjectMember(projectId);
  const removeMember = useRemoveProjectMember(projectId);

  const memberIds = new Set(projectMembers.map((m) => m.id));
  const availableToInvite = workspaceMembers.filter((m) => !memberIds.has(m.id));

  const handleAdd = async (member: Member) => {
    try {
      await addMember.mutateAsync(member.id);
      notify(`Added ${member.name} to ${projectName}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add member', 'error');
    }
  };

  const handleRemove = async (member: Member) => {
    try {
      await removeMember.mutateAsync(member.id);
      notify(
        `Removed ${member.name} from ${projectName} (and cleared project task assignments)`,
        'info',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to remove member', 'error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Team — {projectName}</DialogTitle>
          <DialogDescription>
            Add existing workspace members to this project (local workspace membership, no email
            delivery). Removing a member also clears their task assignments on this project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-[#787486]">
              Current Members ({projectMembers.length})
            </h4>
            {projectMembers.length === 0 ? (
              <p className="rounded-[8px] bg-[#F5F5F5] p-3 text-[13px] text-[#787486]">
                No members assigned to this project yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {projectMembers.map((member) => {
                  const src = resolveFigmaAsset(member.avatarPath);
                  return (
                    <li
                      key={member.id}
                      className="flex items-center justify-between rounded-[8px] border border-[#DBDBDB] px-3 py-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#F5F5F5] flex items-center justify-center text-[11px] font-semibold text-[#5030E5]">
                          {src ? (
                            <img src={src} alt={member.name} className="h-full w-full object-cover" />
                          ) : (
                            getInitials(member.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium text-[#0D062D]">
                            {member.name}
                          </p>
                          <p className="truncate text-[12px] text-[#787486]">{member.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={removeMember.isPending}
                        onClick={() => void handleRemove(member)}
                        className="ml-2 flex items-center gap-1 rounded-[6px] px-2.5 py-1.5 text-[12px] font-medium text-[#D8727D] hover:bg-[#FFF5F6] disabled:opacity-50"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-[#787486]">
              Invite Existing Workspace Member ({availableToInvite.length})
            </h4>
            {availableToInvite.length === 0 ? (
              <p className="rounded-[8px] bg-[#F5F5F5] p-3 text-[13px] text-[#787486]">
                All workspace members are already on this project.
              </p>
            ) : (
              <ul className="space-y-2">
                {availableToInvite.map((member) => {
                  const src = resolveFigmaAsset(member.avatarPath);
                  return (
                    <li
                      key={member.id}
                      className="flex items-center justify-between rounded-[8px] border border-[#DBDBDB] px-3 py-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#F5F5F5] flex items-center justify-center text-[11px] font-semibold text-[#5030E5]">
                          {src ? (
                            <img src={src} alt={member.name} className="h-full w-full object-cover" />
                          ) : (
                            getInitials(member.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium text-[#0D062D]">
                            {member.name}
                          </p>
                          <p className="truncate text-[12px] text-[#787486]">{member.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={addMember.isPending}
                        onClick={() => void handleAdd(member)}
                        className="ml-2 flex items-center gap-1 rounded-[6px] bg-[#5030E5]/10 px-2.5 py-1.5 text-[12px] font-medium text-[#5030E5] hover:bg-[#5030E5]/20 disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
