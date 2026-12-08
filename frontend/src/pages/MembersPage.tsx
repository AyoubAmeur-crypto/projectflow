import { useState } from 'react';
import { resolveFigmaAsset } from '../assets/figma';
import { useWorkspace } from '../components/layout/AppShell';
import { ProjectInviteDialog } from '../components/projects/ProjectInviteDialog';
import { useProjectMembers } from '../hooks/useProjectFlow';
import { getInitials } from '../lib/utils';

export function MembersPage() {
  const { projects, members } = useWorkspace();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const effectiveProjectId = selectedProjectId ?? projects[0]?.id ?? null;
  const effectiveProject = projects.find((p) => p.id === effectiveProjectId) ?? null;
  const projectMembersQuery = useProjectMembers(effectiveProjectId);
  const projectMembers = projectMembersQuery.data ?? [];
  const projectMemberIds = new Set(projectMembers.map((m) => m.id));

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-[48px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold text-[#0D062D]">Workspace Members</h1>
          <p className="mt-1 text-[14px] text-[#787486]">
            Seeded workspace members and project team assignments persisted in MySQL.
          </p>
        </div>

        {effectiveProject && (
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Select project to view membership"
              value={effectiveProject.id}
              onChange={(e) => setSelectedProjectId(Number(e.target.value))}
              className="rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] font-medium text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="rounded-[6px] bg-[#5030E5] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#4124C9]"
            >
              Manage Project Team
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => {
          const src = resolveFigmaAsset(member.avatarPath);
          const inProject = projectMemberIds.has(member.id);
          return (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-[16px] border border-[#DBDBDB] bg-white p-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#F5F5F5] flex items-center justify-center text-[13px] font-semibold text-[#5030E5]">
                  {src ? (
                    <img src={src} alt={member.name} className="h-full w-full object-cover" />
                  ) : (
                    getInitials(member.name)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[#0D062D]">{member.name}</p>
                  <p className="truncate text-[12px] text-[#787486]">{member.email}</p>
                </div>
              </div>
              {effectiveProject && (
                <span
                  className={`shrink-0 rounded-[4px] px-2 py-0.5 text-[11px] font-medium ${
                    inProject
                      ? 'bg-[rgba(131,194,157,0.2)] text-[#68B266]'
                      : 'bg-[#F5F5F5] text-[#787486]'
                  }`}
                >
                  {inProject ? 'In Project' : 'Not Assigned'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {effectiveProject && (
        <ProjectInviteDialog
          open={inviteOpen}
          projectId={effectiveProject.id}
          projectName={effectiveProject.name}
          projectMembers={projectMembers}
          workspaceMembers={members}
          onOpenChange={setInviteOpen}
        />
      )}
    </div>
  );
}
