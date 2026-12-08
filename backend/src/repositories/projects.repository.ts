import { DbExecutor, MutationResult, QueryRow, getPool } from '../config/db';
import { ProjectDto } from '../types/domain';
import { CreateProjectInput, UpdateProjectInput } from '../schemas/project.schema';

interface ProjectRow extends QueryRow {
  id: number;
  name: string;
  description: string;
  color: string;
  task_count: number;
  member_count: number;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapProjectRow(row: ProjectRow): ProjectDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    color: row.color,
    taskCount: Number(row.task_count),
    memberCount: Number(row.member_count),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

const PROJECT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.description,
    p.color,
    (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
    (SELECT COUNT(*) FROM project_members pm WHERE pm.project_id = p.id) AS member_count,
    p.created_at,
    p.updated_at
  FROM projects p
`;

export const projectsRepository = {
  async findAll(db: DbExecutor = getPool()): Promise<ProjectDto[]> {
    const [rows] = await db.query<ProjectRow[]>(`${PROJECT_SELECT} ORDER BY p.id ASC`);
    return rows.map(mapProjectRow);
  },

  async findById(id: number, db: DbExecutor = getPool()): Promise<ProjectDto | null> {
    const [rows] = await db.query<ProjectRow[]>(`${PROJECT_SELECT} WHERE p.id = ?`, [id]);
    const row = rows[0];
    return row ? mapProjectRow(row) : null;
  },

  async lockById(id: number, db: DbExecutor): Promise<boolean> {
    const [rows] = await db.query<QueryRow[]>('SELECT id FROM projects WHERE id = ? FOR UPDATE', [id]);
    return rows.length > 0;
  },

  async create(input: CreateProjectInput, db: DbExecutor = getPool()): Promise<ProjectDto> {
    const [result] = await db.query<MutationResult>(
      'INSERT INTO projects (name, description, color) VALUES (?, ?, ?)',
      [input.name, input.description, input.color],
    );
    const created = await this.findById(result.insertId, db);
    if (!created) {
      throw new Error('Failed to load newly created project');
    }
    return created;
  },

  async update(id: number, input: UpdateProjectInput, db: DbExecutor = getPool()): Promise<ProjectDto | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      fields.push('name = ?');
      values.push(input.name);
    }
    if (input.description !== undefined) {
      fields.push('description = ?');
      values.push(input.description);
    }
    if (input.color !== undefined) {
      fields.push('color = ?');
      values.push(input.color);
    }

    if (fields.length === 0) {
      return this.findById(id, db);
    }

    values.push(id);
    const [result] = await db.query<MutationResult>(
      `UPDATE projects SET ${fields.join(', ')} WHERE id = ?`,
      values,
    );
    if (result.affectedRows === 0) {
      return null;
    }
    return this.findById(id, db);
  },

  async delete(id: number, db: DbExecutor = getPool()): Promise<boolean> {
    const [result] = await db.query<MutationResult>('DELETE FROM projects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
