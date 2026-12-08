# AGENTS.md — Shared Engineering Instructions for ProjectFlow

This file defines shared rules for all agents working on **ProjectFlow**. Always read [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) first; it is the single source of truth.

## 1. Mission & Intentional Deviation

- Build **ProjectFlow**, a full-stack project and task management web application matching the Figma Community design (`fileKey: 6FlmYnkOxtkcb1QnUSO6FC`, `nodeId: 2:163`).
- Primary deliverable: a reproducible 3-container Docker Compose stack (`frontend`, `backend`, `db`) reachable at `http://localhost:8080`.
- **Intentional deviation**: The academic PDF (Project 1) specifies Python/Flask, Nginx, and MySQL 8.0. The user explicitly selected **React + Express (TypeScript)** with **Nginx** and **MySQL 8.0**. Record this deviation clearly in `README.md` and never claim silent Flask compliance.

## 2. Multi-Agent Roles & Coordination

- **Antigravity (Primary Orchestrator)**: Architecture, coordination, Figma MCP integration, React/Tailwind frontend, visual fidelity, and Playwright browser verification.
- **OpenCode**: Backend Express/TypeScript architecture, MySQL 8.0 schema/seed, REST API, unit/integration tests, and Docker infrastructure.
- **Codex**: Independent code review, security review, integration testing, and final QA.
- **Fallback**: If an external CLI agent is unavailable or unconfigured in this environment, the primary orchestrator executes its responsibilities directly.
- **File locking**: Never have two agents edit the same file concurrently. Update [PROJECT_PROGRESS.md](./PROJECT_PROGRESS.md) after each completed milestone with exact commands and observed outputs.

## 3. Repository Structure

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
├── backend/
├── database/init.sql
├── tests/e2e/
└── docs/{API.md,FIGMA_ASSETS.md,DEVOPS_TESTS.md,screenshots/}
```

## 4. Backend & Database Standards

- **Runtime**: Node.js 22/24 LTS, Express, TypeScript (`strict: true`), `mysql2/promise`, `zod`, `helmet`, `dotenv`.
- **Architecture**: `routes/` -> `controllers/` -> `services/` -> `repositories/`, with `schemas/`, `exceptions/`, `middleware/`, `config/{env,db}.ts`, and `types/`.
- `app.ts` exports the configured Express app (for Supertest) without calling `.listen()`. `server.ts` handles startup, DB readiness retries, and graceful shutdown (`SIGINT`/`SIGTERM`).
- **SQL**: Use parameterized queries only (`?` placeholders). Use `utf8mb4`, `InnoDB`, foreign keys, and indexes (`(project_id, status, position)` on `tasks`).
- **Transactions & Concurrency**: Wrap task creation, status/position move (`PATCH /api/tasks/:id/move`), deletion, and member-removal cleanup in SQL transactions with `SELECT ... FROM projects WHERE id = ? FOR UPDATE` to keep zero-based column `position` contiguous.
- **API Contract**: See [docs/API.md](./docs/API.md). JSON fields are `camelCase`; SQL columns are `snake_case`. Responses wrap payloads in `{ "data": ... }` (except `204 No Content`) and errors in `{ "error": { "code", "message", "details"? } }`.

## 5. Frontend & Figma Standards

- **Stack**: React, Vite, TypeScript (`strict: true`), Tailwind CSS, shadcn/ui primitives (styled to match Figma, never generic default styling), React Router, TanStack Query, React Hook Form + Zod, `@dnd-kit/*`.
- **Figma Fidelity**: All icons, illustrations, and avatars must be downloaded locally into `frontend/src/assets/figma/` and mapped in `docs/FIGMA_ASSETS.md`. Never reference expiring Figma MCP URLs at runtime.
- **No Fake Persistence**: All project/task/member/comment mutations must persist through `/api/*`. Optimistic DnD updates must roll back on failure and invalidate affected queries.
- **Accessibility & Responsiveness**: Desktop 3-column Kanban, tablet horizontal scroll, mobile drawer; keyboard/menu alternatives for drag-and-drop; proper focus rings and ARIA labels.

## 6. Docker & Security Rules

- Exactly 3 services in `compose.yaml`: `frontend`, `backend`, `db`.
- Only `frontend` exposes port `8080:80` to the host. `backend` (`0.0.0.0:5000`) and `db` (`3306`) stay internal on Compose's default network.
- Inside containers, `DB_HOST=db`. Nginx serves static `dist/` and proxies `/api/` to `http://backend:5000`.
- Never commit `.env`, real credentials, or MySQL data volumes. Never fabricate test outputs or push to remote registries without explicit authorization.

## 7. Project 2 CI/CD

- The Jenkins job builds and deploys the existing React/Express application together with the Flask deployment verifier. Use `compose.prod.yaml` for the registry deployment and `jenkins/compose.yaml` for Jenkins infrastructure.
- Keep Project 1's three-service `compose.yaml` independently runnable. Keep release and rollback operations on immutable image tags and preserve the MySQL volume.
- See [the CI/CD guide](docs/CI_CD_GUIDE.md) for setup, verification and evidence.
