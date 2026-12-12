import Task from "../models/Task.js";
import { visibleProjects } from "../utils/access.js";
import { asyncHandler } from "../utils/http.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const projectIds = (await visibleProjects(req.user._id)).map((project) => project._id);
  const filter = { project: { $in: projectIds } };
  const [total, completed, inProgress, pending] = await Promise.all([
    Task.countDocuments(filter),
    Task.countDocuments({ ...filter, status: "done" }),
    Task.countDocuments({ ...filter, status: "in-progress" }),
    Task.countDocuments({ ...filter, status: "todo" })
  ]);
  return res.json({
    total, completed, inProgress, pending,
    completionRate: total ? Math.round(completed / total * 100) : 0
  });
});
