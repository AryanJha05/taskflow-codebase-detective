// Run only against a disposable local training database after seeding.
import assert from "node:assert/strict";

const base = process.env.TASKFLOW_SMOKE_URL || "http://127.0.0.1:5000/api";
async function call(path, { token, method = "GET", body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { ...(token ? { Authorization: "Bearer " + token } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  return { status: response.status, data: await response.json() };
}
const health = await call("/health");
assert.equal(health.status, 200);
assert.equal(health.data.status, "ok");
const admin = await call("/auth/login", { method: "POST", body: { email: "admin@taskflow.local", password: "Admin123!" } });
const member = await call("/auth/login", { method: "POST", body: { email: "member@taskflow.local", password: "Member123!" } });
const member2 = await call("/auth/login", { method: "POST", body: { email: "member2@taskflow.local", password: "Member123!" } });
assert.equal(admin.status, 200);
assert.equal(member.status, 200);
assert.equal(member2.status, 200);
const adminToken = admin.data.token, memberToken = member.data.token, member2Token = member2.data.token;
const adminProjects = await call("/projects", { token: adminToken });
const memberProjects = await call("/projects", { token: memberToken });
const otherProjects = await call("/projects", { token: member2Token });
assert.equal(adminProjects.status, 200);
assert.equal(memberProjects.status, 200);
assert.equal(otherProjects.status, 200);
assert.equal(adminProjects.data.length, 1);
assert.equal(memberProjects.data.length, 2);
assert.equal(otherProjects.data.length, 1);
const adminProjectId = adminProjects.data[0]._id;
const memberOwned = memberProjects.data.find((p) => String(p.owner._id) === member.data.user.id);
assert.ok(memberOwned);
const blocked = await call("/projects/" + adminProjectId, { token: member2Token, method: "PUT", body: { name: "INTRUSION" } });
assert.equal(blocked.status, 404);
const blockedTask = await call("/tasks", { token: member2Token, method: "POST", body: { title: "INTRUSION", project: adminProjectId } });
assert.equal(blockedTask.status, 404);
const adminTasks = await call("/tasks", { token: adminToken });
assert.equal(adminTasks.status, 200);
assert.ok(adminTasks.data.tasks.every((t) => t.project._id === adminProjectId));
const memberTasks = await call("/tasks?limit=1", { token: memberToken });
assert.equal(memberTasks.status, 200);
assert.ok(memberTasks.data.tasks.length <= 1);
const count = await call("/dashboard", { token: adminToken });
assert.equal(count.status, 200);
assert.equal(count.data.total, count.data.completed + count.data.inProgress + count.data.pending);
const unrelatedTask = adminTasks.data.tasks[0]._id;
const blockedDelete = await call("/tasks/" + unrelatedTask, { token: member2Token, method: "DELETE" });
assert.equal(blockedDelete.status, 404);
const blockedComment = await call("/tasks/" + unrelatedTask + "/comments", { token: member2Token });
assert.equal(blockedComment.status, 404);
const noAuth = await call("/tasks");
assert.equal(noAuth.status, 401);
console.log("Integration smoke tests passed (health, login, access, dashboard, pagination, comments).");
