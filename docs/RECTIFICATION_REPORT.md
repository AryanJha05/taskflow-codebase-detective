# Rectification / Implementation Report

**Baseline:** `2110a5aa0d566068373bd50ae5306377112e49ba` on main.

**Scope:** 16 selected defects/gaps in [ISSUE_REGISTER.md](ISSUE_REGISTER.md). The implementation changes are on the `fix/16-scope-verified-issues` branch with automated CI verification; real local manual demonstration remains pending.

## Change groups
1. Shared request helpers and project access checks.
2. Authorization and allowlists for projects/tasks/comments.
3. Consistent dashboard filtering and corrected todo counts.
4. Bounded, escaped search and indexed task/comment queries.
5. Session recovery and documented UI workflows.
6. Local-only seed protection, error sanitation, CORS and secret validation.
7. Unit, API smoke and CI workflow scripts.

## Behavioural notes
- `GET /api/tasks` returns a paginated object, not an array.
- No global admin bypass: admin users also require project membership to read tasks.
- Only project owners edit/delete project metadata or membership.
- Removing a project cascades through dependent tasks/comments, but the cleanup is not transaction-wrapped.
- `server/.env` must contain a new random JWT secret before startup.
- `npm run seed` irreversibly resets the **local training** database.

## Review and rollback
Review the PR diff and CI checks. Revert the merge commit if regression appears. Do not paste real passwords into reports.

## Targeted frontend runtime correction
A real headless-browser failure showed `ReferenceError: React is not defined` during JSX rendering, even though Vite's production build succeeded. Explicit React import in `client/src/App.jsx` fixes the missing runtime binding. No redesign was needed.

## CI verification result
[GitHub Actions run 48941197064](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941197064) passed the expanded API, frontend build and actual Chrome render assertions. The discovered blank page came from `React is not defined` in development JSX (not from Google Fonts). Local manual demonstration remains pending.
