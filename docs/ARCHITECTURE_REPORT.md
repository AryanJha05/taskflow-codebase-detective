# Architecture Understanding Report

## System
TaskFlow is a React + Vite single-page client using Axios to call an Express REST API. Express authenticates Bearer JWTs and runs Mongoose queries against a disposable local MongoDB database. The repository retains separate `client/` and `server/` directories and avoids a new framework or deployment target.

## Data relationships
- User: name, email, bcrypt password hash, role (admin/member).
- Project: owner User reference, array of member User references.
- Task: Project reference, optional assignee, creator, status, priority, due date.
- Comment: Task and author references.

## Request flow
Browser -> React App -> Axios request with Bearer token -> Express route -> protect middleware -> controller -> project access helper -> Mongoose -> MongoDB -> JSON response.

## Authorization design
Both roles have project-scoped access: a user can read projects they own or belong to. Only the owner may change or delete a project. Readable members may create, update, comment on and delete tasks inside their projects. User role `admin` is not a universal cross-project bypass. Task assignees must be project members. This preserves the original project-membership model.

## API routes
| Method | Route | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/register | New member account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Restore authenticated user |
| GET | /api/projects | Accessible projects |
| POST | /api/projects | Create project |
| PUT/DELETE | /api/projects/:id | Owner-only modification/removal |
| GET | /api/projects/users | Names of candidate members (training data) |
| GET | /api/tasks | Scoped paginated task list |
| POST | /api/tasks | Scoped task creation |
| PUT/DELETE | /api/tasks/:id | Scoped task mutation |
| GET/POST | /api/tasks/:id/comments | Scoped comments |
| GET | /api/dashboard | Accessible projects' task counts |

## API contract change
`GET /api/tasks` now returns `{tasks:[...], pagination:{page,limit,total,pages}}`, rather than a bare array. Client code was updated at the same time. Server accepts `page`, `limit` (1–50), `project`, `status`, and literal `search`.
