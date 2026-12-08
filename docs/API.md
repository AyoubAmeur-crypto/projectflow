# ProjectFlow REST API Contract

Base path: `/api`
Content-Type: `application/json`

## Conventions

- **JSON keys**: `camelCase` (SQL columns remain `snake_case`).
- **Success envelope**: `{ "data": <payload> }` for `200 OK` and `201 Created`. `204 No Content` returns an empty body.
- **Error envelope**:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid request payload",
      "details": [
        { "field": "title", "message": "Title is required" }
      ]
    }
  }
  ```
- **Error codes**:
  - `400` `VALIDATION_ERROR` — invalid body, query params, path params, unknown fields, or invalid enum/date format.
  - `404` `NOT_FOUND` — project, task, or member does not exist.
  - `409` `CONFLICT` — duplicate project member, duplicate email, or invalid cross-project assignee.
  - `503` `SERVICE_UNAVAILABLE` — MySQL health check failed.
  - `500` `INTERNAL_ERROR` — sanitized unexpected server error.

---

## Health

### `GET /api/health`
Verifies MySQL connectivity with `SELECT 1`.
- **200 OK**: `{ "data": { "status": "ok", "database": "connected", "timestamp": "2026-12-08T19:00:00.000Z" } }`
- **503 Service Unavailable**: `{ "error": { "code": "SERVICE_UNAVAILABLE", "message": "Database connection unavailable" } }`

---

## Projects

### `GET /api/projects`
Lists all projects ordered by `id ASC`, including `taskCount` and `memberCount`.

### `POST /api/projects`
Creates a project.
- **Body**: `{ "name": "Mobile App", "description": "iOS and Android redesign", "color": "#5030E5" }`
- **201 Created**: `{ "data": { "id": 1, "name": "Mobile App", "description": "...", "color": "#5030E5", "taskCount": 0, "memberCount": 0, "createdAt": "...", "updatedAt": "..." } }`

### `GET /api/projects/:id`
Returns project details with `taskCount` and `memberCount`.

### `PUT /api/projects/:id`
Updates project `name`, `description`, and/or `color` (partial or full fields allowed, at least one required, unknown fields rejected).

### `DELETE /api/projects/:id`
Deletes project and cascades tasks, task assignees, comments, attachments, and project members (`204 No Content`).

---

## Tasks

### `GET /api/projects/:id/tasks`
Lists tasks for project `:id`, sorted by `status` (`TODO`, `IN_PROGRESS`, `DONE`), `position ASC`, `id ASC`.
- **Query parameters** (all optional):
  - `search`: case-insensitive substring match against `title` or `description`
  - `status`: `TODO` | `IN_PROGRESS` | `DONE`
  - `priority`: `LOW` | `MEDIUM` | `HIGH`
  - `assigneeId`: positive integer
  - `dueDate`: `YYYY-MM-DD` or `today` (matches server/UTC current date or client-supplied `YYYY-MM-DD`)

### `POST /api/projects/:id/tasks`
Creates a task at the end (next contiguous zero-based `position`) of its `status` column inside a transaction locking the project row.
- **Body**:
  ```json
  {
    "title": "Brainstorming",
    "description": "Brainstorming brings team members' diverse experience into play.",
    "status": "TODO",
    "priority": "LOW",
    "dueDate": "2026-12-10",
    "assigneeIds": [1, 2, 3]
  }
  ```
- Validates that every ID in `assigneeIds` is currently a member of project `:id` (returns `409 CONFLICT` otherwise).
- **201 Created**: full task object with `assignees`, `commentCount`, `attachmentCount`, `attachments`.

### `GET /api/tasks/:id`
Returns single task including `assignees`, `commentCount`, `attachmentCount`, and `attachments`.

### `PUT /api/tasks/:id`
Updates task fields (`title`, `description`, `status`, `priority`, `dueDate`, `assigneeIds`).
If `status` changes, moves the task transactionally to the end of the target column and compacts the source column positions.

### `PATCH /api/tasks/:id/move`
Moves/reorders a task within or across columns inside a transaction locking the project row, keeping zero-based `position` values contiguous (`0..n-1`).
- **Body**: `{ "status": "IN_PROGRESS", "position": 0 }`
- **200 OK**: updated task object.

### `DELETE /api/tasks/:id`
Deletes task inside a transaction, cascades assignees/comments/attachments, and compacts remaining column positions (`204 No Content`).

---

## Members

### `GET /api/members`
Lists all workspace members ordered by `id ASC`.

### `GET /api/projects/:id/members`
Lists members assigned to project `:id`.

### `POST /api/projects/:id/members`
Adds an existing workspace member to project `:id`.
- **Body**: `{ "memberId": 2 }`
- Returns `404` if project or member does not exist, `409` if already a member of the project.

### `DELETE /api/projects/:id/members/:memberId`
Removes a member from project `:id`.
- **Documented behavior**: Executes inside a transaction — first deletes any `task_assignees` records linking `:memberId` to tasks belonging to project `:id`, then removes the `(project_id, member_id)` row from `project_members`. Returns `204 No Content` (or `404` if not found).

---

## Comments

### `GET /api/tasks/:id/comments`
Lists comments for task `:id` ordered by `created_at ASC, id ASC`, each including `member` (`id`, `name`, `avatarPath`).

### `POST /api/tasks/:id/comments`
Adds a comment to task `:id`.
- **Body**: `{ "memberId": 1, "body": "Updated the wireframes based on review feedback." }`
- **201 Created**: created comment object with `member`.
