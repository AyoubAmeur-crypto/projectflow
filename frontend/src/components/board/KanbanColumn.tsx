import { Fragment } from 'react';
import { useDndContext, useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { figmaAssets } from '../../assets/figma';
import { Task, TaskStatus } from '../../types/api';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  dotColor: string;
  ruleColor: string;
  tasks: Task[];
  dragDisabled: boolean;
  onAddTask: (status: TaskStatus) => void;
  onOpenDetails: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onMoveStatus: (task: Task, targetStatus: TaskStatus) => void;
  onDeleteTask: (task: Task) => void;
}

export function KanbanColumn({
  status,
  title,
  dotColor,
  ruleColor,
  tasks,
  dragDisabled,
  onAddTask,
  onOpenDetails,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver, over } = useDroppable({
    id: `column-${status}`,
    data: { type: 'column', status },
    disabled: dragDisabled,
  });

  const isDropTarget = isOver || over?.data.current?.task?.status === status;
  const { active } = useDndContext();
  const draggedTask = active?.data.current?.task as Task | undefined;
  const preview = draggedTask && draggedTask.status !== status && isDropTarget && over && (
    <div
      className="pointer-events-none"
      data-drop-before={over.id}
      data-testid={`drop-preview-${status}`}
    >
      <TaskCard
        task={{ ...draggedTask, status }}
        isOverlay
        isDropPreview
        onOpenDetails={onOpenDetails}
        onEditTask={onEditTask}
        onMoveStatus={onMoveStatus}
        onDeleteTask={onDeleteTask}
      />
    </div>
  );
  const sortableIds = tasks.map((t) => `task-${t.id}`);

  return (
    <section
      ref={setNodeRef}
      aria-label={`${title} column`}
      data-testid={`kanban-column-${status}`}
      className={`flex min-h-[320px] w-[min(260px,calc(100vw-3rem))] shrink-0 flex-col rounded-[14px] bg-[#F5F5F5] p-2.5 lg:w-[clamp(220px,24vw,292px)] transition-colors ${
        isDropTarget ? 'ring-2 ring-inset ring-[#5030E5]/40' : ''
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-[8px]">
          <span
            className="h-[8px] w-[8px] shrink-0 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
          <h2 className="text-[16px] font-medium text-[#0D062D]">{title}</h2>
          <span
            data-testid={`column-count-${status}`}
            className="ml-[4px] flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] bg-[#E0E0E0] px-1.5 text-[12px] font-medium text-[#625F6D]"
          >
            {tasks.length}
          </span>
        </div>

        {status === 'TODO' ? (
          <button
            type="button"
            onClick={() => onAddTask('TODO')}
            aria-label="Add task to To Do"
            title="Add task"
            className="rounded-[6px] transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <img src={figmaAssets.iconAddSquareBulk} alt="" className="h-[24px] w-[24px]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAddTask(status)}
            aria-label={`Add task to ${title}`}
            title={`Add task to ${title}`}
            className="flex h-[24px] w-[24px] items-center justify-center rounded-[6px] text-[#787486] opacity-70 transition-colors hover:bg-white hover:text-[#5030E5] hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#5030E5]"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Colored Rule */}
      <div
        className="my-2 h-0.5 w-full rounded-full"
        style={{ backgroundColor: ruleColor }}
      />

      {/* Task Stack */}
      <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2">
          {tasks.length === 0 ? (
            preview || <div className="flex flex-1 flex-col items-center justify-center rounded-[12px] border border-dashed border-[#DBDBDB] bg-white/50 p-6 text-center">
              <p className="text-[13px] font-medium text-[#787486]">No tasks in {title}</p>
              <button
                type="button"
                onClick={() => onAddTask(status)}
                className="mt-2 rounded-[6px] bg-white px-3 py-1.5 text-[12px] font-medium text-[#5030E5] shadow-sm hover:bg-[#5030E5]/10"
              >
                + Add task
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <Fragment key={task.id}>
                {over?.id === `task-${task.id}` && preview}
                <TaskCard
                  task={task}
                  dragDisabled={dragDisabled}
                  onOpenDetails={onOpenDetails}
                  onEditTask={onEditTask}
                  onMoveStatus={onMoveStatus}
                  onDeleteTask={onDeleteTask}
                />
              </Fragment>
            ))
          )}
          {tasks.length > 0 && isOver && preview}
        </div>
      </SortableContext>
    </section>
  );
}
