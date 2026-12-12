# Missing Features Report

Original README advertised registration, project management, task assignment and comments. Original `client/src/App.jsx` exposed only login, task creation/completion/deletion and read-only projects.

## Implemented UI
- Registration switch on the login card, with server-side member-role enforcement.
- Create, rename and delete projects (owner only).
- Add project members from local dummy users (owner only).
- Create tasks with project, assignee and priority fields.
- Change task status, assignee and title; delete task.
- View and add comments on a task.
- Project filtering, server-backed title search and pagination.
- Refresh existing authenticated sessions with `GET /api/auth/me`.

## Not added
Real-time notifications, third-party identity, file attachments, deployment and non-training data were not part of the source assignment and remain out of scope.

## Verification
Manual UI flows, including error states, are in [TEST_REPORT.md](TEST_REPORT.md) and are pending local browser execution.
