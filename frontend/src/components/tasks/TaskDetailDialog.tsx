import { useState } from 'react';
import { Calendar, MessageSquare, Paperclip, Pencil, Send, Trash2 } from 'lucide-react';
import { resolveFigmaAsset } from '../../assets/figma';
import {
  useAddTaskComment,
  useDeleteTask,
  useTask,
  useTaskComments,
} from '../../hooks/useProjectFlow';
import { getInitials } from '../../lib/utils';
import { Member, Task } from '../../types/api';
import { AvatarStack } from '../ui/AvatarStack';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import { useToast } from '../ui/Toast';

interface TaskDetailDialogProps {
  taskId: number | null;
  projectId: number;
  activeMember: Member | null;
  workspaceMembers: Member[];
  onOpenChange: (open: boolean) => void;
  onEditTask: (task: Task) => void;
}

export function TaskDetailDialog({
  taskId,
  projectId,
  activeMember,
  workspaceMembers,
  onOpenChange,
  onEditTask,
}: TaskDetailDialogProps) {
  const { notify } = useToast();
  const taskQuery = useTask(taskId);
  const commentsQuery = useTaskComments(taskId);
  const deleteTask = useDeleteTask(projectId);
  const addComment = useAddTaskComment(projectId, taskId ?? 0);

  const [commentBody, setCommentBody] = useState('');
  const [selectedAuthorId, setSelectedAuthorId] = useState<number | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const task = taskQuery.data;
  const comments = commentsQuery.data ?? [];
  const authorId = selectedAuthorId ?? activeMember?.id ?? workspaceMembers[0]?.id ?? 1;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentBody.trim();
    if (!trimmed || !taskId) return;
    try {
      await addComment.mutateAsync({ memberId: authorId, body: trimmed });
      setCommentBody('');
      notify('Comment added', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add comment', 'error');
    }
  };

  const handleDelete = async () => {
    if (!taskId) return;
    try {
      await deleteTask.mutateAsync(taskId);
      notify('Task deleted', 'success');
      setConfirmingDelete(false);
      onOpenChange(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete task', 'error');
    }
  };

  return (
    <Dialog
      open={taskId !== null}
      onOpenChange={(open) => {
        if (!open) setConfirmingDelete(false);
        onOpenChange(open);
      }}
    >
      <DialogContent className="max-w-2xl">
        {taskQuery.isLoading ? (
          <div className="space-y-3 py-6">
            <div className="h-6 w-2/3 animate-pulse rounded bg-[#F5F5F5]" />
            <div className="h-20 w-full animate-pulse rounded bg-[#F5F5F5]" />
          </div>
        ) : taskQuery.error || !task ? (
          <div className="py-6 text-center">
            <p className="text-[14px] text-[#D8727D]">
              {taskQuery.error?.message ?? 'Task could not be loaded.'}
            </p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`rounded-[4px] px-2 py-0.5 text-[12px] font-medium ${
                    task.status === 'DONE'
                      ? 'bg-[rgba(131,194,157,0.2)] text-[#68B266]'
                      : task.priority === 'HIGH'
                        ? 'bg-[rgba(216,114,125,0.1)] text-[#D8727D]'
                        : task.priority === 'MEDIUM'
                          ? 'bg-[rgba(80,48,229,0.1)] text-[#5030E5]'
                          : 'bg-[rgba(223,168,116,0.2)] text-[#D58D49]'
                  }`}
                >
                  {task.status === 'DONE'
                    ? 'Completed'
                    : task.priority === 'HIGH'
                      ? 'High'
                      : task.priority === 'MEDIUM'
                        ? 'Medium'
                        : 'Low'}
                </span>
                <span className="rounded-[4px] bg-[#F5F5F5] px-2 py-0.5 text-[12px] font-medium text-[#787486]">
                  {task.status === 'TODO'
                    ? 'To Do'
                    : task.status === 'IN_PROGRESS'
                      ? 'On Progress'
                      : 'Done'}
                </span>
                {task.dueDate && (
                  <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#F5F5F5] px-2 py-0.5 text-[12px] text-[#787486]">
                    <Calendar className="h-3.5 w-3.5" />
                    Due {task.dueDate}
                  </span>
                )}
              </div>

              <DialogTitle className="text-[20px]">{task.title}</DialogTitle>
              <DialogDescription className="text-[14px] text-[#787486] whitespace-pre-wrap">
                {task.description || 'No description provided.'}
              </DialogDescription>
            </DialogHeader>

            {/* Quick actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#DBDBDB] py-3">
              <div className="flex items-center gap-3">
                <span className="text-[12px] font-semibold uppercase tracking-wide text-[#787486]">
                  Assignees
                </span>
                {task.assignees.length > 0 ? (
                  <AvatarStack members={task.assignees} maxVisible={5} size="sm" />
                ) : (
                  <span className="text-[12px] text-[#787486]">Unassigned</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditTask(task)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#DBDBDB] px-3 py-1.5 text-[13px] font-medium text-[#0D062D] hover:bg-[#F5F5F5]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#5030E5]" />
                  Edit Task
                </button>

                {!confirmingDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D8727D]/40 px-3 py-1.5 text-[13px] font-medium text-[#D8727D] hover:bg-[#FFF5F6]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={deleteTask.isPending}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#D8727D] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#C45C68]"
                  >
                    {deleteTask.isPending ? 'Deleting...' : 'Confirm Delete'}
                  </button>
                )}
              </div>
            </div>

            {/* Attachments metadata */}
            <div className="mt-4">
              <h4 className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#0D062D]">
                <Paperclip className="h-4 w-4 text-[#787486]" />
                Attachments ({task.attachments.length})
                <span className="ml-1 text-[11px] font-normal text-[#787486]">
                  (Seeded metadata; file upload disabled in MVP)
                </span>
              </h4>
              {task.attachments.length === 0 ? (
                <p className="text-[12px] text-[#787486]">No files attached to this task.</p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {task.attachments.map((att) => {
                    const imgSrc = resolveFigmaAsset(att.localAssetPath);
                    return (
                      <div
                        key={att.id}
                        className="flex items-center gap-3 rounded-[8px] border border-[#DBDBDB] p-2"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={att.filename}
                            className="h-12 w-16 shrink-0 rounded-[6px] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[6px] bg-[#F5F5F5] text-[#787486]">
                            <Paperclip className="h-4 w-4" />
                          </div>
                        )}
                        <span className="truncate text-[12px] font-medium text-[#0D062D]">
                          {att.filename}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Comments */}
            <div className="mt-5">
              <h4 className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-[#0D062D]">
                <MessageSquare className="h-4 w-4 text-[#787486]" />
                Comments ({comments.length})
              </h4>

              <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
                {commentsQuery.isLoading ? (
                  <p className="text-[12px] text-[#787486]">Loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="rounded-[8px] bg-[#F5F5F5] p-3 text-[12px] text-[#787486]">
                    No comments yet. Start the discussion below.
                  </p>
                ) : (
                  comments.map((comment) => {
                    const src = resolveFigmaAsset(comment.member.avatarPath);
                    return (
                      <div
                        key={comment.id}
                        className="flex gap-2.5 rounded-[8px] bg-[#F5F5F5] p-3"
                      >
                        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-white flex items-center justify-center text-[10px] font-semibold text-[#5030E5]">
                          {src ? (
                            <img
                              src={src}
                              alt={comment.member.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(comment.member.name)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-semibold text-[#0D062D]">
                              {comment.member.name}
                            </span>
                            <span className="text-[11px] text-[#787486]">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[13px] text-[#0D062D] whitespace-pre-wrap">
                            {comment.body}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={(e) => void handleAddComment(e)} className="mt-3 space-y-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="comment-author" className="text-[12px] text-[#787486]">
                    Post as:
                  </label>
                  <select
                    id="comment-author"
                    value={authorId}
                    onChange={(e) => setSelectedAuthorId(Number(e.target.value))}
                    className="rounded-[6px] border border-[#DBDBDB] bg-white px-2 py-1 text-[12px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
                  >
                    {workspaceMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Write a comment..."
                    aria-label="Write a comment"
                    className="flex-1 rounded-[6px] border border-[#DBDBDB] px-3 py-2 text-[13px] text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={addComment.isPending || !commentBody.trim()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#5030E5] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#4124C9] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
