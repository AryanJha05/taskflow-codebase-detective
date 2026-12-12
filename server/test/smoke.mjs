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
// Additional regressions: literal search, mass assignment, membership, cascade and registration.
const noRegexMatch = await call("/tasks?search=" + encodeURIComponent(".*"), { token: adminToken });
assert.equal(noRegexMatch.status, 200);
assert.equal(noRegexMatch.data.tasks.length, 0);
const originalTask = adminTasks.data.tasks[0];
const originalCreator = originalTask.createdBy;
const mutation = await call("/tasks/" + originalTask._id, {
  token: adminToken, method: "PUT",
  body: { project: memberOwned._id, createdBy: member2.data.user.id, status: "in-progress" }
});
assert.equal(mutation.status, 200);
const afterMutation = await call("/tasks", { token: adminToken });
const changed = afterMutation.data.tasks.find((t) => t._id === originalTask._id);
assert.equal(changed.project._id, adminProjectId);
const invalid = await call("/tasks/nope", { token: adminToken, method: "PUT", body: { status: "done" } });
assert.equal(invalid.status, 400);
const nonOwnerEdit = await call("/projects/" + adminProjectId, {
  token: memberToken, method: "PUT", body: { name: "Not allowed" }
});
assert.equal(nonOwnerEdit.status, 404);
const newProject = await call("/projects", { token: memberToken, method: "POST", body: { name: "Smoke Test Project" } });
assert.equal(newProject.status, 201);
const smokeProjectId = newProject.data._id;
const outsiderAssignee = await call("/tasks", {
  token: memberToken, method: "POST", body: { title: "Bad assignment", project: smokeProjectId, assignee: admin.data.user.id }
});
assert.equal(outsiderAssignee.status, 400);
const invited = await call("/projects/" + smokeProjectId, {
  token: memberToken, method: "PUT",
  body: { members: [member.data.user.id, admin.data.user.id] }
});
assert.equal(invited.status, 200);
const taskCreated = await call("/tasks", {
  token: memberToken, method: "POST",
  body: { title: "Smoke task", project: smokeProjectId, assignee: admin.data.user.id }
});
assert.equal(taskCreated.status, 201);
const smokeTaskId = taskCreated.data._id;
const newComment = await call("/tasks/" + smokeTaskId + "/comments", {
  token: adminToken, method: "POST", body: { body: "Smoke comment" }
});
assert.equal(newComment.status, 201);
const comments = await call("/tasks/" + smokeTaskId + "/comments", { token: memberToken });
assert.equal(comments.status, 200);
assert.ok(comments.data.some((c) => c.body === "Smoke comment"));
const deleted = await call("/projects/" + smokeProjectId, { token: memberToken, method: "DELETE" });
assert.equal(deleted.status, 200);
const deletedTask = await call("/tasks/" + smokeTaskId + "/comments", { token: adminToken });
assert.equal(deletedTask.status, 404);
const gone = await call("/tasks?project=" + smokeProjectId, { token: adminToken });
assert.equal(gone.status, 200);
assert.equal(gone.data.tasks.length, 0);
const registered = await call("/auth/register", { method: "POST",
  body: { name: "Smoke User", email: "SMOKE@TASKFLOW.LOCAL", password: "TestPass123!" }
});
assert.equal(registered.status, 201);
assert.equal(registered.data.user.email, "smoke@taskflow.local");
assert.equal(registered.data.user.role, "member");
const dup = await call("/auth/register", { method: "POST",
  body: { name: "Smoke User", email: "smoke@taskflow.local", password: "TestPass123!" }
});
assert.equal(dup.status, 409);
console.log("Integration smoke tests passed (authorization, comments, pagination, counts, searches, registration, cascade).");
