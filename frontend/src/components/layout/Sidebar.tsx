import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, Pencil, Trash2, X } from 'lucide-react';
import { figmaAssets } from '../../assets/figma';
import { cn } from '../../lib/utils';
import { Project } from '../../types/api';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/DropdownMenu';

interface SidebarProps {
  projects: Project[];
  activeProjectId: number | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onCreateProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  onOpenThoughtsDemo: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/home', icon: figmaAssets.iconNavHome },
  { label: 'Messages', to: '/messages', icon: figmaAssets.iconNavMessages },
  { label: 'Tasks', to: '/tasks', icon: figmaAssets.iconNavTasks },
  { label: 'Members', to: '/members', icon: figmaAssets.iconNavMembers },
  { label: 'Settings', to: '/settings', icon: figmaAssets.iconNavSettings },
];

export function Sidebar({
  projects,
  activeProjectId,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onOpenThoughtsDemo,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSelectProject = (projectId: number) => {
    navigate(`/projects/${projectId}`);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside
      aria-label="Workspace navigation"
      className={cn(
        'flex h-full flex-col border-r border-[#DBDBDB] bg-white transition-all duration-200',
        collapsed ? 'w-[78px]' : 'w-[250px]',
      )}
    >
      {/* Brand header */}
      <div className="flex h-[88px] shrink-0 items-center justify-between border-b border-[#DBDBDB] px-[22px]">
        <button
          type="button"
          onClick={() => {
            if (projects[0]) navigate(`/projects/${projects[0].id}`);
            else navigate('/home');
            onCloseMobile();
          }}
          className="flex items-center gap-[9px] text-left focus:outline-none focus:ring-2 focus:ring-[#5030E5] rounded-[6px]"
        >
          <img
            src={figmaAssets.iconLogoColorfilter}
            alt=""
            className="h-[24px] w-[24px] shrink-0"
          />
          {!collapsed && (
            <span className="text-[20px] font-semibold tracking-tight text-[#0D062D] whitespace-nowrap">
              Project M.
            </span>
          )}
        </button>

        {/* Collapse button on desktop */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex items-center justify-center rounded-[6px] p-1 hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
        >
          <span className={cn('flex items-center transition-transform', collapsed && 'rotate-180')}>
            <img src={figmaAssets.iconCollapseArrowLeft} alt="" className="h-[20px] w-[20px]" />
            <img
              src={figmaAssets.iconCollapseArrowLeft}
              alt=""
              className="-ml-[14px] h-[20px] w-[20px]"
            />
          </span>
        </button>

        {/* Close button on mobile */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex lg:hidden items-center justify-center rounded-[6px] p-1 text-[#787486] hover:bg-[#F5F5F5]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main navigation + Projects scrollable body */}
      <div className="flex flex-1 flex-col overflow-y-auto px-[12px] py-[22px]">
        <nav aria-label="Primary links" className="space-y-[10px] px-[10px]">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-[14px] rounded-[6px] px-[6px] py-[7px] text-[16px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5030E5]',
                  isActive
                    ? 'bg-[rgba(80,48,229,0.08)] text-[#0D062D] font-semibold'
                    : 'text-[#787486] hover:bg-[#F5F5F5] hover:text-[#0D062D]',
                  collapsed && 'justify-center px-0',
                )
              }
            >
              <img src={item.icon} alt="" className="h-[24px] w-[24px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="my-[22px] border-t border-[#DBDBDB]" />

        {/* My Projects */}
        <div>
          <div
            className={cn(
              'flex items-center px-[10px]',
              collapsed ? 'justify-center' : 'justify-between',
            )}
          >
            {!collapsed && (
              <span className="text-[12px] font-bold uppercase tracking-wide text-[#787486]">
                MY PROJECTS
              </span>
            )}
            <button
              type="button"
              onClick={onCreateProject}
              aria-label="Create new project"
              title="Create new project"
              className="rounded-[4px] p-0.5 hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
            >
              <img src={figmaAssets.iconAddSquare} alt="" className="h-[16px] w-[16px]" />
            </button>
          </div>

          <ul className="mt-[16px] space-y-[6px]" aria-label="My Projects">
            {projects.map((project) => {
              const isBoardRoute =
                location.pathname === '/' || location.pathname.startsWith('/projects/');
              const isActive = isBoardRoute && activeProjectId === project.id;

              return (
                <li key={project.id} className="group relative">
                  <div
                    className={cn(
                      'flex h-[39px] items-center rounded-[6px] px-[12px] transition-colors',
                      isActive
                        ? 'bg-[rgba(80,48,229,0.08)] text-[#0D062D]'
                        : 'text-[#787486] hover:bg-[#F5F5F5] hover:text-[#0D062D]',
                      collapsed && 'justify-center px-0',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectProject(project.id)}
                      title={project.name}
                      className={cn(
                        'flex flex-1 items-center gap-[16px] overflow-hidden text-left focus:outline-none',
                        collapsed && 'justify-center',
                      )}
                    >
                      <span
                        className="h-[8px] w-[8px] shrink-0 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      {!collapsed && (
                        <span
                          className={cn(
                            'truncate text-[16px]',
                            isActive ? 'font-semibold text-[#0D062D]' : 'font-medium',
                          )}
                        >
                          {project.name}
                        </span>
                      )}
                    </button>

                    {!collapsed && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Project actions for ${project.name}`}
                            className={cn(
                              'ml-1 rounded-[4px] p-1 text-[#0D062D] transition-opacity focus:outline-none focus:ring-2 focus:ring-[#5030E5]',
                              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus:opacity-100',
                            )}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEditProject(project)}>
                            <Pencil className="h-3.5 w-3.5 text-[#787486]" />
                            Rename / Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onDeleteProject(project)}
                            className="text-[#D8727D] focus:text-[#D8727D]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Project
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Thoughts Time Card (Figma 2:165) */}
        {!collapsed && (
          <div className="mt-auto px-[10px] pt-[44px]">
            <div className="relative rounded-[16px] bg-[#F5F5F5] px-[18px] pb-[20px] pt-[38px] text-center">
              <div className="absolute -top-[33px] left-1/2 flex h-[66px] w-[66px] -translate-x-1/2 items-center justify-center rounded-full bg-[#F5F5F5]">
                <img
                  src={figmaAssets.thoughtsLampGlow}
                  alt=""
                  className="pointer-events-none absolute h-[66px] w-[66px]"
                />
                <img
                  src={figmaAssets.iconLampOn}
                  alt=""
                  className="relative h-[24px] w-[24px]"
                />
              </div>

              <h3 className="text-[14px] font-medium text-black">Thoughts Time</h3>
              <p className="mt-[10px] text-[12px] leading-[1.4] text-[#787486]">
                We don’t have any notice for you, till then you can share your thoughts with your
                peers.
              </p>
              <button
                type="button"
                onClick={onOpenThoughtsDemo}
                className="mt-[14px] h-[40px] w-full rounded-[4px] bg-white text-[14px] font-medium text-black transition-colors hover:bg-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
              >
                Write a message
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block lg:shrink-0">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0D062D]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
