import { Project } from '../../types/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';

interface DeleteProjectDialogProps {
  project: Project | null;
  isDeleting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function DeleteProjectDialog({
  project,
  isDeleting,
  onOpenChange,
  onConfirm,
}: DeleteProjectDialogProps) {
  return (
    <Dialog open={project !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Project “{project?.name}”?</DialogTitle>
          <DialogDescription>
            This permanently deletes the project and cascades all {project?.taskCount ?? 0} task(s),
            comments, attachments, and project member associations from MySQL.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-[6px] border border-[#DBDBDB] px-4 py-2 text-[14px] font-medium text-[#787486] hover:bg-[#F5F5F5]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => void onConfirm()}
            className="rounded-[6px] bg-[#D8727D] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#C45C68] disabled:opacity-60"
          >
            {isDeleting ? 'Deleting...' : 'Delete Project'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
