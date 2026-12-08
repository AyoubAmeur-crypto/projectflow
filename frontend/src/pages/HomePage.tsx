import { Link } from 'react-router-dom';
import { ArrowRight, FolderKanban, Plus, Users } from 'lucide-react';
import { useWorkspace } from '../components/layout/AppShell';

export function HomePage() {
  const { projects, members, projectsLoading, openCreateProject } = useWorkspace();
  const totalTasks = projects.reduce((sum, p) => sum + p.taskCount, 0);

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-[48px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#0D062D]">Workspace Overview</h1>
          <p className="mt-1 text-[14px] text-[#787486]">
            Select a project board to manage tasks, members, and column workflows.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateProject}
          className="inline-flex items-center gap-2 rounded-[6px] bg-[#5030E5] px-4 py-2.5 text-[14px] font-medium text-white hover:bg-[#4124C9]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[16px] bg-[#F5F5F5] p-5">
          <p className="text-[12px] font-bold uppercase text-[#787486]">Active Projects</p>
          <p className="mt-2 text-[28px] font-semibold text-[#0D062D]">{projects.length}</p>
        </div>
        <div className="rounded-[16px] bg-[#F5F5F5] p-5">
          <p className="text-[12px] font-bold uppercase text-[#787486]">Tracked Tasks</p>
          <p className="mt-2 text-[28px] font-semibold text-[#0D062D]">{totalTasks}</p>
        </div>
        <div className="rounded-[16px] bg-[#F5F5F5] p-5">
          <p className="text-[12px] font-bold uppercase text-[#787486]">Workspace Members</p>
          <p className="mt-2 text-[28px] font-semibold text-[#0D062D]">{members.length}</p>
        </div>
      </div>

      {/* Project cards */}
      <h2 className="mt-8 text-[18px] font-semibold text-[#0D062D]">My Projects</h2>
      {projectsLoading ? (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-[16px] bg-[#F5F5F5]" />
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group rounded-[16px] border border-[#DBDBDB] bg-white p-5 transition-all hover:border-[#5030E5]/50 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  <h3 className="text-[18px] font-semibold text-[#0D062D] group-hover:text-[#5030E5]">
                    {project.name}
                  </h3>
                </div>
                <ArrowRight className="h-4 w-4 text-[#787486] transition-transform group-hover:translate-x-1 group-hover:text-[#5030E5]" />
              </div>
              <p className="mt-2 line-clamp-2 text-[13px] text-[#787486]">
                {project.description || 'No description provided.'}
              </p>
              <div className="mt-4 flex items-center gap-5 text-[12px] font-medium text-[#787486]">
                <span className="inline-flex items-center gap-1.5">
                  <FolderKanban className="h-3.5 w-3.5" />
                  {project.taskCount} tasks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {project.memberCount} members
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
