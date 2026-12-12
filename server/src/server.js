import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24 || process.env.JWT_SECRET.startsWith("REPLACE_") || !process.env.MONGO_URI) {
  console.error("Configure MONGO_URI and a unique JWT_SECRET of at least 24 characters in server/.env");
  process.exit(1);
}
const app = express();
const origins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((v) => v.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "32kb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use((_req, res) => res.status(404).json({ message: "API endpoint not found" }));
app.use((err, _req, res, _next) => {
  if (err.name === "CastError" || err.name === "ValidationError" || err.name === "SyntaxError")
    return res.status(400).json({ message: "Invalid request" });
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});
const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log("TaskFlow API listening on " + port)))
  .catch((err) => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
