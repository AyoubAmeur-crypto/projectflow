# ProjectFlow — Master implementation context

## 0. Mission and constraints

The Project 1 deliverable is a functional project/task management application based on the provided Figma design, deployed through a reproducible three-container Docker Compose stack. The separately authorized Project 2 extends this codebase with Jenkins CI/CD, Pytest, and a lightweight Flask deployment verifier. Work in the current repository and preserve unrelated work. Use small coherent commits if requested. Remote pushes, publication, and deployments require authorization.

The user explicitly selected React and Express. The assignment PDF (Project 1, pages 1–2) specifically requires Python/Flask, Nginx and MySQL 8.0. Express is therefore an intentional deviation requiring professor approval. MySQL remains mandatory. Project 2 (Jenkins/Python/Flask/Pytest, page 3) uses Flask for deployment verification and keeps Express as the application API. See [the CI/CD guide](docs/CI_CD_GUIDE.md) and [academic traceability](docs/ACADEMIC_REQUIREMENTS.md).

## 1. Stack

- Frontend: React, Vite, TypeScript strict, Tailwind CSS and shadcn/ui primitives where useful (not default shadcn visual styling in place of Figma). React Router, TanStack Query, React Hook Form + Zod, Dnd Kit.
- Backend: Node.js LTS (prefer 24), Express, TypeScript strict, mysql2/promise, Zod, dotenv, helmet; use a SQL connection pool and parameterized queries.
- Database: MySQL 8.0, initialized by `database/init.sql`, persistent named volume `mysql-data`.
- Infrastructure: Docker Compose, multi-stage Dockerfiles, Nginx static serving + API reverse proxy.
- Quality: ESLint, formatting, Vitest, Supertest, Playwright. Commit lockfiles; use reproducible `npm ci` builds. Choose compatible stable versions and record them, rather than blindly upgrading existing dependencies.
- No MongoDB, Next.js SSR, Firebase, Kubernetes, Redis, or separate authentication service. The MVP is a local single-workspace demo, not a production multi-tenant system.

## 2. Figma source of truth (mandatory)

Original URL: https://www.figma.com/design/6FlmYnkOxtkcb1QnUSO6FC/Project-Management-Dashboard--Community-?node-id=2-164&t=B4hPPJyJwKcmG1u2-4

Correct dashboard frame: https://www.figma.com/design/6FlmYnkOxtkcb1QnUSO6FC/Project-Management-Dashboard--Community-?node-id=2-163

Figma MCP already confirmed that node `2:164` is only `Rectangle 1` (background). The actual `Project management` frame is `2:163`, on page `0:1` named `Dashboard`. Its complete React reference code, asset references, and screenshot were retrieved successfully. The next coding agent must pull them again in its own environment; no source code or asset bundle has been copied into the repository by this context document.

Before coding the frontend:
1. Read the Figma design-to-code skill if available, create a session if supported, call `get_design_context` for fileKey `6FlmYnkOxtkcb1QnUSO6FC`, nodeId `2:163`, frameworks `react`, languages `typescript,html,css`, with screenshot included. Follow the installed tool's actual schema and skill instructions. If context is sparse, inspect `get_metadata` and fetch visible child nodes. If no screenshot is returned, call `get_screenshot`.
2. Inspect existing UI primitives and styling dependencies. Use Code Connect mappings if returned. Treat the generated React code as visual reference, not final application architecture.
3. Download every needed exported SVG/PNG using the asset URLs returned by MCP into `frontend/src/assets/figma/`; preserve their proportions and intended placements. Keep the asset mapping in `docs/FIGMA_ASSETS.md`. Temporary URLs expire; never reference them at runtime. Review the Community file's license and attribution before redistribution; retain required credits.
4. Reconstruct the composition with Flexbox/Grid rather than fixed absolute positioning across the whole screen. Use local tokens and responsive layouts. Preserve exact static assets, not approximations. Do not embed the full Figma screenshot as the UI.
5. Compare a Playwright screenshot to the Figma screenshot at a matching desktop viewport and refine spacing, typography, colors, and asset geometry. Record any unavoidable differences and why.

### Verified design details

- Outer presentation frame: 1600 × 1200, background `#E7E8EA`. White application shell: 1440 × 976, positioned at (80,134) in the frame, 30px radius, shadow `0px 44px 84px 6px #D8D9DB`. Outer canvas and credit are presentation framing; preserve attribution as required, but let the actual app fill the browser sensibly.
- Typography: Inter; primary purple `#5030E5`, muted text and outline `#787486`. Extract remaining exact tokens from MCP rather than guessing. Main text is dark navy, cards white, columns light gray.
- Sidebar width approximately 250px inside the desktop app; header height 88px; main content has approximately 48px horizontal inset. Sidebar brand `Project M.`, navigation Home, Messages, Tasks, Members, Settings; `MY PROJECTS` list with Mobile App, Website Redesign, Design System, Wireframes; Thoughts Time card with light bulb.
- Main header: search input (417 × 44 at reference size), calendar/help/notification icons, avatar/user dropdown. Board title `Mobile App`, edit and link controls, invite avatars, Filter, Today, Share, board/list view switches.
- Kanban: three columns `To Do`, `On Progress`, `Done`, about 354px each, 15–16px column gaps, 20px inner padding. Colored header indicators and rules (purple, orange, green rule for Done), count chips. Task cards 314px wide at reference size, 20px inner padding, rounded corners, title, priority/completed label, optional thumbnail(s), avatar stack and comment/file counts.
- Reference examples: Brainstorming (`2:230`), Onboarding Illustrations (`2:359`), Moodboard (`2:341`), Mobile App Design (`2:378`), Design System (`2:321`), Research and Wireframes. Reference screenshot shows Research in a dragged state; implement that state only during actual drag, not permanently rotated.
- Useful nodes: project list `2:205`–`2:216`, search `2:257`, filters `2:276`, title `2:294`, share/view controls `2:168`, invite `2:399`. Fetch individual nodes when needed.
- Use real DB-backed cards, projects, counts, comments, file metadata and members. Match reference data through SQL seed records; counts should be derived from real records, not decorative numbers. Seed media may refer to locally exported, permitted Figma assets. Do not hardcode the card list in React.
- Responsive: desktop three equal columns; tablet horizontally scrollable board; mobile sidebar drawer and usable task controls. Add keyboard-accessible status changes, focus states, labeled icon buttons and accessible dialogs.

## 3. MVP feature scope

1. Workspace sidebar with project list; select/create/rename/delete project (confirm deletion and cascade implications).
2. Project board with To Do, On Progress, Done; task create, read, edit, delete; title, description, priority, due date, optional assignees; drag tasks between columns and persist ordering/status. Provide keyboard/menu alternative to dragging.
3. Search by task title/description, filter by priority/status/assignee/due date, and switch board/list view. Counts reflect the displayed filtered tasks consistently. Make Today a real due-date filter and allow clearing it.
4. Task detail dialog: edit fields, show and add comments, show seed attachment metadata, manage assignees. No actual file upload required for MVP; label attachment behavior clearly. Show loading, empty, validation, error and success states.
5. Members page with seeded demo members and project assignment; project invitation control adds an existing workspace member, not email delivery. Share copies project URL; it does not create public access or authentication.
6. Home and Tasks navigation provide usable project overview and task list. Settings may store local UI preferences. Messages, notification/calendar/help controls beyond implemented scope must be visibly disabled or explicitly described as demo-only; no fake success. No login or messaging backend is required by the assignment.

## 4. Repository structure

```text
projectflow/
├── AGENTS.md
├── PROJECT_CONTEXT.md
├── PROJECT_PROGRESS.md
├── README.md
├── compose.yaml
├── .env.example
├── .gitignore
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── assets/figma/
│       ├── components/{layout,board,tasks,ui}/
│       ├── pages/
│       ├── features/{projects,tasks,members}/
│       ├── hooks/
│       ├── lib/api.ts
│       ├── types/
│       └── styles/
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/{env,db}.ts
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── exceptions/
│   │   ├── middleware/
│   │   └── types/
│   └── tests/
├── database/init.sql
├── tests/e2e/
└── docs/{API.md,FIGMA_ASSETS.md,DEVOPS_TESTS.md,screenshots/}
```

Controllers handle HTTP, services handle business rules, repositories encapsulate SQL. `app.ts` exports the Express app for Supertest without opening a listening socket; `server.ts` handles startup/shutdown. Avoid oversized files, unnecessary abstractions or duplicated data contracts. Use a centralized error handler and consistent validation.

## 5. Database model

Use utf8mb4, InnoDB, foreign keys and indexes. Suggested BIGINT or INT auto-increment IDs consistently; API serializes IDs as numbers if INT. Use INT for this demo. `created_at` and `updated_at` timestamps for mutable main resources. Store dates consistently; due_date is nullable DATE (YYYY-MM-DD).

| Table | Required columns and constraints |
| --- | --- |
| projects | id PK, name VARCHAR(120), description TEXT, color VARCHAR(7), created_at, updated_at |
| members | id PK, name VARCHAR(120), email UNIQUE, avatar_path nullable, created_at |
| project_members | project_id FK, member_id FK, composite PK |
| tasks | id PK, project_id FK, title VARCHAR(160), description TEXT, status ENUM('TODO','IN_PROGRESS','DONE'), priority ENUM('LOW','MEDIUM','HIGH'), position INT nonnegative, due_date nullable, created_at, updated_at |
| task_assignees | task_id FK, member_id FK, composite PK |
| comments | id PK, task_id FK, member_id FK, body TEXT, created_at |
| attachments | id PK, task_id FK, filename, local_asset_path nullable, created_at |

Project deletion cascades tasks and associations; task deletion cascades comments/attachments/assignees. Use an index on `(project_id,status,position)` and other FK indexes. Validate that task assignees belong to the same project. Prevent removing a project member while still assigned, or remove assignments transactionally; document the choice.

Seed the reference projects, demo members and tasks, with believable descriptions, avatar/media paths, comment and attachment records. Derive counts in queries without join multiplication. Initialize the schema and seed data only on a fresh MySQL data directory. SQL initialization must be usable through the official MySQL entrypoint, with no hardcoded real secrets.

## 6. REST API contract

All endpoints under `/api`. JSON field names camelCase; SQL names snake_case. Success: `{ "data": ... }` except 204 responses. Errors: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }` (details optional). Use 200 reads/updates, 201 creates, 204 deletes, 400 invalid input, 404 missing resource, 409 conflicts, 503 not ready, 500 sanitized internal errors. Document examples in `docs/API.md`.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | /api/health | Checks DB via SELECT 1, 200 when ready, 503 otherwise |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Project details |
| PUT | /api/projects/:id | Update name/description/color |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/projects/:id/tasks | List tasks; query search, status, priority, assigneeId, dueDate |
| POST | /api/projects/:id/tasks | Create task |
| GET | /api/tasks/:id | Get task incl. assignees, counts, attachments |
| PUT | /api/tasks/:id | Edit task fields and assignees |
| PATCH | /api/tasks/:id/move | Move/reorder task, body `{status, position}` |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/members | List workspace members |
| GET | /api/projects/:id/members | List project members |
| POST | /api/projects/:id/members | Add existing member, body `{memberId}` |
| DELETE | /api/projects/:id/members/:memberId | Remove member with documented assignment behavior |
| GET | /api/tasks/:id/comments | List comments |
| POST | /api/tasks/:id/comments | Add comment, body `{memberId, body}` |

Task payload: `{title, description, status, priority, dueDate, assigneeIds}`. Task result includes `id`, `projectId`, `position`, `assignees`, `commentCount`, `attachmentCount`, timestamps. Project payload: `{name,description,color}`. Validate enums, positive IDs, date format, lengths and unknown fields. Return task lists sorted by status and position (with ID tie-break). Use transaction and project-row lock for task creation, reorder, deletion and status changes; maintain contiguous zero-based positions per column. For drag/drop with filters active, disable drag or use unfiltered positions; do not corrupt order. Optimistic UI with rollback on failed requests and invalidate affected queries. SQL uses parameterized queries throughout.

## 7. Docker Compose architecture (assignment priority)

```text
Browser → localhost:8080
             ↓
frontend (Nginx :80, static React build)
             ↓ /api/* → http://backend:5000/api/*
backend (Express :5000)
             ↓ DB_HOST=db, DB_PORT=3306
 db (mysql:8.0) → mysql-data:/var/lib/mysql
```

Exactly three primary services in `compose.yaml`: `frontend`, `backend`, `db`. Compose default network is sufficient; communicate by service names, not fixed IPs. Only frontend is published to host (`8080:80`, optionally bind to localhost for demo); backend and MySQL remain internal. Do not use host network or hardcoded container IPs. Backend listens on `0.0.0.0:5000`. `DB_HOST=db`, never localhost inside a container.

- Frontend Dockerfile: Node build stage installs lockfile dependencies and runs production build; Nginx runtime copies `dist/` to `/usr/share/nginx/html`. Configure `location / { try_files $uri $uri/ /index.html; }` and `location /api/ { proxy_pass http://backend:5000; ... }` (no trailing path so `/api/` is preserved). Forward appropriate proxy headers. Frontend requests relative `/api`, never browser DNS `backend`.
- Backend Dockerfile: Node build stage compiles TypeScript; runtime includes production dependencies and compiled JS, runs as nonroot, exposes internal 5000, uses `node dist/server.js` (adapt build path). Add readiness healthcheck using Node HTTP/fetch, no reliance on missing curl binary. Use graceful shutdown and bounded DB startup retries.
- MySQL service: `image: mysql:8.0`, environment MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD. Mount `./database/init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro` and `mysql-data:/var/lib/mysql`. Healthcheck verifies actual DB readiness; use `depends_on` with healthy conditions for backend and frontend. Use `$$` for container-time expansion where needed.
- `.env.example` contains local demo placeholders for MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD. Map backend DB_NAME, DB_USER, DB_PASSWORD to the same values via Compose. Never commit `.env`, credentials or database data. App user is not root. Do not publish DB credentials or debug stack traces in API responses.
- Vite dev proxy may point `/api` to localhost:5000 when backend is run locally; production uses Nginx. Do not bake secrets into frontend environment variables.

## 8. Implementation phases and multi-agent handoff

**Phase 0 — Inspect and align (lead agent)**: inspect `git status`, repository, dependencies, Docker availability, Figma MCP. Establish `AGENTS.md`, this file, `PROJECT_PROGRESS.md` and API contract. If existing code conflicts with assumptions, record decision rather than blindly overwrite.

**Phase 1 — OpenCode: backend and DB**: initialize Express TypeScript architecture, schema/seed, connection pool, validation and errors, endpoints and tests. Build and run integration tests against a disposable MySQL instance where possible. Hand off actual API examples and commands to frontend agent.

**Phase 2 — Antigravity: Figma frontend**: pull complete Figma context and assets using MCP, implement shell/sidebar/header/board/task dialogs, then integrate API through TanStack Query. Use typed API contract and local assets. No static-only final implementation. Verify desktop and mobile screenshots with Playwright. Do not change API contract independently.

**Phase 3 — OpenCode or Codex: Docker**: build both Dockerfiles, Nginx config, Compose config, health checks, volume and environment mapping. Run the complete stack and troubleshoot actual failures.

**Phase 4 — Codex: independent QA and final integration**: inspect diffs, test CRUD, persistence, API validation, DnD, search/filter, responsive UI; compare screenshot to Figma. Fix issues, rerun checks, write French README and test evidence. Do not claim a test passed if not executed.

Agents can work in separate directories/worktrees after agreeing on API contracts. Only one agent edits a shared file at a time. Do not reset or discard other agents' changes. `PROJECT_PROGRESS.md` must record completed steps, files changed, commands and actual results, outstanding tasks and blockers. No agent should regenerate an existing implementation unnecessarily.

## 9. Tests and grading evidence

Backend: service unit tests with repository mocks; Supertest route tests for CRUD, invalid payloads, not found, duplicate assignment, invalid cross-project assignment, search/filter and health. Integration tests with real MySQL for FK behavior, transactional move/reorder and persistence. Use isolated test schema/instance, never destroy a user's working DB.

Frontend: Vitest tests for critical components/helpers; Playwright against running Compose deployment for create/edit/delete task, move to another column and reload, search/filter, project selection, project CRUD, keyboard alternative, error/empty states and visual screenshots.

Run and record exact commands and outputs from the assignment, including:

```bash
# Set up local demo credentials first.
cp .env.example .env
# edit .env if needed
docker compose config
docker compose up -d --build
docker compose ps
docker compose logs --tail=100
docker compose exec backend node -e "fetch('http://localhost:5000/api/health').then(async r=>{console.log(r.status,await r.text());if(!r.ok)process.exitCode=1}).catch(e=>{console.error(e);process.exitCode=1})"
curl -fsS http://localhost:8080/api/health
curl -fsS http://localhost:8080/api/projects
docker network ls
docker network inspect <actual-compose-network-name>
docker volume ls
```

Use `docker compose exec` to demonstrate backend service resolution and MySQL records without exposing passwords in screenshots. Open http://localhost:8080 and verify display, insertion, editing, deletion and backend→DB communication. Capture real screenshots of the dashboard, CRUD, Compose ps, logs, network and volume evidence.

Persistence demonstration (only on disposable demo data): create a unique marker task; record its ID; run `docker compose down`, then `docker compose up -d`; wait for health and verify marker still exists. With explicit authorization or a separately isolated disposable Compose project, run `docker compose down -v`, start again, wait for health, and verify marker disappears while seed data reappears. This deletes named volumes and triggers fresh SQL initialization; do not run against valued data. Note the actual Compose-generated volume name (usually `<project>_mysql-data`).

## 10. Required deliverables and definition of done

- Working application at http://localhost:8080 from a clean clone and configured .env.
- Three healthy containers, correct internal service discovery, MySQL persistent named volume, no unnecessary public ports.
- Functional GET/POST/PUT/DELETE and drag/drop persistence through the API, no hardcoded UI-only CRUD.
- Figma-faithful layout, locally downloaded assets, responsive behavior, accessible primary interactions.
- `README.md` in French: purpose, stack, intentional Express deviation, prerequisites, architecture diagram, setup, environment variables, API overview, testing instructions, Compose commands and persistence explanation. Include real screenshots in `docs/screenshots/` and reference them in documentation; no fabricated evidence. Mask credentials.
- `compose.yaml`, both Dockerfiles, source code, `database/init.sql`, documented tests and progress notes. Lockfiles committed; build, typecheck and relevant tests pass, or failures explicitly documented.
- Report unexecuted tests, missing Figma assets, environmental limitations, deviations and remaining work. Do not silently mark incomplete features as complete. No remote GitHub pushes or Docker Hub publication without explicit authorization.

## 11. Immediate instruction to the coding agent

Read this document fully. Inspect the repository and the Figma MCP frame. Create or update AGENTS.md with a concise reference to this file and the shared workflow; establish PROJECT_PROGRESS.md. Implement your assigned phase, run the relevant commands, and report actual evidence. If acting as the sole agent, complete the phases sequentially. Do not stop at scaffolding or a plan; deliver functioning code within your available environment. Respect the approved scope and record the Express deviation in README.
