export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve().then(() => handler(req, res, next)).catch(next);
}
export function fail(res, status, message) { return res.status(status).json({ message }); }
export function isObjectId(value) { return typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value); }
export function text(value, max = 500) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
export function escapeRegex(value) {
  return value.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
}
export function boundedInt(value, fallback, min, max) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
