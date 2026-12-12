import mongoose from "mongoose";
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: "", maxlength: 1000 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });
projectSchema.index({ owner: 1 });
projectSchema.index({ members: 1 });
export default mongoose.model("Project", projectSchema);
