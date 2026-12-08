import { useState } from 'react';
import {
  CollisionDetection,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '../../types/api';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  dragDisabled: boolean;
  onMoveTask: (taskId: number, status: TaskStatus, position: number) => void;
  onAddTask: (status: TaskStatus) => void;
  onOpenDetails: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onMoveStatus: (task: Task, targetStatus: TaskStatus) => void;
  onDeleteTask: (task: Task) => void;
}

const COLUMNS: Array<{ status: TaskStatus; title: string; dotColor: string; ruleColor: string }> = [
  { status: 'TODO', title: 'To Do', dotColor: '#5030E5', ruleColor: '#5030E5' },
  { status: 'IN_PROGRESS', title: 'On Progress', dotColor: '#FFA500', ruleColor: '#FFA500' },
  { status: 'DONE', title: 'Done', dotColor: '#76A5EA', ruleColor: '#8BC48A' },
];

const detectDrop: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) return closestCorners(args);

  const hits = pointerWithin(args);
  const dataFor = (id: (typeof hits)[number]['id']) =>
    args.droppableContainers.find((container) => container.id === id)?.data.current;
  const column = hits.find(({ id }) => dataFor(id)?.type === 'column');
  if (!column) return [];

  const targetStatus = dataFor(column.id)?.status;
  if (targetStatus === args.active.data.current?.task?.status) {
    const card = hits.find(({ id }) => dataFor(id)?.task?.status === targetStatus);
    return [card ?? column];
  }

  // The preview reserves space, so keep its slot while the pointer is inside it.
  const pointerY = args.pointerCoordinates.y;
  const preview = args.droppableContainers
    .find(({ id }) => id === column.id)?.node.current
    ?.querySelector<HTMLElement>('[data-drop-before]');
  const previewRect = preview?.getBoundingClientRect();
  const previewTarget = preview?.dataset.dropBefore;
  if (previewTarget && previewRect && pointerY >= previewRect.top && pointerY < previewRect.bottom) {
    return [{ id: previewTarget }];
  }

  // Read the current card positions because the preview pushes later cards down.
  const nextCard = args.droppableContainers
    .filter((container) => container.data.current?.task?.status === targetStatus)
    .sort((a, b) => a.data.current?.task.position - b.data.current?.task.position)
    .find(({ node }) => {
      const rect = node.current?.getBoundingClientRect();
      return rect && pointerY < rect.top + rect.height / 2;
    });
  return nextCard ? [{ id: nextCard.id }] : [column];
};

export function KanbanBoard({
  tasks,
  dragDisabled,
  onMoveTask,
  onAddTask,
  onOpenDetails,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const grouped: Record<TaskStatus, Task[]> = {
    TODO: tasks.filter((t) => t.status === 'TODO').sort((a, b) => a.position - b.position),
    IN_PROGRESS: tasks
      .filter((t) => t.status === 'IN_PROGRESS')
      .sort((a, b) => a.position - b.position),
    DONE: tasks.filter((t) => t.status === 'DONE').sort((a, b) => a.position - b.position),
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over || active.id === over.id || dragDisabled) return;

    const draggedTask = active.data.current?.task as Task | undefined;
    if (!draggedTask) return;

    const overData = over.data.current;
    let targetStatus: TaskStatus = draggedTask.status;
    let targetPosition = 0;

    if (overData?.type === 'column') {
      targetStatus = overData.status as TaskStatus;
      const colTasks = grouped[targetStatus].filter((t) => t.id !== draggedTask.id);
      targetPosition = colTasks.length;
    } else if (overData?.type === 'task') {
      const overTask = overData.task as Task;
      targetStatus = overTask.status;
      targetPosition = grouped[targetStatus].findIndex((t) => t.id === overTask.id);
      if (targetPosition < 0) return;
    } else {
      return;
    }

    if (draggedTask.status === targetStatus && draggedTask.position === targetPosition) {
      return;
    }

    onMoveTask(draggedTask.id, targetStatus, targetPosition);
  };

  return (
    <div className="px-4 pb-5 pt-3 sm:px-8 lg:px-[48px] lg:pt-4">
      {dragDisabled && (
        <p className="mb-4 rounded-[8px] border border-[#5030E5]/20 bg-[#5030E5]/5 px-3 py-2 text-[12px] text-[#5030E5]">
          Drag-and-drop reordering is paused while search or filters are active so column positions
          stay consistent. Use a card&apos;s <span className="font-semibold">...</span> menu to move
          its status, or clear filters to drag.
        </p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={detectDrop}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveTask(null)}
      >
        <div className="board-scroll flex gap-3 overflow-x-auto p-0.5 pb-3">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.status}
              status={col.status}
              title={col.title}
              dotColor={col.dotColor}
              ruleColor={col.ruleColor}
              tasks={grouped[col.status]}
              dragDisabled={dragDisabled}
              onAddTask={onAddTask}
              onOpenDetails={onOpenDetails}
              onEditTask={onEditTask}
              onMoveStatus={onMoveStatus}
              onDeleteTask={onDeleteTask}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              isOverlay
              onOpenDetails={() => undefined}
              onEditTask={() => undefined}
              onMoveStatus={() => undefined}
              onDeleteTask={() => undefined}
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
