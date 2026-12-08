import { DbExecutor, MutationResult, QueryRow, getPool } from '../config/db';
import { CommentDto } from '../types/domain';

interface CommentRow extends QueryRow {
  id: number;
  task_id: number;
  member_id: number;
  body: string;
  created_at: Date | string;
  member_name: string;
  member_avatar_path: string | null;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapCommentRow(row: CommentRow): CommentDto {
  return {
    id: row.id,
    taskId: row.task_id,
    memberId: row.member_id,
    body: row.body,
    createdAt: toIso(row.created_at),
    member: {
      id: row.member_id,
      name: row.member_name,
      avatarPath: row.member_avatar_path,
    },
  };
}

export const commentsRepository = {
  async findByTaskId(taskId: number, db: DbExecutor = getPool()): Promise<CommentDto[]> {
    const [rows] = await db.query<CommentRow[]>(
      `SELECT c.id, c.task_id, c.member_id, c.body, c.created_at,
              m.name AS member_name, m.avatar_path AS member_avatar_path
       FROM comments c
       INNER JOIN members m ON m.id = c.member_id
       WHERE c.task_id = ?
       ORDER BY c.created_at ASC, c.id ASC`,
      [taskId],
    );
    return rows.map(mapCommentRow);
  },

  async create(taskId: number, memberId: number, body: string, db: DbExecutor = getPool()): Promise<CommentDto> {
    const [result] = await db.query<MutationResult>(
      'INSERT INTO comments (task_id, member_id, body) VALUES (?, ?, ?)',
      [taskId, memberId, body],
    );
    const [rows] = await db.query<CommentRow[]>(
      `SELECT c.id, c.task_id, c.member_id, c.body, c.created_at,
              m.name AS member_name, m.avatar_path AS member_avatar_path
       FROM comments c
       INNER JOIN members m ON m.id = c.member_id
       WHERE c.id = ?`,
      [result.insertId],
    );
    const row = rows[0];
    if (!row) {
      throw new Error('Failed to load newly created comment');
    }
    return mapCommentRow(row);
  },
};
