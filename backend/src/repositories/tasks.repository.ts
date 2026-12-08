import { DbExecutor, MutationResult, QueryRow, getPool } from '../config/db';
import { AttachmentDto, MemberDto, TaskDto, TaskPriority, TaskStatus } from '../types/domain';
import { CreateTaskInput, TaskFilterQuery, UpdateTaskInput } from '../schemas/task.schema';

interface TaskRow extends QueryRow {
  id: number;
  project_id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  due_date: string | null;
  comment_count: number;
  attachment_count: number;
  created_at: Date | string;
  updated_at: Date | string;
}

interface AssigneeJoinRow extends QueryRow {
  task_id: number;
  id: number;
  name: string;
  email: string;
  avatar_path: string | null;
  created_at: Date | string;
}

interface AttachmentRow extends QueryRow {
  id: number;
  task_id: number;
  filename: string;
  local_asset_path: string | null;
  created_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

const TASK_BASE_SELECT = `
  SELECT
    t.id,
    t.project_id,
    t.title,
    t.description,
    t.status,
    t.priority,
    t.position,
    t.due_date,
    (SELECT COUNT(*) FROM comments c WHERE c.task_id = t.id) AS comment_count,
    (SELECT COUNT(*) FROM attachments a WHERE a.task_id = t.id) AS attachment_count,
    t.created_at,
    t.updated_at
  FROM tasks t
`;

async function hydrateTasks(rows: TaskRow[], db: DbExecutor): Promise<TaskDto[]> {
  if (rows.length === 0) {
    return [];
  }

  const taskIds = rows.map((row) => row.id);
  const placeholders = taskIds.map(() => '?').join(', ');

  const [assigneeRows] = await db.query<AssigneeJoinRow[]>(
    `SELECT ta.task_id, m.id, m.name, m.email, m.avatar_path, m.created_at
     FROM task_assignees ta
     INNER JOIN members m ON m.id = ta.member_id
     WHERE ta.task_id IN (${placeholders})
     ORDER BY m.id ASC`,
    taskIds,
  );

  const [attachmentRows] = await db.query<AttachmentRow[]>(
    `SELECT id, task_id, filename, local_asset_path, created_at
     FROM attachments
     WHERE task_id IN (${placeholders})
     ORDER BY id ASC`,
    taskIds,
  );

  const assigneesByTask = new Map<number, MemberDto[]>();
  for (const row of assigneeRows) {
    const list = assigneesByTask.get(row.task_id) ?? [];
    list.push({
      id: row.id,
      name: row.name,
      email: row.email,
      avatarPath: row.avatar_path,
      createdAt: toIso(row.created_at),
    });
    assigneesByTask.set(row.task_id, list);
  }

  const attachmentsByTask = new Map<number, AttachmentDto[]>();
  for (const row of attachmentRows) {
    const list = attachmentsByTask.get(row.task_id) ?? [];
    list.push({
      id: row.id,
      taskId: row.task_id,
      filename: row.filename,
      localAssetPath: row.local_asset_path,
      createdAt: toIso(row.created_at),
    });
    attachmentsByTask.set(row.task_id, list);
  }

  return rows.map((row) => ({
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    position: Number(row.position),
    dueDate: row.due_date ?? null,
    assignees: assigneesByTask.get(row.id) ?? [],
    commentCount: Number(row.comment_count),
    attachmentCount: Number(row.attachment_count),
    attachments: attachmentsByTask.get(row.id) ?? [],
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }));
}

export const tasksRepository = {
  async findByProjectId(
    projectId: number,
    filters: TaskFilterQuery = {},
    db: DbExecutor = getPool(),
  ): Promise<TaskDto[]> {
    const conditions: string[] = ['t.project_id = ?'];
    const params: unknown[] = [projectId];

    if (filters.search) {
      conditions.push('(t.title LIKE ? OR t.description LIKE ?)');
      const pattern = `%${filters.search}%`;
      params.push(pattern, pattern);
    }

    if (filters.status) {
      conditions.push('t.status = ?');
      params.push(filters.status);
    }

    if (filters.priority) {
      conditions.push('t.priority = ?');
      params.push(filters.priority);
    }

    if (filters.assigneeId !== undefined) {
      conditions.push(
        'EXISTS (SELECT 1 FROM task_assignees ta_filter WHERE ta_filter.task_id = t.id AND ta_filter.member_id = ?)',
      );
      params.push(filters.assigneeId);
    }

    if (filters.dueDate) {
      if (filters.dueDate === 'today') {
        conditions.push('t.due_date = CURDATE()');
      } else {
        conditions.push('t.due_date = ?');
        params.push(filters.dueDate);
      }
    }

    const sql = `
      ${TASK_BASE_SELECT}
      WHERE ${conditions.join(' AND ')}
      ORDER BY FIELD(t.status, 'TODO', 'IN_PROGRESS', 'DONE'), t.position ASC, t.id ASC
    `;

    const [rows] = await db.query<TaskRow[]>(sql, params);
    return hydrateTasks(rows, db);
  },

  async findById(id: number, db: DbExecutor = getPool()): Promise<TaskDto | null> {
    const [rows] = await db.query<TaskRow[]>(`${TASK_BASE_SELECT} WHERE t.id = ?`, [id]);
    const hydrated = await hydrateTasks(rows, db);
    return hydrated[0] ?? null;
  },

  async findRawLocationById(
    id: number,
    db: DbExecutor,
  ): Promise<{ id: number; projectId: number; status: TaskStatus; position: number } | null> {
    const [rows] = await db.query<QueryRow[]>(
      'SELECT id, project_id, status, position FROM tasks WHERE id = ?',
      [id],
    );
    const row = rows[0] as
      | { id: number; project_id: number; status: TaskStatus; position: number }
      | undefined;
    if (!row) {
      return null;
    }
    return {
      id: row.id,
      projectId: row.project_id,
      status: row.status,
      position: Number(row.position),
    };
  },

  async countByColumn(projectId: number, status: TaskStatus, db: DbExecutor): Promise<number> {
    const [rows] = await db.query<QueryRow[]>(
      'SELECT COUNT(*) AS cnt FROM tasks WHERE project_id = ? AND status = ?',
      [projectId, status],
    );
    return Number((rows[0] as { cnt?: number } | undefined)?.cnt ?? 0);
  },

  async getNextPosition(projectId: number, status: TaskStatus, db: DbExecutor): Promise<number> {
    const [rows] = await db.query<QueryRow[]>(
      'SELECT COALESCE(MAX(position), -1) + 1 AS next_pos FROM tasks WHERE project_id = ? AND status = ?',
      [projectId, status],
    );
    return Number((rows[0] as { next_pos?: number } | undefined)?.next_pos ?? 0);
  },

  async insertTask(
    projectId: number,
    input: CreateTaskInput,
    position: number,
    db: DbExecutor,
  ): Promise<number> {
    const [result] = await db.query<MutationResult>(
      `INSERT INTO tasks (project_id, title, description, status, priority, position, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [projectId, input.title, input.description, input.status, input.priority, position, input.dueDate],
    );
    return result.insertId;
  },

  async replaceAssignees(taskId: number, assigneeIds: number[], db: DbExecutor): Promise<void> {
    await db.query<MutationResult>('DELETE FROM task_assignees WHERE task_id = ?', [taskId]);
    if (assigneeIds.length === 0) {
      return;
    }
    const placeholders = assigneeIds.map(() => '(?, ?)').join(', ');
    const params: number[] = [];
    for (const memberId of assigneeIds) {
      params.push(taskId, memberId);
    }
    await db.query<MutationResult>(
      `INSERT INTO task_assignees (task_id, member_id) VALUES ${placeholders}`,
      params,
    );
  },

  async updateFields(
    taskId: number,
    input: UpdateTaskInput,
    newPosition: number | undefined,
    db: DbExecutor,
  ): Promise<void> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (input.title !== undefined) {
      fields.push('title = ?');
      values.push(input.title);
    }
    if (input.description !== undefined) {
      fields.push('description = ?');
      values.push(input.description);
    }
    if (input.status !== undefined) {
      fields.push('status = ?');
      values.push(input.status);
    }
    if (input.priority !== undefined) {
      fields.push('priority = ?');
      values.push(input.priority);
    }
    if (input.dueDate !== undefined) {
      fields.push('due_date = ?');
      values.push(input.dueDate);
    }
    if (newPosition !== undefined) {
      fields.push('position = ?');
      values.push(newPosition);
    }

    if (fields.length === 0) {
      return;
    }

    values.push(taskId);
    await db.query<MutationResult>(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  async shiftPositionsAfterRemoval(
    projectId: number,
    status: TaskStatus,
    removedPosition: number,
    db: DbExecutor,
  ): Promise<void> {
    await db.query<MutationResult>(
      'UPDATE tasks SET position = position - 1 WHERE project_id = ? AND status = ? AND position > ?',
      [projectId, status, removedPosition],
    );
  },

  async shiftPositionsForSameColumnMove(
    projectId: number,
    status: TaskStatus,
    fromPosition: number,
    toPosition: number,
    db: DbExecutor,
  ): Promise<void> {
    if (toPosition < fromPosition) {
      await db.query<MutationResult>(
        'UPDATE tasks SET position = position + 1 WHERE project_id = ? AND status = ? AND position >= ? AND position < ?',
        [projectId, status, toPosition, fromPosition],
      );
    } else if (toPosition > fromPosition) {
      await db.query<MutationResult>(
        'UPDATE tasks SET position = position - 1 WHERE project_id = ? AND status = ? AND position > ? AND position <= ?',
        [projectId, status, fromPosition, toPosition],
      );
    }
  },

  async shiftPositionsForInsertAt(
    projectId: number,
    status: TaskStatus,
    insertPosition: number,
    db: DbExecutor,
  ): Promise<void> {
    await db.query<MutationResult>(
      'UPDATE tasks SET position = position + 1 WHERE project_id = ? AND status = ? AND position >= ?',
      [projectId, status, insertPosition],
    );
  },

  async setStatusAndPosition(
    taskId: number,
    status: TaskStatus,
    position: number,
    db: DbExecutor,
  ): Promise<void> {
    await db.query<MutationResult>('UPDATE tasks SET status = ?, position = ? WHERE id = ?', [
      status,
      position,
      taskId,
    ]);
  },

  async deleteById(taskId: number, db: DbExecutor): Promise<boolean> {
    const [result] = await db.query<MutationResult>('DELETE FROM tasks WHERE id = ?', [taskId]);
    return result.affectedRows > 0;
  },
};
