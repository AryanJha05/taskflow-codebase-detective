# Bug Investigation Report

## Baseline
The original application started from commit `2110a5aa0d566068373bd50ae5306377112e49ba`. Static code analysis identified missing project scoping and divergent frontend/backend behaviours. The user's earlier local output confirmed backend seed/start and a successful **original** Vite build, but also showed a blank frontend; the CI headless browser later confirmed `ReferenceError: React is not defined` in App.jsx. A targeted React import fix is implemented and still requires a passing re-run.

## Scope: 16 selected findings

| ID | Category | Finding | Severity |
|---|---|---|---|
| TF-01 | Security | Unauthorised project updates | Critical |
| TF-02 | Security | Unauthorised project deletion | High |
| TF-03 | Bug | Orphaned tasks and comments after project deletion | High |
| TF-04 | Security | Cross-project task disclosure | Critical |
| TF-05 | Security | Unauthorised task creation | High |
| TF-06 | Security | Unauthorised task updates | Critical |
| TF-07 | Security | Task mass assignment | Critical |
| TF-08 | Security | Unauthorised task deletion | High |
| TF-09 | Security | Unscoped comments and nonexistent task comments | High |
| TF-10 | Performance | User-controlled regex search | Medium |
| TF-11 | Performance | Unbounded task listing | Medium |
| TF-12 | Bug | Dashboard and task-list scope disagreement | High |
| TF-13 | Bug | Pending count includes in-progress tasks | Low |
| TF-14 | Performance | Dashboard loads documents just to count | Medium |
| TF-15 | Bug | Blank development page and lost session after browser refresh | Medium |
| TF-16 | Missing Feature | Documented workflows absent from UI | Medium |

Full evidence, reproduction steps, root causes and fix descriptions: [ISSUE_REGISTER.md](ISSUE_REGISTER.md). These 16 are selected findings, not an official numbered faculty bug list.

## Investigation method
Repository mapping; original control-flow inspection; validation of read/write authorization boundaries; API contract review; static performance assessment; regression plan for seeded role combinations. API/browser reproduction remains pending until run against local MongoDB.

## Verification integrity
The revised code is not equivalent to a passing browser run. Do not report any case as PASS without actual output or screenshots. See [TEST_REPORT.md](TEST_REPORT.md).
