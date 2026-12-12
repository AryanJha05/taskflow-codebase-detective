# TaskFlow — Issue Register (16 selected findings)

Source baseline: `main` at `2110a5aa0d566068373bd50ae5306377112e49ba`. The assignment does **not** publish an authoritative list of 16 IDs; these are 16 source-supported findings selected for this implementation. Baseline evidence includes code inspection. Automated API/browser checks passed at [GitHub Actions run 48941197064](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941197064); local manual demonstrations remain pending. Categories follow `STUDENT_ISSUE_TEMPLATE.md`.

## TF-01 — Unauthorised project updates

- **Issue ID:** TF-01
- **Category:** Security
- **Severity:** Critical
- **Affected file(s):** `server/src/controllers/projectController.js`
- **Affected function or route:** PUT /api/projects/:id
- **Description:** Original findByIdAndUpdate took any valid ID and req.body without ownership check.
- **Evidence (baseline static):** Original findByIdAndUpdate took any valid ID and req.body without ownership check.
- **Reproduction steps:** Sign in as member2; obtain Website Revamp ID from seeded admin account; attempt PUT with member2 token.
- **Root cause:** No project ownership check.
- **Impact:** An unrelated user could alter another project's fields.
- **Proposed fix:** Require owner to modify a project; allow only name, description and validated members.
- **Implemented fix:** Require owner to modify a project; allow only name, description and validated members.
- **Verification/test:** Unauthorised update returns 404; owner update succeeds. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-02 — Unauthorised project deletion

- **Issue ID:** TF-02
- **Category:** Security
- **Severity:** High
- **Affected file(s):** `server/src/controllers/projectController.js`
- **Affected function or route:** DELETE /api/projects/:id
- **Description:** Original findByIdAndDelete lacked project ownership validation.
- **Evidence (baseline static):** Original findByIdAndDelete lacked project ownership validation.
- **Reproduction steps:** Attempt to DELETE Website Revamp using member2 token.
- **Root cause:** Deletion was keyed only by untrusted ID.
- **Impact:** Unrelated accounts could destroy projects.
- **Proposed fix:** Find owned project before deletion.
- **Implemented fix:** Find owned project before deletion.
- **Verification/test:** Unrelated account gets 404. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-03 — Orphaned tasks and comments after project deletion

- **Issue ID:** TF-03
- **Category:** Bug
- **Severity:** High
- **Affected file(s):** `server/src/controllers/projectController.js`
- **Affected function or route:** DELETE /api/projects/:id
- **Description:** Original deletion removed Project only, leaving Task and Comment references.
- **Evidence (baseline static):** Original deletion removed Project only, leaving Task and Comment references.
- **Reproduction steps:** Delete a disposable test project containing tasks and comments; inspect collections.
- **Root cause:** No dependent-record cleanup.
- **Impact:** Orphaned documents skew reports and occupy storage.
- **Proposed fix:** Delete task comments and tasks before deleting owned project.
- **Implemented fix:** Delete task comments and tasks before deleting owned project.
- **Verification/test:** No matching tasks/comments remain after deletion; transaction atomicity remains future enhancement. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-04 — Cross-project task disclosure

- **Issue ID:** TF-04
- **Category:** Security
- **Severity:** Critical
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** GET /api/tasks
- **Description:** Original listTasks queried Task.find(filter) with no project membership scope.
- **Evidence (baseline static):** Original listTasks queried Task.find(filter) with no project membership scope.
- **Reproduction steps:** Log in as admin; list tasks and compare with Mobile App (nonmember).
- **Root cause:** Read path lacked scoped project IDs.
- **Impact:** Data from inaccessible projects could be exposed.
- **Proposed fix:** Restrict task query to readable project IDs.
- **Implemented fix:** Restrict task query to readable project IDs.
- **Verification/test:** Every returned task belongs to an accessible project. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-05 — Unauthorised task creation

- **Issue ID:** TF-05
- **Category:** Security
- **Severity:** High
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** POST /api/tasks
- **Description:** Original createTask accepted arbitrary project and assignee identifiers.
- **Evidence (baseline static):** Original createTask accepted arbitrary project and assignee identifiers.
- **Reproduction steps:** As member2 POST task to Website Revamp, where member2 is not a member.
- **Root cause:** No project lookup or assignee membership validation.
- **Impact:** Tasks could be injected into other workspaces.
- **Proposed fix:** Verify project access and assignee membership before insert.
- **Implemented fix:** Verify project access and assignee membership before insert.
- **Verification/test:** Inaccessible project returns 404; invalid assignee returns 400. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-06 — Unauthorised task updates

- **Issue ID:** TF-06
- **Category:** Security
- **Severity:** Critical
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** PUT /api/tasks/:id
- **Description:** Original findByIdAndUpdate did not check project membership.
- **Evidence (baseline static):** Original findByIdAndUpdate did not check project membership.
- **Reproduction steps:** As member2, change Website Revamp task status using ID learned from admin account.
- **Root cause:** Object ownership was not enforced.
- **Impact:** Other teams' work could be tampered with.
- **Proposed fix:** Resolve task and parent project scope before change.
- **Implemented fix:** Resolve task and parent project scope before change.
- **Verification/test:** Inaccessible task returns 404. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-07 — Task mass assignment

- **Issue ID:** TF-07
- **Category:** Security
- **Severity:** Critical
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** PUT /api/tasks/:id
- **Description:** Original update passed req.body directly into findByIdAndUpdate.
- **Evidence (baseline static):** Original update passed req.body directly into findByIdAndUpdate.
- **Reproduction steps:** As an authorised project member, PUT createdBy or project in request JSON.
- **Root cause:** No field allowlist.
- **Impact:** Immutable ownership/project relationships could be overwritten.
- **Proposed fix:** Allow only title, description, status, priority, assignee and dueDate.
- **Implemented fix:** Allow only title, description, status, priority, assignee and dueDate.
- **Verification/test:** Attempt to update project/createdBy has no effect. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-08 — Unauthorised task deletion

- **Issue ID:** TF-08
- **Category:** Security
- **Severity:** High
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** DELETE /api/tasks/:id
- **Description:** Original findByIdAndDelete checked ID, not project access.
- **Evidence (baseline static):** Original findByIdAndDelete checked ID, not project access.
- **Reproduction steps:** As member2 DELETE a Website Revamp task.
- **Root cause:** No resource authorization.
- **Impact:** Unrelated accounts could remove tasks and comments.
- **Proposed fix:** Verify readable project before deleting task.
- **Implemented fix:** Verify readable project before deleting task.
- **Verification/test:** Inaccessible delete returns 404; no changes. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-09 — Unscoped comments and nonexistent task comments

- **Issue ID:** TF-09
- **Category:** Security
- **Severity:** High
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** GET/POST /api/tasks/:id/comments
- **Description:** Original comments handlers did not validate task existence or access.
- **Evidence (baseline static):** Original comments handlers did not validate task existence or access.
- **Reproduction steps:** As member2 read/post Website Revamp comments, or post to nonexistent task ID.
- **Root cause:** No task access/existence checks.
- **Impact:** Private comments could be read/written; orphan comments created.
- **Proposed fix:** Require readable existing parent task.
- **Implemented fix:** Require readable existing parent task.
- **Verification/test:** Inaccessible/missing task returns 404. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-10 — User-controlled regex search

- **Issue ID:** TF-10
- **Category:** Performance
- **Severity:** Medium
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** GET /api/tasks?search=
- **Description:** Original search inserted arbitrary req.query.search as MongoDB regex.
- **Evidence (baseline static):** Original search inserted arbitrary req.query.search as MongoDB regex.
- **Reproduction steps:** Send search query containing .*, brackets or an expensive pattern.
- **Root cause:** Unescaped user input changed regex semantics and may be costly.
- **Impact:** Search results incorrect and queries can be unnecessarily expensive.
- **Proposed fix:** Escape regex metacharacters; bound search length.
- **Implemented fix:** Escape regex metacharacters; bound search length.
- **Verification/test:** A search for a.b matches literal a.b only. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-11 — Unbounded task listing

- **Issue ID:** TF-11
- **Category:** Performance
- **Severity:** Medium
- **Affected file(s):** `server/src/controllers/taskController.js`
- **Affected function or route:** GET /api/tasks
- **Description:** Original find() returned entire matching task collection.
- **Evidence (baseline static):** Original find() returned entire matching task collection.
- **Reproduction steps:** Create many dummy tasks; request list and inspect payload.
- **Root cause:** No limit, offset or response metadata.
- **Impact:** Large response and slow dashboard rendering.
- **Proposed fix:** Bound page size to 50 and return pagination.
- **Implemented fix:** Bound page size to 50 and return pagination.
- **Verification/test:** Limit=1 returns at most one task with total/page data. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-12 — Dashboard and task-list scope disagreement

- **Issue ID:** TF-12
- **Category:** Bug
- **Severity:** High
- **Affected file(s):** `server/src/controllers/dashboardController.js`
- **Affected function or route:** GET /api/dashboard
- **Description:** Original dashboard filtered createdBy while task list was global.
- **Evidence (baseline static):** Original dashboard filtered createdBy while task list was global.
- **Reproduction steps:** Log in as member and compare dashboard count to their visible projects' tasks.
- **Root cause:** Statistics used creator ownership instead of readable projects.
- **Impact:** Misleading statistics.
- **Proposed fix:** Count tasks in projects accessible to the caller.
- **Implemented fix:** Count tasks in projects accessible to the caller.
- **Verification/test:** Dashboard total equals sum of visible task status counts. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-13 — Pending count includes in-progress tasks

- **Issue ID:** TF-13
- **Category:** Bug
- **Severity:** Low
- **Affected file(s):** `server/src/controllers/dashboardController.js`
- **Affected function or route:** GET /api/dashboard
- **Description:** Original pending = total - completed.
- **Evidence (baseline static):** Original pending = total - completed.
- **Reproduction steps:** Create todo, in-progress and done tasks; inspect pending.
- **Root cause:** Pending excluded only done, rather than representing todo.
- **Impact:** Incorrect pending metric.
- **Proposed fix:** Count status=todo separately.
- **Implemented fix:** Count status=todo separately.
- **Verification/test:** pending equals todo count. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-14 — Dashboard loads documents just to count

- **Issue ID:** TF-14
- **Category:** Performance
- **Severity:** Medium
- **Affected file(s):** `server/src/controllers/dashboardController.js`
- **Affected function or route:** GET /api/dashboard
- **Description:** Original Task.find returned all task documents then filtered in JS.
- **Evidence (baseline static):** Original Task.find returned all task documents then filtered in JS.
- **Reproduction steps:** Inspect original getDashboard and query behaviour for large dummy datasets.
- **Root cause:** Full document materialisation for aggregate counts.
- **Impact:** Avoidable memory and latency overhead.
- **Proposed fix:** Use indexed countDocuments queries.
- **Implemented fix:** Use indexed countDocuments queries.
- **Verification/test:** Inspect code and benchmark with realistic training dataset. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-15 — Blank frontend and lost session on refresh

- **Issue ID:** TF-15
- **Category:** Bug
- **Severity:** High
- **Affected file(s):** `client/src/App.jsx`
- **Affected function or route:** React App / authentication bootstrapping
- **Description:** The development page rendered an empty root element. Additionally, user state started at null after refresh even with a valid token.
- **Evidence:** Headless Chrome on [CI run 48941080894](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941080894) captured `ReferenceError: React is not defined` at `App.jsx`; baseline imported JSX hooks but not the React binding used by the development JSX transform. Initial state was also `null` without restore.
- **Reproduction steps:** Launch Vite, open the frontend, inspect the Console (blank page); after import fix, log in and refresh.
- **Root cause:** Classic JSX runtime required a `React` binding in the component module; initial authentication state was not rehydrated.
- **Impact:** Page appears blank in development; valid sessions are forgotten on reload.
- **Proposed fix:** Import React explicitly in JSX module; restore user with `GET /api/auth/me` when a saved token exists.
- **Implemented fix:** Added React import and current-user request/invalid-token cleanup.
- **Verification/test:** CI headless Chrome render assertion and local refresh regression; re-run required after this change.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending

## TF-16 — Documented workflows absent from UI

- **Issue ID:** TF-16
- **Category:** Missing Feature
- **Severity:** Medium
- **Affected file(s):** `client/src/App.jsx`
- **Affected function or route:** Dashboard / Auth
- **Description:** README advertised registration, project CRUD, task assignment and comments, but original UI lacked controls.
- **Evidence (baseline static):** README advertised registration, project CRUD, task assignment and comments, but original UI lacked controls.
- **Reproduction steps:** Inspect login/dashboard and try to reach the documented workflows using only the interface.
- **Root cause:** Frontend was a partial implementation of available APIs.
- **Impact:** Students cannot exercise full documented workflow.
- **Proposed fix:** Add registration, project creation/rename/delete and membership, task status/assignee editing and comments UI.
- **Implemented fix:** Add registration, project creation/rename/delete and membership, task status/assignee editing and comments UI.
- **Verification/test:** Verify flows manually with seeded accounts. Integration/browser verification pending until CI and local test run.
- **Status:** Fixed in source; automated CI checks passed; issue-specific local manual verification pending
