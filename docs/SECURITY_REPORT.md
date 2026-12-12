# Security Vulnerability Report

## Original high-risk issues
- TF-01/02: update and delete project without owner authorization.
- TF-04/05/06/08: task read/create/update/delete not scoped to project membership.
- TF-07: direct `req.body` database update enabled mass assignment.
- TF-09: task comments could be accessed/created without verifying task/project scope.

## Applied controls
- Shared project access helper for readable and owner-only operations.
- Request allowlists for changes to Task and Project.
- Validated ObjectId, status, priority and assignee membership.
- Normalized account email; register always creates a member; duplicate-account race returns 409.
- Restrict CORS to `CLIENT_URL` (not all origins), JSON request size to 32 KB, generic server errors.
- Require a non-placeholder JWT secret of length >=24 before backend startup.
- Guard seed to the specifically named local disposable database.

## Residual risks and boundaries
This remains a local-only teaching project: bearer tokens are in localStorage (susceptible to XSS if a future injection bug is introduced); no login rate limiting; membership list endpoint exposes dummy user names to authenticated users; project deletion is a sequence of operations, not a MongoDB transaction. Do not publicly deploy or use real credentials. The supplied seed script deletes all data in the local training database.

## Suggested tests
Use three seeded accounts; attempt cross-project GET/POST/PUT/DELETE on projects, tasks and comments. Try changing task `project` and `createdBy`. Confirm 404/400 and unchanged database rows; test invalid token and untrusted Origin. These need real local execution.
