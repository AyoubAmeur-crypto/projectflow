import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
  useWorkspaceMembers,
} from '../../hooks/useProjectFlow';
import { getTodayIsoDate } from '../../lib/utils';
import { Member, Project } from '../../types/api';
import { DeleteProjectDialog } from '../projects/DeleteProjectDialog';
import { ProjectFormDialog } from '../projects/ProjectFormDialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import { useToast } from '../ui/Toast';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface WorkspaceContextValue {
  projects: Project[];
  projectsLoading: boolean;
  projectsError: Error | null;
  refetchProjects: () => void;
  members: Member[];
  activeMember: Member | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  dueDateToday: boolean;
  setDueDateToday: (v: boolean | ((prev: boolean) => boolean)) => void;
  openCreateProject: () => void;
  openEditProject: (project: Project) => void;
  openDeleteProject: (project: Project) => void;
  todayIso: string;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside AppShell');
  return ctx;
}

const PREF_SIDEBAR_COLLAPSED = 'projectflow.sidebarCollapsed';

export function AppShell() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const { notify } = useToast();

  const projectsQuery = useProjects();
  const membersQuery = useWorkspaceMembers();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const members = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);

  const activeProjectId = projectId ? Number(projectId) : (projects[0]?.id ?? null);

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(PREF_SIDEBAR_COLLAPSED) === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dueDateToday, setDueDateToday] = useState(false);
  const [activeMemberId, setActiveMemberId] = useState<number>(1);

  const [projectModalState, setProjectModalState] = useState<
    | { mode: 'closed' }
    | { mode: 'create' }
    | { mode: 'edit'; project: Project }
  >({ mode: 'closed' });
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [noticeDialog, setNoticeDialog] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    localStorage.setItem(PREF_SIDEBAR_COLLAPSED, String(collapsed));
  }, [collapsed]);

  const activeMember = useMemo(
    () => members.find((m) => m.id === activeMemberId) ?? members[0] ?? null,
    [members, activeMemberId],
  );

  const handleProjectSubmit = async (values: {
    name: string;
    description: string;
    color: string;
  }) => {
    if (projectModalState.mode === 'create') {
      const created = await createProject.mutateAsync(values);
      notify(`Created project "${created.name}"`, 'success');
      setProjectModalState({ mode: 'closed' });
      navigate(`/projects/${created.id}`);
    } else if (projectModalState.mode === 'edit') {
      const updated = await updateProject.mutateAsync({
        id: projectModalState.project.id,
        payload: values,
      });
      notify(`Updated project "${updated.name}"`, 'success');
      setProjectModalState({ mode: 'closed' });
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!projectToDelete) return;
    const deletingId = projectToDelete.id;
    const deletingName = projectToDelete.name;
    await deleteProject.mutateAsync(deletingId);
    notify(`Deleted project "${deletingName}"`, 'success');
    setProjectToDelete(null);

    const remaining = projects.filter((p) => p.id !== deletingId);
    if (activeProjectId === deletingId) {
      if (remaining[0]) {
        navigate(`/projects/${remaining[0].id}`);
      } else {
        navigate('/home');
      }
    }
  };

  const ctxValue: WorkspaceContextValue = {
    projects,
    projectsLoading: projectsQuery.isLoading,
    projectsError: projectsQuery.error,
    refetchProjects: () => void projectsQuery.refetch(),
    members,
    activeMember,
    searchQuery,
    setSearchQuery,
    dueDateToday,
    setDueDateToday,
    openCreateProject: () => setProjectModalState({ mode: 'create' }),
    openEditProject: (project) => setProjectModalState({ mode: 'edit', project }),
    openDeleteProject: (project) => setProjectToDelete(project),
    todayIso: getTodayIsoDate(),
  };

  return (
    <WorkspaceContext.Provider value={ctxValue}>
      <div className="flex min-h-screen w-full bg-white text-[#0D062D]">
        <Sidebar
          projects={projects}
          activeProjectId={activeProjectId}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onCloseMobile={() => setMobileOpen(false)}
          onCreateProject={() => setProjectModalState({ mode: 'create' })}
          onEditProject={(project) => setProjectModalState({ mode: 'edit', project })}
          onDeleteProject={(project) => setProjectToDelete(project)}
          onOpenThoughtsDemo={() =>
            setNoticeDialog({
              title: 'Thoughts Time (Demo Only)',
              message:
                'Direct peer messaging is a visual showcase from the Figma Community design and is disabled in this MVP. Use task comments inside any task card for real database-persisted collaboration.',
            })
          }
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileOpen(true)}
            onToggleTodayQuick={() => setDueDateToday((prev) => !prev)}
            activeMember={activeMember}
            members={members}
            onSelectActiveMember={(m) => {
              setActiveMemberId(m.id);
              notify(`Switched demo comment author to ${m.name}`, 'info');
            }}
            onShowDemoNotice={(title, message) => setNoticeDialog({ title, message })}
          />

          <main className="flex-1 overflow-x-hidden bg-white">
            <Outlet />
          </main>
        </div>
      </div>

      <ProjectFormDialog
        open={projectModalState.mode !== 'closed'}
        mode={projectModalState.mode === 'edit' ? 'edit' : 'create'}
        initialProject={projectModalState.mode === 'edit' ? projectModalState.project : null}
        isSubmitting={createProject.isPending || updateProject.isPending}
        onOpenChange={(open) => {
          if (!open) setProjectModalState({ mode: 'closed' });
        }}
        onSubmit={handleProjectSubmit}
      />

      <DeleteProjectDialog
        project={projectToDelete}
        isDeleting={deleteProject.isPending}
        onOpenChange={(open) => {
          if (!open) setProjectToDelete(null);
        }}
        onConfirm={handleConfirmDeleteProject}
      />

      <Dialog open={noticeDialog !== null} onOpenChange={(open) => !open && setNoticeDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{noticeDialog?.title}</DialogTitle>
            <DialogDescription>{noticeDialog?.message}</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setNoticeDialog(null)}
              className="rounded-[6px] bg-[#5030E5] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#4124C9]"
            >
              Got it
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </WorkspaceContext.Provider>
  );
}
