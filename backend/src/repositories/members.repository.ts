import { DbExecutor, MutationResult, QueryRow, getPool } from '../config/db';
import { MemberDto } from '../types/domain';

interface MemberRow extends QueryRow {
  id: number;
  name: string;
  email: string;
  avatar_path: string | null;
  created_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapMemberRow(row: MemberRow): MemberDto {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarPath: row.avatar_path,
    createdAt: toIso(row.created_at),
  };
}

export const membersRepository = {
  async findAll(db: DbExecutor = getPool()): Promise<MemberDto[]> {
    const [rows] = await db.query<MemberRow[]>(
      'SELECT id, name, email, avatar_path, created_at FROM members ORDER BY id ASC',
    );
    return rows.map(mapMemberRow);
  },

  async findById(id: number, db: DbExecutor = getPool()): Promise<MemberDto | null> {
    const [rows] = await db.query<MemberRow[]>(
      'SELECT id, name, email, avatar_path, created_at FROM members WHERE id = ?',
      [id],
    );
    const row = rows[0];
    return row ? mapMemberRow(row) : null;
  },

  async findByProjectId(projectId: number, db: DbExecutor = getPool()): Promise<MemberDto[]> {
    const [rows] = await db.query<MemberRow[]>(
      `SELECT m.id, m.name, m.email, m.avatar_path, m.created_at
       FROM members m
       INNER JOIN project_members pm ON pm.member_id = m.id
       WHERE pm.project_id = ?
       ORDER BY m.id ASC`,
      [projectId],
    );
    return rows.map(mapMemberRow);
  },

  async isProjectMember(projectId: number, memberId: number, db: DbExecutor = getPool()): Promise<boolean> {
    const [rows] = await db.query<QueryRow[]>(
      'SELECT 1 FROM project_members WHERE project_id = ? AND member_id = ?',
      [projectId, memberId],
    );
    return rows.length > 0;
  },

  async countMatchingProjectMembers(
    projectId: number,
    memberIds: number[],
    db: DbExecutor = getPool(),
  ): Promise<number> {
    if (memberIds.length === 0) {
      return 0;
    }
    const placeholders = memberIds.map(() => '?').join(', ');
    const [rows] = await db.query<QueryRow[]>(
      `SELECT COUNT(DISTINCT member_id) AS cnt
       FROM project_members
       WHERE project_id = ? AND member_id IN (${placeholders})`,
      [projectId, ...memberIds],
    );
    return Number((rows[0] as { cnt?: number } | undefined)?.cnt ?? 0);
  },

  async addToProject(projectId: number, memberId: number, db: DbExecutor = getPool()): Promise<void> {
    await db.query<MutationResult>(
      'INSERT INTO project_members (project_id, member_id) VALUES (?, ?)',
      [projectId, memberId],
    );
  },

  async removeFromProjectWithAssignments(
    projectId: number,
    memberId: number,
    db: DbExecutor,
  ): Promise<boolean> {
    await db.query<MutationResult>(
      `DELETE ta
       FROM task_assignees ta
       INNER JOIN tasks t ON t.id = ta.task_id
       WHERE t.project_id = ? AND ta.member_id = ?`,
      [projectId, memberId],
    );
    const [result] = await db.query<MutationResult>(
      'DELETE FROM project_members WHERE project_id = ? AND member_id = ?',
      [projectId, memberId],
    );
    return result.affectedRows > 0;
  },
};
