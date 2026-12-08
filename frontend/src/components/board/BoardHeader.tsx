import { useState } from 'react';
import { X } from 'lucide-react';
import { figmaAssets } from '../../assets/figma';
import { Member, Project, TaskFilters, TaskPriority, TaskStatus } from '../../types/api';
import { AvatarStack } from '../ui/AvatarStack';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';

interface BoardHeaderProps {
  project: Project;
  projectMembers: Member[];
  filters: TaskFilters;
  dueDateToday: boolean;
  viewMode: 'board' | 'list';
  onChangeViewMode: (mode: 'board' | 'list') => void;
  onEditProject: () => void;
  onCopyLink: () => void;
  onOpenInvite: () => void;
  onToggleToday: () => void;
  onUpdateFilters: (next: Partial<TaskFilters>) => void;
  onClearAllFilters: () => void;
}

export function BoardHeader({
  project,
  projectMembers,
  filters,
  dueDateToday,
  viewMode,
  onChangeViewMode,
  onEditProject,
  onCopyLink,
  onOpenInvite,
  onToggleToday,
  onUpdateFilters,
  onClearAllFilters,
}: BoardHeaderProps) {
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);

  const activeFilterCount =
    (filters.priority ? 1 : 0) + (filters.status ? 1 : 0) + (filters.assigneeId ? 1 : 0);

  return (
    <section aria-label="Project board header" className="px-4 pt-[28px] sm:px-8 lg:px-[48px] lg:pt-[38px]">
      {/* Title + Invite Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-[14px]">
          <h1 className="text-[32px] font-semibold leading-none tracking-tight text-[#0D062D] sm:text-[42px] xl:text-[46px]">
            {project.name}
          </h1>
          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              onClick={onEditProject}
              aria-label={`Edit project ${project.name}`}
              title="Edit project"
              className="rounded-[6px] transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
            >
              <img src={figmaAssets.iconEditSquare} alt="" className="h-[30px] w-[30px]" />
            </button>
            <button
              type="button"
              onClick={onCopyLink}
              aria-label={`Copy link for ${project.name}`}
              title="Copy project link"
              className="relative flex h-[30px] w-[30px] items-center justify-center rounded-[6px] transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
            >
              <img src={figmaAssets.iconLinkSquare} alt="" className="h-[30px] w-[30px]" />
              <img src={figmaAssets.iconLink} alt="" className="absolute h-[16px] w-[16px]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-[14px]">
          <button
            type="button"
            onClick={onOpenInvite}
            className="flex items-center gap-[7px] rounded-[6px] px-2 py-1 text-[16px] font-medium text-[#5030E5] transition-colors hover:bg-[#5030E5]/10 focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconInviteAdd} alt="" className="h-[18px] w-[18px]" />
            <span>Invite</span>
          </button>

          <AvatarStack members={projectMembers} maxVisible={4} size="lg" />
        </div>
      </div>

      {/* Filter & View Switcher Row */}
      <div className="mt-[28px] flex flex-wrap items-center justify-between gap-3 lg:mt-[36px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          {/* Filter button */}
          <button
            type="button"
            onClick={() => setFilterDialogOpen(true)}
            className={`flex h-[40px] min-w-[122px] items-center justify-between gap-[10px] rounded-[6px] border px-[15px] text-[16px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5030E5] ${
              activeFilterCount > 0
                ? 'border-[#5030E5] bg-[#5030E5]/10 text-[#5030E5]'
                : 'border-[#787486] bg-white text-[#787486] hover:bg-[#F5F5F5]'
            }`}
          >
            <span className="flex items-center gap-[8px]">
              <img src={figmaAssets.iconFilter} alt="" className="h-[16px] w-[16px]" />
              <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </span>
            <img src={figmaAssets.iconArrowDownSm} alt="" className="h-[16px] w-[16px]" />
          </button>

          {/* Today button */}
          <button
            type="button"
            onClick={onToggleToday}
            aria-pressed={dueDateToday}
            className={`flex h-[40px] min-w-[122px] items-center justify-between gap-[10px] rounded-[6px] border px-[15px] text-[16px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5030E5] ${
              dueDateToday
                ? 'border-[#5030E5] bg-[#5030E5]/10 text-[#5030E5]'
                : 'border-[#787486] bg-white text-[#787486] hover:bg-[#F5F5F5]'
            }`}
          >
            <span className="flex items-center gap-[8px]">
              <img src={figmaAssets.iconTodayCalendar} alt="" className="h-[16px] w-[16px]" />
              <span>Today</span>
            </span>
            {dueDateToday ? (
              <X className="h-4 w-4" />
            ) : (
              <img src={figmaAssets.iconArrowDownSm} alt="" className="h-[16px] w-[16px]" />
            )}
          </button>

          {(activeFilterCount > 0 || dueDateToday || Boolean(filters.search)) && (
            <button
              type="button"
              onClick={onClearAllFilters}
              className="rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-[#5030E5] hover:bg-[#5030E5]/10"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Share + View Mode Switcher */}
        <div className="flex items-center gap-[18px]">
          <button
            type="button"
            onClick={onCopyLink}
            className="flex h-[40px] items-center gap-[8px] rounded-[6px] border border-[#787486] bg-white px-[15px] text-[16px] font-medium text-[#787486] transition-colors hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconShareUsers} alt="" className="h-[16px] w-[16px]" />
            <span>Share</span>
          </button>

          <img src={figmaAssets.dividerVerticalSm} alt="" className="h-[28px] w-px" />

          <div className="flex items-center gap-[12px]" role="group" aria-label="View switcher">
            <button
              type="button"
              aria-label="Board view"
              aria-pressed={viewMode === 'board'}
              onClick={() => onChangeViewMode('board')}
              className={`flex h-[40px] w-[40px] items-center justify-center rounded-[6px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#5030E5] ${
                viewMode === 'board'
                  ? 'bg-[#5030E5]'
                  : 'border border-transparent bg-[#F5F5F5] hover:border-[#DBDBDB]'
              }`}
            >
              <img
                src={figmaAssets.iconBoardView}
                alt=""
                className={`h-[20px] w-[20px] -rotate-90 ${
                  viewMode === 'board' ? '' : 'brightness-50 invert opacity-65'
                }`}
              />
            </button>

            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              onClick={() => onChangeViewMode('list')}
              className={`flex h-[40px] w-[40px] items-center justify-center rounded-[6px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#5030E5] ${
                viewMode === 'list'
                  ? 'bg-[#5030E5]'
                  : 'border border-transparent bg-white hover:bg-[#F5F5F5]'
              }`}
            >
              <span className="relative flex h-[21px] w-[21px] flex-col items-center justify-center gap-[3px]">
                <img
                  src={figmaAssets.iconMenuTop}
                  alt=""
                  className={`h-[6px] w-[16px] ${viewMode === 'list' ? 'brightness-0 invert' : ''}`}
                />
                <img
                  src={figmaAssets.iconMenuBottom}
                  alt=""
                  className={`h-[6px] w-[16px] ${viewMode === 'list' ? 'brightness-0 invert' : ''}`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Modal */}
      <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Filter Tasks</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="filter-priority"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Priority
              </label>
              <select
                id="filter-priority"
                value={filters.priority ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    priority: e.target.value ? (e.target.value as TaskPriority) : undefined,
                  })
                }
                className="w-full rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              >
                <option value="">All priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Column / Status
              </label>
              <select
                id="filter-status"
                value={filters.status ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    status: e.target.value ? (e.target.value as TaskStatus) : undefined,
                  })
                }
                className="w-full rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              >
                <option value="">All columns</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">On Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-assignee"
                className="mb-1 block text-[13px] font-medium text-[#0D062D]"
              >
                Assignee
              </label>
              <select
                id="filter-assignee"
                value={filters.assigneeId ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    assigneeId: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full rounded-[6px] border border-[#DBDBDB] bg-white px-3 py-2 text-[14px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
              >
                <option value="">All assignees</option>
                {projectMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  onClearAllFilters();
                  setFilterDialogOpen(false);
                }}
                className="rounded-[6px] border border-[#DBDBDB] px-3.5 py-2 text-[13px] font-medium text-[#787486] hover:bg-[#F5F5F5]"
              >
                Reset all
              </button>
              <button
                type="button"
                onClick={() => setFilterDialogOpen(false)}
                className="rounded-[6px] bg-[#5030E5] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4124C9]"
              >
                Apply
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
