import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowRightLeft, Eye, Pencil, Trash2 } from 'lucide-react';
import { figmaAssets, resolveFigmaAsset } from '../../assets/figma';
import { Task, TaskStatus } from '../../types/api';
import { AvatarStack } from '../ui/AvatarStack';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/DropdownMenu';

interface TaskCardProps {
  task: Task;
  dragDisabled?: boolean;
  isOverlay?: boolean;
  onOpenDetails: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onMoveStatus: (task: Task, targetStatus: TaskStatus) => void;
  onDeleteTask: (task: Task) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'On Progress',
  DONE: 'Done',
};

function PriorityBadge({ task }: { task: Task }) {
  if (task.status === 'DONE') {
    return (
      <span className="inline-flex h-[23px] items-center rounded-[4px] bg-[rgba(131,194,157,0.2)] px-[6px] text-[12px] font-medium text-[#68B266]">
        Completed
      </span>
    );
  }

  if (task.priority === 'HIGH') {
    return (
      <span className="inline-flex h-[23px] items-center rounded-[4px] bg-[rgba(216,114,125,0.1)] px-[6px] text-[12px] font-medium text-[#D8727D]">
        High
      </span>
    );
  }

  if (task.priority === 'MEDIUM') {
    return (
      <span className="inline-flex h-[23px] items-center rounded-[4px] bg-[rgba(80,48,229,0.1)] px-[6px] text-[12px] font-medium text-[#5030E5]">
        Medium
      </span>
    );
  }

  return (
    <span className="inline-flex h-[23px] items-center rounded-[4px] bg-[rgba(223,168,116,0.2)] px-[6px] text-[12px] font-medium text-[#D58D49]">
      Low
    </span>
  );
}

export function TaskCard({
  task,
  dragDisabled = false,
  isOverlay = false,
  onOpenDetails,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
}: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task-${task.id}`,
    data: { type: 'task', task },
    disabled: dragDisabled || isOverlay,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const visualAttachments = task.attachments
    .map((att) => ({ ...att, resolvedUrl: resolveFigmaAsset(att.localAssetPath) }))
    .filter((att) => att.resolvedUrl !== null);

  if (isDragging && !isOverlay) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[177px] w-full rounded-[10px] border border-dashed border-[#5030E5]/60 bg-[#5030E5]/[0.06]"
        aria-hidden="true"
      />
    );
  }

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      {...(isOverlay || dragDisabled ? {} : { ...attributes, ...listeners })}
      data-testid={`task-card-${task.id}`}
      className={`group rounded-[16px] bg-white p-[20px] transition-shadow ${
        isOverlay
          ? 'rotate-[3deg] shadow-[0_20px_40px_rgba(13,6,45,0.18)] cursor-grabbing'
          : dragDisabled
            ? 'cursor-pointer hover:shadow-sm'
            : 'cursor-grab hover:shadow-sm active:cursor-grabbing'
      }`}
      onClick={() => {
        if (!isOverlay) onOpenDetails(task);
      }}
    >
      {/* Badge + More menu */}
      <div className="flex items-center justify-between gap-2">
        <PriorityBadge task={task} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Actions for task ${task.title}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="rounded-[4px] px-1.5 py-0.5 text-[16px] font-extrabold leading-none tracking-[-1.12px] text-[#0D062D] hover:bg-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
            >
              . . .
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <DropdownMenuItem onClick={() => onOpenDetails(task)}>
              <Eye className="h-3.5 w-3.5 text-[#787486]" />
              View Details & Comments
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEditTask(task)}>
              <Pencil className="h-3.5 w-3.5 text-[#787486]" />
              Edit Task
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {(['TODO', 'IN_PROGRESS', 'DONE'] as TaskStatus[])
              .filter((status) => status !== task.status)
              .map((targetStatus) => (
                <DropdownMenuItem
                  key={targetStatus}
                  onClick={() => onMoveStatus(task, targetStatus)}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 text-[#5030E5]" />
                  Move to {STATUS_LABELS[targetStatus]}
                </DropdownMenuItem>
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDeleteTask(task)}
              className="text-[#D8727D] focus:text-[#D8727D]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Title */}
      <h3 className="mt-[6px] text-[18px] font-semibold leading-snug text-[#0D062D]">
        {task.title}
      </h3>

      {/* Media thumbnails OR description */}
      {visualAttachments.length >= 2 ? (
        <div className="mt-[10px] grid grid-cols-2 gap-[12px]">
          {visualAttachments.slice(0, 2).map((att) => (
            <div key={att.id} className="h-[79px] overflow-hidden rounded-[8px] bg-[#C4C4C4]">
              <img
                src={att.resolvedUrl!}
                alt={att.filename}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      ) : visualAttachments.length === 1 ? (
        <div
          className={`mt-[10px] overflow-hidden rounded-[8px] bg-[#C4C4C4] ${
            task.status === 'DONE' ? 'h-[180px]' : 'h-[110px]'
          }`}
        >
          <img
            src={visualAttachments[0]!.resolvedUrl!}
            alt={visualAttachments[0]!.filename}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        task.description && (
          <p
            className={`mt-[6px] line-clamp-3 text-[12px] font-normal leading-[1.45] ${
              task.status === 'DONE' ? 'text-[#0D062D]' : 'text-[#787486]'
            }`}
          >
            {task.description}
          </p>
        )
      )}

      {/* Footer: Assignees + comment/file counts */}
      <div className="mt-[22px] flex items-center justify-between gap-2">
        <div className="min-w-[24px]">
          <AvatarStack members={task.assignees} maxVisible={3} size="sm" />
        </div>

        <div className="flex items-center gap-[14px] text-[12px] font-medium text-[#787486]">
          <span className="flex items-center gap-[5px]">
            <img src={figmaAssets.iconMessageCount} alt="" className="h-[16px] w-[16px]" />
            <span>
              {task.commentCount} {task.commentCount === 1 ? 'comment' : 'comments'}
            </span>
          </span>
          <span className="flex items-center gap-[5px]">
            <span className="relative flex h-[16px] w-[16px] items-center justify-center">
              <img src={figmaAssets.iconFolderCount} alt="" className="h-[16px] w-[16px]" />
              <img
                src={figmaAssets.iconFolderInner}
                alt=""
                className="absolute bottom-[5px] h-[1px] w-[4px]"
              />
            </span>
            <span>
              {task.attachmentCount} {task.attachmentCount === 1 ? 'file' : 'files'}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
