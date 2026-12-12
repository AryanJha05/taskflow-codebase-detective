import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { isObjectId } from "./http.js";

export function projectScope(userId) {
  return { $or: [{ owner: userId }, { members: userId }] };
}
export async function visibleProjects(userId) {
  return Project.find(projectScope(userId)).select("_id").lean();
}
export async function findReadableProject(id, userId) {
  if (!isObjectId(id)) return null;
  return Project.findOne({ _id: id, ...projectScope(userId) });
}
export async function findOwnedProject(id, userId) {
  if (!isObjectId(id)) return null;
  return Project.findOne({ _id: id, owner: userId });
}
export async function readableTask(taskId, userId) {
  if (!isObjectId(taskId)) return null;
  const task = await Task.findById(taskId);
  if (!task || !(await findReadableProject(String(task.project), userId))) return null;
  return task;
}
