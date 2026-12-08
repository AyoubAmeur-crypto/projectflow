import { Menu } from 'lucide-react';
import { figmaAssets, resolveFigmaAsset } from '../../assets/figma';
import { getInitials } from '../../lib/utils';
import { Member } from '../../types/api';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/DropdownMenu';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onToggleTodayQuick: () => void;
  activeMember: Member | null;
  members: Member[];
  onSelectActiveMember: (member: Member) => void;
  onShowDemoNotice: (title: string, message: string) => void;
}

export function TopBar({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onToggleTodayQuick,
  activeMember,
  members,
  onSelectActiveMember,
  onShowDemoNotice,
}: TopBarProps) {
  const displayName = activeMember?.name ?? 'Anima Agrawal';
  const avatarSrc = resolveFigmaAsset(activeMember?.avatarPath ?? '/assets/figma/avatar-invite-1.png');

  return (
    <header className="flex h-[88px] shrink-0 items-center justify-between gap-4 border-b border-[#DBDBDB] bg-white px-4 sm:px-8 lg:px-[48px]">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[6px] border border-[#DBDBDB] text-[#0D062D] hover:bg-[#F5F5F5] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search input matching Figma 417x44 */}
        <label className="relative flex h-[44px] w-full max-w-[417px] items-center rounded-[6px] bg-[#F5F5F5] px-[16px] focus-within:ring-2 focus-within:ring-[#5030E5]">
          <img
            src={figmaAssets.iconSearch}
            alt=""
            className="mr-[16px] h-[22px] w-[22px] shrink-0"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search for anything..."
            aria-label="Search tasks by title or description"
            className="w-full bg-transparent text-[14px] text-[#0D062D] placeholder:text-[#787486] focus:outline-none"
          />
        </label>
      </div>

      {/* Right utility icons & user profile */}
      <div className="flex items-center gap-4 sm:gap-[32px]">
        <div className="hidden sm:flex items-center gap-[24px]">
          <button
            type="button"
            onClick={onToggleTodayQuick}
            aria-label="Filter tasks due today"
            title="Toggle Today due-date filter"
            className="rounded-[6px] p-1 hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconHeaderCalendar} alt="" className="h-[24px] w-[24px]" />
          </button>

          <button
            type="button"
            onClick={() =>
              onShowDemoNotice(
                'Workspace Help & Keyboard Shortcuts',
                'Click any task card to view details, add comments, or edit fields. Use the "..." menu on any card to move it across columns without dragging. Header notifications and messaging are demo-only UI controls.',
              )
            }
            aria-label="Workspace help"
            title="Help & shortcuts"
            className="rounded-[6px] p-1 hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconMessageQuestion} alt="" className="h-[24px] w-[24px]" />
          </button>

          <button
            type="button"
            onClick={() =>
              onShowDemoNotice(
                'Notifications (Demo Only)',
                'Notification alerts are part of the Figma UI preview. No real-time push notification backend is enabled in this local MVP.',
              )
            }
            aria-label="Notifications (demo only)"
            title="Notifications (demo only)"
            className="relative rounded-[6px] p-1 hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconNotification} alt="" className="h-[24px] w-[24px]" />
            <img
              src={figmaAssets.iconNotificationDot}
              alt=""
              className="absolute right-[5px] top-[5px] h-[6px] w-[6px]"
            />
          </button>
        </div>

        {/* User profile dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Switch active workspace demo profile"
              className="flex items-center gap-[14px] rounded-[8px] px-1.5 py-1 text-right hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
            >
              <div className="hidden md:block leading-tight">
                <p className="text-[16px] font-normal text-[#0D062D]">{displayName}</p>
                <p className="text-[14px] font-normal text-[#787486]">U.P, India</p>
              </div>
              <div className="h-[38px] w-[38px] shrink-0 overflow-hidden rounded-full bg-[#F5F5F5] flex items-center justify-center text-[12px] font-semibold text-[#5030E5]">
                {avatarSrc ? (
                  <img src={avatarSrc} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <span>{getInitials(displayName)}</span>
                )}
              </div>
              <img
                src={figmaAssets.iconArrowDownLg}
                alt=""
                className="h-[18px] w-[18px] shrink-0"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[240px]">
            <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#787486]">
              Demo Comment Author
            </div>
            <DropdownMenuSeparator />
            {members.map((member) => (
              <DropdownMenuItem
                key={member.id}
                onClick={() => onSelectActiveMember(member)}
                className={member.id === activeMember?.id ? 'bg-[#5030E5]/10 text-[#5030E5]' : ''}
              >
                <span className="truncate">{member.name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
