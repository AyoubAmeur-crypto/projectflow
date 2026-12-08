import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskStatus } from '../../types/api';
import { AvatarStack } from '../ui/AvatarStack';

interface TaskListViewProps {
  tasks: Task[];
  onAddTask: () => void;
  onOpenDetails: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onMoveStatus: (task: Task, status: TaskStatus) => void;
  onDeleteTask: (task: Task) => void;
}

export function TaskListView({
  tasks,
  onAddTask,
  onOpenDetails,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
}: TaskListViewProps) {
  return (
    <div className="px-4 pb-10 pt-[28px] sm:px-8 lg:px-[48px] lg:pt-[36px]">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[13px] font-medium text-[#787486]">
          Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} in list view
        </p>
        <button
          type="button"
          onClick={onAddTask}
          className="rounded-[6px] bg-[#5030E5] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#4124C9]"
        >
          + New Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-[#DBDBDB] bg-[#F5F5F5]/50 p-10 text-center">
          <p className="text-[15px] font-medium text-[#0D062D]">No matching tasks</p>
          <p className="mt-1 text-[13px] text-[#787486]">
            Try clearing active filters or create a new task.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[16px] border border-[#DBDBDB] bg-white">
          <table className="w-full min-w-[700px] text-left text-[13px]">
            <thead className="border-b border-[#DBDBDB] bg-[#F5F5F5] text-[12px] font-semibold uppercase text-[#787486]">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Assignees</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DBDBDB]">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-[#F5F5F5]/50">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetails(task)}
                      className="text-left font-semibold text-[#0D062D] hover:text-[#5030E5]"
                    >
                      {task.title}
                    </button>
                    {task.description && (
                      <p className="mt-0.5 line-clamp-1 max-w-md text-[12px] text-[#787486]">
                        {task.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Change status for ${task.title}`}
                      value={task.status}
                      onChange={(e) => onMoveStatus(task, e.target.value as TaskStatus)}
                      className="rounded-[6px] border border-[#DBDBDB] bg-white px-2.5 py-1 text-[12px] font-medium text-[#0D062D] focus:border-[#5030E5] focus:outline-none"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">On Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-[4px] px-2 py-0.5 text-[12px] font-medium ${
                        task.status === 'DONE'
                          ? 'bg-[rgba(131,194,157,0.2)] text-[#68B266]'
                          : task.priority === 'HIGH'
                            ? 'bg-[rgba(216,114,125,0.1)] text-[#D8727D]'
                            : task.priority === 'MEDIUM'
                              ? 'bg-[rgba(80,48,229,0.1)] text-[#5030E5]'
                              : 'bg-[rgba(223,168,116,0.2)] text-[#D58D49]'
                      }`}
                    >
                      {task.status === 'DONE' ? 'Completed' : task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#787486]">
                    {task.dueDate ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {task.dueDate}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <AvatarStack members={task.assignees} maxVisible={3} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => onEditTask(task)}
                        className="rounded-[6px] p-1.5 text-[#787486] hover:bg-[#F5F5F5] hover:text-[#0D062D]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => onDeleteTask(task)}
                        className="rounded-[6px] p-1.5 text-[#787486] hover:bg-[#FFF5F6] hover:text-[#D8727D]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
