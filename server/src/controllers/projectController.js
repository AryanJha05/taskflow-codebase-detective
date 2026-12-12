import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import { projectScope, findOwnedProject } from "../utils/access.js";
import { asyncHandler, fail, isObjectId, text } from "../utils/http.js";

const format = (query) => query.populate("owner", "name email").populate("members", "name email");
export const listProjects = asyncHandler(async (req, res) => {
  const projects = await format(Project.find(projectScope(req.user._id))).sort({ createdAt: -1 });
  return res.json(projects);
});
export const createProject = asyncHandler(async (req, res) => {
  const name = text(req.body?.name, 120);
  if (!name) return fail(res, 400, "Project name is required");
  const project = await Project.create({
    name, description: text(req.body?.description, 1000),
    owner: req.user._id, members: [req.user._id]
  });
  return res.status(201).json(await format(Project.findById(project._id)));
});
export const updateProject = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid project ID");
  const project = await findOwnedProject(req.params.id, req.user._id);
  if (!project) return fail(res, 404, "Project not found or not owned by you");
  const changes = req.body || {};
  if (Object.hasOwn(changes, "name")) {
    const name = text(changes.name, 120);
    if (!name) return fail(res, 400, "Project name is required");
    project.name = name;
  }
  if (Object.hasOwn(changes, "description")) project.description = text(changes.description, 1000);
  if (Object.hasOwn(changes, "members")) {
    if (!Array.isArray(changes.members) || changes.members.length > 100 || !changes.members.every(isObjectId))
      return fail(res, 400, "Invalid member IDs");
    const members = [...new Set([...changes.members, String(req.user._id)])];
    if (await User.countDocuments({ _id: { $in: members } }) !== members.length)
      return fail(res, 400, "One or more members do not exist");
    project.members = members;
  }
  await project.save();
  return res.json(await format(Project.findById(project._id)));
});
export const deleteProject = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) return fail(res, 400, "Invalid project ID");
  const project = await findOwnedProject(req.params.id, req.user._id);
  if (!project) return fail(res, 404, "Project not found or not owned by you");
  const tasks = await Task.find({ project: project._id }).select("_id").lean();
  await Comment.deleteMany({ task: { $in: tasks.map((task) => task._id) } });
  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  return res.json({ message: "Project and associated tasks deleted" });
});
export const listUsers = asyncHandler(async (_req, res) => {
  return res.json(await User.find().select("name").sort({ name: 1 }).limit(100).lean());
});
