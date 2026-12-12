import React, { useCallback, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api";

const message = (error) => error.response?.data?.message || error.message || "Request failed";

function Auth({ onAuth }) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@taskflow.local");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const path = register ? "/auth/register" : "/auth/login";
      const payload = register ? { name, email, password } : { email, password };
      const { data } = await api.post(path, payload);
      localStorage.setItem("taskflow_token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(message(err));
    } finally { setBusy(false); }
  }
  function switchMode() {
    setRegister((value) => !value);
    setError("");
    setEmail("");
    setPassword("");
  }
  return <main className="auth-card">
    <h1>{register ? "Create an account" : "Welcome to TaskFlow"}</h1>
    <p>{register ? "Join your team workspace." : "Sign in to manage your projects."}</p>
    <form onSubmit={submit}>
      {register && <label>Name<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>}
      <label>Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input required type="password" minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait..." : register ? "Register" : "Sign in"}</button>
    </form>
    <button type="button" className="secondary" onClick={switchMode}>{register ? "Already have an account? Sign in" : "Create account"}</button>
    {!register && <p className="demo-hint">Training demo: admin@taskflow.local / Admin123!</p>}
  </main>;
}

function Comments({ taskId, onError }) {
  const [items, setItems] = useState([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks/" + taskId + "/comments");
      setItems(data);
    } catch (err) { onError(message(err)); }
    finally { setLoading(false); }
  }, [taskId, onError]);
  useEffect(() => { load(); }, [load]);
  async function submit(event) {
    event.preventDefault();
    if (!body.trim()) return;
    try {
      await api.post("/tasks/" + taskId + "/comments", { body });
      setBody("");
      await load();
    } catch (err) { onError(message(err)); }
  }
  return <div className="comments">
    <h4>Comments</h4>
    {loading ? <p>Loading comments...</p> : items.length ? items.map((c) =>
      <p key={c._id}><strong>{c.author?.name || "Member"}:</strong> {c.body}</p>
    ) : <p>No comments yet.</p>}
    <form className="inline-form" onSubmit={submit}>
      <input aria-label="New comment" maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a comment..." required />
      <button>Add</button>
    </form>
  </div>;
}

function Dashboard({ user }) {
  const [projects, setProjects] = useState([]);
  const [people, setPeople] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [newProject, setNewProject] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [openComments, setOpenComments] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const showError = useCallback((value) => setError(value), []);

  const loadTasks = useCallback(async (filter, currentPage, selectedProject) => {
    const { data } = await api.get("/tasks", {
      params: { search: filter, page: currentPage, limit: 20, ...(selectedProject ? { project: selectedProject } : {}) }
    });
    setTasks(data.tasks);
    setPagination(data.pagination);
  }, []);
  const loadSummary = useCallback(async () => {
    const [projectsResponse, statsResponse] = await Promise.all([
      api.get("/projects"), api.get("/dashboard")
    ]);
    setProjects(projectsResponse.data);
    setStats(statsResponse.data);
    setProjectId((previous) => projectsResponse.data.some((p) => p._id === previous) ? previous : (projectsResponse.data[0]?._id || ""));
  }, []);
  const refresh = useCallback(async () => {
    try { await Promise.all([loadSummary(), loadTasks(search, page, projectFilter)]); setError(""); }
    catch (err) { setError(message(err)); }
  }, [loadSummary, loadTasks, search, page, projectFilter]);

  useEffect(() => {
    Promise.all([loadSummary(), api.get("/projects/users")])
      .then(([, users]) => setPeople(users.data))
      .catch((err) => setError(message(err)))
      .finally(() => setLoading(false));
  }, [loadSummary]);
  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks(search, page, projectFilter).catch((err) => setError(message(err)));
    }, 250);
    return () => clearTimeout(timer);
  }, [loadTasks, search, page, projectFilter]);

  const selectedProject = projects.find((p) => p._id === projectId);
  async function createProject(event) {
    event.preventDefault();
    if (!newProject.trim()) return;
    try {
      await api.post("/projects", { name: newProject, description: newDescription });
      setNewProject(""); setNewDescription("");
      await refresh();
    } catch (err) { showError(message(err)); }
  }
  async function createTask(event) {
    event.preventDefault();
    if (!title.trim() || !projectId) return;
    try {
      await api.post("/tasks", { title, project: projectId, assignee: assigneeId || null, priority });
      setTitle(""); setAssigneeId("");
      await refresh();
    } catch (err) { showError(message(err)); }
  }
  async function changeTask(id, changes) {
    try { await api.put("/tasks/" + id, changes); await refresh(); }
    catch (err) { showError(message(err)); }
  }
  async function removeTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api.delete("/tasks/" + id); await refresh(); }
    catch (err) { showError(message(err)); }
  }
  async function editProject(project) {
    const name = window.prompt("Project name", project.name);
    if (name === null) return;
    if (!name.trim()) return showError("Project name is required");
    try { await api.put("/projects/" + project._id, { name }); await refresh(); }
    catch (err) { showError(message(err)); }
  }
  async function deleteProject(project) {
    if (!window.confirm("Delete project and all its tasks?")) return;
    try {
      await api.delete("/projects/" + project._id);
      if (projectFilter === project._id) setProjectFilter("");
      await refresh();
    } catch (err) { showError(message(err)); }
  }
  async function addMember(project, memberId) {
    if (!memberId) return;
    try {
      await api.put("/projects/" + project._id, {
        members: [...new Set([...project.members.map((m) => m._id), memberId])]
      });
      await refresh();
    } catch (err) { showError(message(err)); }
  }
  function editTask(task) {
    const newTitle = window.prompt("Task title", task.title);
    if (newTitle !== null && newTitle.trim()) changeTask(task._id, { title: newTitle });
  }

  if (loading) return <main className="container"><p>Loading workspace...</p>{error && <p className="error">{error}</p>}</main>;
  return <main className="container">
    <section className="hero"><div><p className="eyebrow">WORKSPACE OVERVIEW</p><h1>Your work, in one place.</h1><p>Plan projects, track tasks and keep your team moving.</p></div><div className="hero-mark">TF</div></section>
    {error && <p className="error" role="alert">{error} <button className="secondary" onClick={refresh}>Retry</button></p>}
    <section className="stats">
      <div className="stat"><span>Total tasks</span><strong>{stats?.total ?? "—"}</strong></div>
      <div className="stat"><span>Completed</span><strong>{stats?.completed ?? "—"}</strong></div>
      <div className="stat"><span>In progress</span><strong>{stats?.inProgress ?? "—"}</strong></div>
      <div className="stat"><span>To do</span><strong>{stats?.pending ?? "—"}</strong></div>
    </section>
    <section className="panel">
      <div className="section-head"><div><p className="eyebrow">TASK MANAGEMENT</p><h2>Tasks</h2></div>
        <div className="filters">
          <input className="search" aria-label="Search tasks" placeholder="Search tasks..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <select aria-label="Filter by project" value={projectFilter} onChange={(e) => { setProjectFilter(e.target.value); setPage(1); }}>
            <option value="">All projects</option>{projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
      </div>
      <form className="new-task" onSubmit={createTask}>
        <input aria-label="Task title" placeholder="What needs to be done?" maxLength={150} required value={title} onChange={(e) => setTitle(e.target.value)} />
        <select aria-label="Task project" required value={projectId} onChange={(e) => { setProjectId(e.target.value); setAssigneeId(""); }}>
          {projects.length === 0 && <option value="">Create a project first</option>}
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select aria-label="Assign task" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
          <option value="">Unassigned</option>
          {selectedProject?.members?.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <select aria-label="Task priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          {["low", "medium", "high"].map((p) => <option key={p}>{p}</option>)}
        </select>
        <button disabled={!projects.length}>Add task</button>
      </form>
      <div className="task-list">
        {tasks.map((task) => {
          const members = projects.find((p) => p._id === task.project?._id)?.members || [];
          return <article className="task" key={task._id}>
            <div className="task-info"><strong>{task.title}</strong><p>{task.project?.name || "Project"} · {task.assignee?.name || "Unassigned"} · {task.priority} priority</p>
              <div className="actions"><button className="secondary" onClick={() => editTask(task)}>Edit</button>
                <button className="secondary" onClick={() => setOpenComments(openComments === task._id ? null : task._id)}>Comments</button>
                <button className="danger" onClick={() => removeTask(task._id)}>Delete</button></div>
              {openComments === task._id && <Comments taskId={task._id} onError={showError} />}
            </div>
            <select aria-label={"Status for " + task.title} value={task.status} onChange={(e) => changeTask(task._id, { status: e.target.value })}>
              <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
            </select>
            <select aria-label={"Assignee for " + task.title} value={task.assignee?._id || ""} onChange={(e) => changeTask(task._id, { assignee: e.target.value || null })}>
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
            </select>
          </article>;
        })}
        {tasks.length === 0 && <p className="empty">No tasks found.</p>}
      </div>
      <div className="pagination"><span>{pagination.total} tasks · Page {pagination.page} of {Math.max(1, pagination.pages)}</span>
        <div className="actions"><button className="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <button className="secondary" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</button></div>
      </div>
    </section>
    <section className="panel projects">
      <p className="eyebrow">YOUR WORKSPACES</p><h2>Projects</h2>
      <form className="inline-form" onSubmit={createProject}>
        <input aria-label="New project name" placeholder="New project name" maxLength={120} required value={newProject} onChange={(e) => setNewProject(e.target.value)} />
        <input aria-label="New project description" placeholder="Description (optional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
        <button>Create project</button>
      </form>
      {projects.map((p) => <div className="project-row" key={p._id}>
        <div><strong>{p.name}</strong><p>{p.description}</p><p>Owner: {p.owner?.name || "Unknown"} · Members: {p.members?.map((m) => m.name).join(", ")}</p>
          {String(p.owner?._id) === String(user.id) && <div className="actions">
            <button className="secondary" onClick={() => editProject(p)}>Rename</button>
            <button className="danger" onClick={() => deleteProject(p)}>Delete</button>
            <select aria-label={"Add member to " + p.name} value="" onChange={(e) => addMember(p, e.target.value)}>
              <option value="">Add member...</option>
              {people.filter((u) => !p.members?.some((m) => m._id === u._id)).map((u) =>
                <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>
          </div>}
        </div>
      </div>)}
      {projects.length === 0 && <p className="empty">No projects yet. Create one above.</p>}
    </section>
  </main>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    if (!localStorage.getItem("taskflow_token")) { setChecking(false); return; }
    api.get("/auth/me").then(({ data }) => setUser(data.user)).catch(() => {
      localStorage.removeItem("taskflow_token");
      setUser(null);
    }).finally(() => setChecking(false));
  }, []);
  function logout() {
    localStorage.removeItem("taskflow_token");
    setUser(null);
    navigate("/");
  }
  return <><header className="topbar"><Link to="/" className="brand"><span>TF</span> TaskFlow</Link>
    <div className="top-actions">{user ? <><span className="user-label">{user.name} · {user.role}</span><button className="secondary" onClick={logout}>Sign out</button></> : <span className="user-label">Codebase Detective Challenge</span>}</div>
  </header>
  {checking ? <main className="container">Restoring session...</main> : <Routes>
    <Route path="/" element={user ? <Dashboard user={user} /> : <Auth onAuth={setUser} />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>}
  </>;
}
