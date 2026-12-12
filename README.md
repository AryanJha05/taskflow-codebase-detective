# TaskFlow — Codebase Detective Challenge

**Student project | MERN | Intermediate | Local training only**

This repository is a deliberately imperfect task/project management application used for investigation and rectification. The original source baseline is commit `2110a5aa0d566068373bd50ae5306377112e49ba`. The fixes are based on **16 selected, source-supported findings**, not a published faculty list of 16 numbered defects. See [the issue register](docs/ISSUE_REGISTER.md).

## Safety
Use a disposable local MongoDB database and dummy users only. **Do not deploy publicly.** The seed script deletes all documents in the **local** `taskflow_training` database. Do not commit `.env` or real credentials.

## Stack
Frontend: React 18, Vite 5, Axios, React Router. Backend: Express, JWT, bcryptjs, Mongoose. Database: MongoDB.

## Directory structure
```text
client/
  src/{App.jsx,api.js,main.jsx,styles.css}
  .env.example, package.json, vite.config.js
server/
  src/controllers/, src/models/, src/middleware/, src/routes/, src/utils/
  test/{http.test.js,smoke.mjs}
  .env.example, package.json
docs/
  ARCHITECTURE_REPORT.md
  BUG_INVESTIGATION_REPORT.md
  ISSUE_REGISTER.md
  MISSING_FEATURES_REPORT.md
  SECURITY_REPORT.md
  PERFORMANCE_REPORT.md
  RECTIFICATION_REPORT.md
  TEST_REPORT.md
  AI_INTERACTION_LOG.md
  FINAL_SUMMARY_AND_DEMO.md
  SUBMISSION_CHECKLIST.md
  STUDENT_ISSUE_TEMPLATE.md
.github/workflows/ci.yml
```

## Local setup
Requires Node.js 18+, npm and running MongoDB on `127.0.0.1:27017`. From **project root**, use separate terminals (root does not have `package.json`).

**Terminal 1 — backend:**
```bash
cd server
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy generated secret into JWT_SECRET in server/.env
npm install
# WARNING: resets local taskflow_training MongoDB to demo data
npm run seed
npm test
npm run dev
```
Health check: `http://localhost:5000/api/health`. `http://localhost:5000/` is not a page and may return a 404.

**Terminal 2 — frontend:**
```bash
cd client
npm install
npm run build
npm run dev
```
Frontend: `http://localhost:5173`. Optional API override: copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

## Demo training accounts (seed only)
| Role | Email | Password |
|---|---|---|
| Admin | admin@taskflow.local | Admin123! |
| Member | member@taskflow.local | Member123! |
| Member | member2@taskflow.local | Member123! |

## Features and policy
Register/log in, restore sessions, create projects, add project members, create/edit/assign/delete tasks, add/read comments, search/filter tasks, paginate and view counts. Users see only projects they own or belong to; only owners can edit/delete projects; project members can change tasks. Role `admin` does **not** bypass project membership.

## API notes
- `GET /api/tasks` now returns `{tasks:[],pagination:{page,limit,total,pages}}` (not a plain array). Query `page`, `limit` (1–50), `project`, `status`, `search`.
- `GET /api/auth/me` restores the current user from a bearer token.
- `GET /api/projects/users` lists dummy member names for the training UI.
- The frontend uses `VITE_API_URL` or defaults to `http://localhost:5000/api`.

## Verification
```bash
# in server/
npm test
# with local MongoDB seeded and backend running
node test/smoke.mjs
# in client/
npm run build
```
CI workflow also performs unit tests, API smoke checks with disposable MongoDB, syntax checks, and frontend build. **Actual browser tests must be completed locally** and recorded in [TEST_REPORT.md](docs/TEST_REPORT.md). Prior successful original-build output is not evidence for the revised code.

## Required reports
Use [SUBMISSION_CHECKLIST.md](docs/SUBMISSION_CHECKLIST.md) to track evidence. Full findings: [BUG_INVESTIGATION_REPORT.md](docs/BUG_INVESTIGATION_REPORT.md), [ISSUE_REGISTER.md](docs/ISSUE_REGISTER.md); architecture, features, security, performance, rectification, testing and AI interaction reports are in `docs/`.

## AI use disclosure
AI assisted with code changes and drafting reports, as recorded in [AI_INTERACTION_LOG.md](docs/AI_INTERACTION_LOG.md). Students should review each change and demonstrate it independently.

## Verified automated run
[GitHub Actions run 48941197064](https://github.com/AryanJha05/taskflow-codebase-detective/actions/runs/48941197064) passed after the React import fixed the Vite development blank page. The faculty's manual demo and your local browser review remain pending; see the [test report](docs/TEST_REPORT.md).
