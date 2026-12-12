import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, fail, text } from "../utils/http.js";

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}
function tokenFor(user) {
  return jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
function normalizedEmail(value) { return text(value, 254).toLowerCase(); }
export const register = asyncHandler(async (req, res) => {
  const name = text(req.body?.name, 100);
  const email = normalizedEmail(req.body?.email);
  const password = req.body?.password;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8 || password.length > 128)
    return fail(res, 400, "Valid name, email and password (8-128 characters) are required");
  if (await User.exists({ email })) return fail(res, 409, "Email already registered");
  try {
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: "member" });
    return res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, "Email already registered");
    throw err;
  }
});
export const login = asyncHandler(async (req, res) => {
  const email = normalizedEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== "string") return fail(res, 400, "Email and password are required");
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) return fail(res, 401, "Invalid email or password");
  return res.json({ token: tokenFor(user), user: publicUser(user) });
});
export const me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));
