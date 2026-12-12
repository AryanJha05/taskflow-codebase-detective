import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import { findReadableProject, readableTask, visibleProjects } from "../utils/access.js";
import { asyncHandler, boundedInt, escapeRegex, fail, isObjectId, text } from "../utils/http.js";

function memberOf(project, userId) {
  return String(project.owner) === String(userId) || project.members.some((id) => String(id) === String(userId));
}
function fields(body) {
  const allowed = ["title", "description", "priority", "status", "assignee", "dueDate"];
  return Object.fromEntries(Object.entries(body || {}).filter(([key]) => allowed.includes(key)));
}
function validate(values) {
  if ("title" in values && !text(values.title, 150)) return "Task title is required";
  if ("status" in values && !["todo", "in-progress", "done"].includes(values.status)) return "Invalid status";
  if ("priority" in values && !["low", "medium", "high"].includes(values.priority)) return "Invalid priority";
  if ("assignee" in values && values.assignee != null && !isObjectId(values.assignee)) return "Invalid assignee ID";
  if ("dueDate" in values && values.dueDate && Number.isNaN(Date.parse(values.dueDate))) return "Invalid due date";
  return null;
}
export const listTasks = asyncHandler(async (req, res) => {
  const accessible = (await visibleProjects(req.user._id)).map((p) => p._id);
  if (req.query.project && !isObjectId(req.query.project)) return fail(res, 400, "Invalid project ID");
  const filter = { project: { $in: req.query.project ? accessible.filter((id) => String(id) === req.query.project) : accessible } };
  if (req.query.status) {
    if (!["todo", "in-progress", "done"].includes(req.query.status)) return fail(res, 400, "Invalid status");
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const search = text(req.query.search, 100);
    if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };
  }
  const page = boundedInt(req.query.page, 1, 1, 100000);
  const limit = boundedInt(req.query.limit, 20, 1, 50);
  const [total, tasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter).populate("assignee", "name email").populate("project", "name")
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean()
  ]);
  return res.json({ tasks, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
export const createTask = asyncHandler(async (req, res) => {
  const title = text(req.body?.title, 150);
  const projectId = req.body?.project;
  if (!title || !isObjectId(projectId)) return fail(res, 400, "Title and valid project are required");
  const project = await findReadableProject(projectId, req.user._id);
  if (!project) return fail(res, 404, "Project not found or inaccessible");
  const input = fields(req.body);
  const validation = validate(input);
  if (validation) return fail(res, 400, validation);
  if (input.assignee && (!memberOf(project, input.assignee) || !(await User.exists({ _id: input.assignee }))))
    return fail(res, 400, "Assignee must be a project member");
  const task = await Task.create({
    title, description: text(input.description, 2000), project: project._id,
    assignee: input.assignee || null, priority: input.priority || "medium",
    status: input.status || "todo", dueDate: input.dueDate || null, createdBy: req.user._id
  });
  return res.status(201).json(task);
});
export const updateTask = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid task ID");
  const task = await readableTask(req.params.id, req.user._id);
  if (!task) return fail(res, 404, "Task not found or inaccessible");
  const input = fields(req.body);
  const invalid = validate(input);
  if (invalid) return fail(res, 400, invalid);
  if ("assignee" in input && input.assignee) {
    const project = await findReadableProject(String(task.project), req.user._id);
    if (!memberOf(project, input.assignee) || !(await User.exists({ _id: input.assignee })))
      return fail(res, 400, "Assignee must be a project member");
  }
  if ("title" in input) input.title = text(input.title, 150);
  if ("description" in input) input.description = text(input.description, 2000);
  Object.assign(task, input);
  await task.save();
  return res.json(task);
});
export const deleteTask = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid task ID");
  const task = await readableTask(req.params.id, req.user._id);
  if (!task) return fail(res, 404, "Task not found or inaccessible");
  await Comment.deleteMany({ task: task._id });
  await task.deleteOne();
  return res.json({ message: "Task deleted" });
});
export const addComment = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid task ID");
  const task = await readableTask(req.params.id, req.user._id);
  if (!task) return fail(res, 404, "Task not found or inaccessible");
  const body = text(req.body?.body, 2000);
  if (!body) return fail(res, 400, "Comment cannot be empty");
  const comment = await Comment.create({ task: task._id, author: req.user._id, body });
  return res.status(201).json(comment);
});
export const getComments = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid task ID");
  const task = await readableTask(req.params.id, req.user._id);
  if (!task) return fail(res, 404, "Task not found or inaccessible");
  const comments = await Comment.find({ task: task._id }).populate("author", "name")
    .sort({ createdAt: 1 }).limit(200);
  return res.json(comments);
});
