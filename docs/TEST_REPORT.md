# Test Cases and Execution Evidence

## Execution provenance
- Earlier user terminal (original code): server `npm run seed` succeeded; server `npm run dev` printed `TaskFlow API listening on 5000`; original frontend `npm run build` succeeded (89 modules). These do not verify revised code.
- Revised code in this change: unit tests and CI workflow prepared. GitHub Actions run [48940622492](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48940622492) passed backend unit tests, syntax checks, MongoDB seed, API smoke and frontend production build on commit fb20abf. A subsequent run adds extended smoke and headless-browser render checks; verify its result before counting those as passed. Browser/manual database tests must run locally.

## Automated commands
From `server/`: `npm test` (pure validation utility unit tests). With local MongoDB seeded and API running: `node test/smoke.mjs`. From `client/`: `npm run build`. CI workflow `.github/workflows/ci.yml` runs all three with ephemeral MongoDB service.

## Manual regression matrix (execution pending)
| ID | Test | Expected result | Status |
|---|---|---|---|
| TC-01 | Health GET /api/health | 200 and status ok | Pending |
| TC-02 | Login admin and member accounts | 200 and usable token | Pending |
| TC-03 | Invalid password | 401 without stack trace | Pending |
| TC-04 | Register new member | 201; role member; no privilege escalation | Pending |
| TC-05 | Refresh logged-in page | Session remains authenticated | Pending |
| TC-06 | Cross-project task listing | No unrelated project tasks | Pending |
| TC-07 | Cross-project task create/update/delete | Denied without modifying data | Pending |
| TC-08 | Cross-project comments | Read/write denied | Pending |
| TC-09 | Project owner rename/add members/delete | Owner succeeds, non-owner denied | Pending |
| TC-10 | Project deletion cleanup | No associated tasks/comments remain | Pending |
| TC-11 | Task status/assignee/priority | Updated and validated; nonmember assignee rejected | Pending |
| TC-12 | Dashboard counts | Total = todo + in-progress + done | Pending |
| TC-13 | Search for literal regex characters | Literal search results | Pending |
| TC-14 | Page limit 1, next page | <=1 task, correct pagination | Pending |
| TC-15 | Blank-page regression | Login or dashboard renders, no Console error | Pending |
| TC-16 | Full responsive workflow | Projects, tasks and comments usable at mobile width | Pending |

## Evidence to attach after local runs
Commands and exit codes, HTTP response status/body, Chrome Console screenshots, before/after DB record counts, and CI run permalink. Do not change Pending to Passed until the actual verification is complete.

## Blank-page root cause (2026-12-12)
[CI run 48941080894](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941080894) captured `ReferenceError: React is not defined` from `App.jsx` in actual Chrome. React was imported explicitly afterward. The follow-up browser CI result must pass before this item is marked verified.

## Final automated verification (PASS)

[GitHub Actions run 48941197064](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941197064) on commit `df4ca5e` completed successfully on 2026-12-12. Passed: 4 HTTP utility unit tests, Node syntax checks, isolated MongoDB seed, expanded API smoke tests, frontend production build, and Chrome DevTools Protocol browser test. The browser test explicitly rendered the login form; its root DOM contained `Welcome to TaskFlow` after importing React into `App.jsx`.

**Remaining evidence:** manual screenshot walkthrough on the student's Ubuntu machine, confirmation of member forms in the student's browser and faculty demo are not recorded as executed.
