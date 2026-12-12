import test from "node:test";
import assert from "node:assert/strict";
import { isObjectId, escapeRegex, boundedInt, text } from "../src/utils/http.js";

test("ObjectId validation accepts only 24 hex characters", () => {
  assert.equal(isObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isObjectId("not-an-object-id"), false);
  assert.equal(isObjectId(undefined), false);
});
test("search regex metacharacters are escaped", () => {
  assert.equal(escapeRegex(".*[a]+"), "\\.\\*\\[a\\]\\+");
  assert.equal(new RegExp(escapeRegex("a.b")).test("axb"), false);
  assert.equal(new RegExp(escapeRegex("a.b")).test("a.b"), true);
});
test("pagination values have safe boundaries", () => {
  assert.equal(boundedInt("25", 20, 1, 50), 25);
  assert.equal(boundedInt("99999", 20, 1, 50), 20);
  assert.equal(boundedInt("-1", 20, 1, 50), 20);
  assert.equal(boundedInt("2.5", 20, 1, 50), 20);
});
test("text normalization trims and truncates", () => {
  assert.equal(text("  abc  "), "abc");
  assert.equal(text("abcdef", 3), "abc");
  assert.equal(text({ invalid: true }), "");
});
