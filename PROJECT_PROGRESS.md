# ProjectFlow — Implementation Progress

## Status Overview

| Phase | Owner | Status | Notes |
| --- | --- | --- | --- |
| Phase 0 — Inspect & Align | Antigravity | Done | Shared context and API contract available |
| Phase 1 — Database Schema & Seed | Antigravity / OpenCode | Done | MySQL 8.0.46 running with seed records |
| Phase 2 — Backend API & Tests | Antigravity / OpenCode | Done | 23 Vitest/Supertest cases passed |
| Phase 3 — Figma Extraction & Frontend | Antigravity | Done | Reference and local assets present |
| Phase 4 — Full-Stack Integration | Antigravity | Verified | Browser CRUD and task moves persist across reload |
| Phase 5 — Docker Compose & Nginx | Antigravity / OpenCode | Verified | Three healthy services on `localhost:8080` |
| Phase 6 — E2E, Persistence & Visual QA | Codex | Partial | Three E2E cases passed. Container recreation and volume reset remain unverified |
| Phase 7 — French Documentation | Codex | Done | French README and refreshed dashboard screenshots |

## Environment Inspection (2026-12-08)

- **Workspace**: `c:\Users\hamza\Desktop\Ayoub TP\Projet2` (initially contained only `PROJECT_CONTEXT.md`; not a git repo yet).
- **Node.js**: `v22.17.1`, **npm**: `10.9.2` (use `npm.cmd` in Windows PowerShell due to `ExecutionPolicy` on `.ps1` shims).
- **Docker**: `29.9.3`, **Docker Compose**: `v5.7.1`.
- **External CLIs**:
  - `opencode`: `v2.4.1` installed (`opencode.cmd`). Checking configured models/providers.
  - `codex`: Not installed (`where.exe codex` returned not found). Per instructions, its QA/review responsibilities will be handled directly if unavailable.
- **Figma assets**: The handoff includes exported assets and the reference screenshot. See `docs/FIGMA_ASSETS.md`.

## Key Architectural Decisions

1. **Express.js Intentional Deviation**: Documented per `PROJECT_CONTEXT.md` §0 (React + Express TypeScript instead of academic Python/Flask, keeping Nginx and MySQL 8.0 mandatory).
2. **Project Member Removal (`DELETE /api/projects/:id/members/:memberId`)**: Transactional cleanup — when removing a member from a project, any `task_assignees` rows linking that member to tasks within that project are removed inside the same SQL transaction before deleting from `project_members`. This guarantees no dangling cross-project task assignments while keeping UX smooth.
3. **Database IDs & Ordering**: `INT AUTO_INCREMENT` primary keys across all tables, zero-based contiguous `position` per `(project_id, status)` maintained under a `SELECT id FROM projects WHERE id = ? FOR UPDATE` transaction lock.
4. **Filter + Drag-and-Drop**: Drag-and-drop reordering is disabled when filters/search are active (with a clear UI tooltip/indicator), while column status change via the task edit dialog or card quick-move menu remains available and appends cleanly to the target column's end.

## Command & Test Log

See [DevOps verification](docs/DEVOPS_TESTS.md) for commands, observed outputs, visual differences, and unexecuted checks.

## Project 2 — Jenkins CI/CD (2026-12-08)

- Flask verifier implemented with four endpoints and mocked Pytest coverage. `python -m pytest --junitxml=../reports/verifier.xml --cov=app --cov=services` passed 12 tests. Frontend and backend lint, typecheck, and production builds passed. Vitest passed 2 frontend and 23 backend tests with JUnit and coverage.
- `docker compose -f jenkins/compose.yaml up -d --build controller` started Jenkins 2.580.3 on 8081. The dedicated `projectflow-linux` agent connected over WebSocket with one executor. The Jenkins declarative endpoint returned `Jenkinsfile successfully validated.`
- Jenkins build `ProjectFlow-CI-Rehearsal #1` checked out from a temporary local Git service, installed dependencies, ran all tests and built both applications. Jenkins JUnit reported 37 passes, 0 failures, 0 skips. The required Docker Hub namespace was blank, so the rehearsal ended at the registry configuration check.
- Built all three app images with `docker build` and pushed two test tags to a loopback registry. `bash scripts/deploy.sh` pulled registry images and started four healthy containers. Playwright passed 3 scenarios against port 8082. The original app returned HTTP 200 on port 8080.
- `bash scripts/deploy.sh ci-validation-2` replaced the app containers while preserving the MySQL marker project. Rolling back to `ci-validation-1` preserved the same record. The smoke test returned 1 when Nginx was stopped and returned 0 after it restarted. The marker was then removed.
- Initialized Git locally. GitHub SCM and Docker Hub publication and pull remain pending repository and credential configuration. [French setup guide](docs/CI_CD_GUIDE.md) · [Traceability and observed outputs](docs/ACADEMIC_REQUIREMENTS.md).

## Compact board update (2026-12-08)

- Removed the header profile dropdown, compacted the columns and cards, and added dedicated dnd-kit handles. Comment authors remain selectable in task details.
- `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd test` passed for the frontend. `docker compose up -d --build --no-deps --wait frontend` rebuilt the local frontend on 8080.
- Ran `node node_modules/playwright/cli.js test` in `tests/e2e` with `E2E_BASE_URL=http://localhost:8083` on an isolated seeded stack. All 3 tests passed in 9.7 s, including keyboard reordering and pointer moves across columns after reload. Refreshed desktop and mobile screenshots.
- Cross-column drops now target the column and append at its visible insertion marker. The updated Playwright test verifies that the marker clears in the gap and that the moved task stays last after reload. All 3 tests passed in 10.4 s on the isolated stack, and the frontend build and lint passed.
- Updated cross-column placement to follow the insertion marker at the first, middle, or last position. Frontend lint and the Compose rebuild passed. All 3 Chromium tests passed in 12.2 s on the isolated stack. The drag scenario verified the top, middle, and bottom markers and checked that the middle placement survived a reload.
- Replaced the cross-column line with a full card preview that reserves the destination slot during the drag. Frontend lint and the Docker build passed. All 3 Playwright tests passed in 12.7 s on the isolated stack, including preview placement, actual card position, and persistence after reload.
- Reduced header, toolbar, sidebar, and card heights. The frontend Docker build, lint, and 2 unit tests passed. All 3 Playwright tests passed in 11.6 s, including the 1536 × 690 viewport check and the drag preview placement regression.

## Presentation startup (2026-12-08)

- Ran `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Users\hamza\Desktop\Ayoub TP\Projet2\scripts\start-demo.ps1"` from outside the repository. Exit code 0. The three application containers were healthy, ProjectFlow confirmed its MySQL connection, and Jenkins was available on 8081 with the dedicated agent connected by WebSocket.
- Verified that Jenkins build `ProjectFlow #6` ended with `Finished: SUCCESS` and `ProjectFlow deployment verified.` The release health endpoint on port 8082 returned HTTP 200. Port 8080 serves the current local workspace.
