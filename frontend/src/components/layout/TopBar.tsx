import { Menu } from 'lucide-react';
import { figmaAssets } from '../../assets/figma';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onToggleTodayQuick: () => void;
  onShowDemoNotice: (title: string, message: string) => void;
}

export function TopBar({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onToggleTodayQuick,
  onShowDemoNotice,
}: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#DBDBDB] bg-white px-4 sm:px-8 lg:px-[48px]">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[#DBDBDB] text-[#0D062D] hover:bg-[#F5F5F5] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search input matching Figma 417x44 */}
        <label className="relative flex h-9 w-full max-w-[417px] items-center rounded-[6px] bg-[#F5F5F5] px-[16px] focus-within:ring-2 focus-within:ring-[#5030E5]">
          <img
            src={figmaAssets.iconSearch}
            alt=""
            className="mr-3 h-5 w-5 shrink-0"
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

      {/* Workspace shortcuts */}
      <div className="hidden items-center gap-5 sm:flex">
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
    </header>
  );
}
