import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowRightLeft, Eye, GripVertical, Pencil, Trash2 } from 'lucide-react';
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
  isDropPreview?: boolean;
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
      <span className="inline-flex h-5 items-center rounded-[4px] bg-[rgba(131,194,157,0.2)] px-[6px] text-[12px] font-medium text-[#68B266]">
        Completed
      </span>
    );
  }

  if (task.priority === 'HIGH') {
    return (
      <span className="inline-flex h-5 items-center rounded-[4px] bg-[rgba(216,114,125,0.1)] px-[6px] text-[12px] font-medium text-[#D8727D]">
        High
      </span>
    );
  }

  if (task.priority === 'MEDIUM') {
    return (
      <span className="inline-flex h-5 items-center rounded-[4px] bg-[rgba(80,48,229,0.1)] px-[6px] text-[12px] font-medium text-[#5030E5]">
        Medium
      </span>
    );
  }

  return (
    <span className="inline-flex h-5 items-center rounded-[4px] bg-[rgba(223,168,116,0.2)] px-[6px] text-[12px] font-medium text-[#D58D49]">
      Low
    </span>
  );
}

export function TaskCard({
  task,
  dragDisabled = false,
  isOverlay = false,
  isDropPreview = false,
  onOpenDetails,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
}: TaskCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id: `${isDropPreview ? 'preview' : isOverlay ? 'overlay' : 'task'}-${task.id}`,
    data: { type: 'task', task },
    disabled: { draggable: dragDisabled || isOverlay, droppable: dragDisabled || isOverlay },
  });

  const style = isOverlay
    ? undefined
    : {
        transform: isDragging ? undefined : CSS.Translate.toString(transform),
        transition,
      };

  const visualAttachments = task.attachments
    .map((att) => ({ ...att, resolvedUrl: resolveFigmaAsset(att.localAssetPath) }))
    .filter((att) => att.resolvedUrl !== null);

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      inert={isOverlay}
      aria-hidden={isOverlay || undefined}
      data-testid={isOverlay ? undefined : `task-card-${task.id}`}
      className={`relative min-w-0 rounded-[10px] px-3 py-2 transition-shadow ${
        isDropPreview
          ? 'bg-[#F4F0FF] opacity-70 outline outline-1 -outline-offset-1 outline-dashed outline-[#5030E5]'
          : isOverlay
            ? 'cursor-grabbing bg-white shadow-xl ring-1 ring-[#5030E5]/25'
            : 'cursor-pointer bg-white hover:shadow-sm'
      } ${isDragging ? 'opacity-25' : ''} ${isOver && !isDragging ? 'ring-2 ring-[#5030E5]/35' : ''}`}
      onClick={() => {
        if (!isOverlay) onOpenDetails(task);
      }}
    >
      {/* Badge + More menu */}
      <div className="flex min-h-8 items-center justify-between gap-2">
        <PriorityBadge task={task} />

        <div className="flex items-center gap-1">
          {!dragDisabled && !isOverlay && (
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Drag task ${task.title}`}
              title="Drag to move task"
              onClick={(event) => event.stopPropagation()}
              className="flex h-8 w-8 touch-none cursor-grab items-center justify-center rounded text-[#787486] hover:bg-[#F5F5F5] hover:text-[#5030E5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5030E5] active:cursor-grabbing"
            >
              <GripVertical aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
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
      </div>

      {/* Title */}
      <h3 className="break-words text-[15px] font-semibold leading-snug text-[#0D062D]">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenDetails(task);
          }}
          className="rounded-sm text-left hover:text-[#5030E5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5030E5]"
        >
          {task.title}
        </button>
      </h3>

      {/* Media thumbnails OR description */}
      {visualAttachments.length >= 2 ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {visualAttachments.slice(0, 2).map((att) => (
            <div key={att.id} className="h-16 overflow-hidden rounded-[8px] bg-[#C4C4C4]">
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
          className={`mt-2 overflow-hidden rounded-[8px] bg-[#C4C4C4] ${
            task.status === 'DONE' ? 'h-[104px]' : 'h-20'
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
            className={`mt-1 line-clamp-2 text-[12px] font-normal leading-[1.45] ${
              task.status === 'DONE' ? 'text-[#0D062D]' : 'text-[#787486]'
            }`}
          >
            {task.description}
          </p>
        )
      )}

      {/* Footer: Assignees + comment/file counts */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        {task.assignees.length > 0 && (
          <AvatarStack members={task.assignees} maxVisible={3} size="sm" />
        )}

        <div className="ml-auto flex items-center gap-2 text-[11px] font-medium text-[#787486]">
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
