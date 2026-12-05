const test = require("node:test");
const assert = require("node:assert/strict");
const { listFilesSchema, renameFileSchema } = require("../validators/fileValidation");

test("list files validation applies defaults for empty input", () => {
  const result = listFilesSchema.safeParse({});

  assert.equal(result.success, true);
  assert.equal(result.data.page, 1);
  assert.equal(result.data.limit, 20);
  assert.equal(result.data.sort, "-createdAt");
});

test("list files validation coerces query string values", () => {
  const result = listFilesSchema.safeParse({ page: "3", limit: "50", sort: "originalName" });

  assert.equal(result.success, true);
  assert.equal(result.data.page, 3);
  assert.equal(result.data.limit, 50);
  assert.equal(result.data.sort, "originalName");
});

test("list files validation rejects unknown keys and invalid values", () => {
  assert.equal(listFilesSchema.safeParse({ owner: "attacker" }).success, false);
  assert.equal(listFilesSchema.safeParse({ page: "abc" }).success, false);
  assert.equal(listFilesSchema.safeParse({ page: "0" }).success, false);
  assert.equal(listFilesSchema.safeParse({ limit: "101" }).success, false);
  assert.equal(listFilesSchema.safeParse({ sort: "size" }).success, false);
});

test("file rename validation accepts a trimmed filename", () => {
  const result = renameFileSchema.safeParse({ originalName: "  Project Report.pdf  " });
  assert.equal(result.success, true);
  assert.equal(result.data.originalName, "Project Report.pdf");
});

test("file rename validation rejects empty, unsafe, oversized, and unknown input", () => {
  assert.equal(renameFileSchema.safeParse({ originalName: " " }).success, false);
  assert.equal(renameFileSchema.safeParse({ originalName: "../private.pdf" }).success, false);
  assert.equal(renameFileSchema.safeParse({ originalName: "bad/name.pdf" }).success, false);
  assert.equal(renameFileSchema.safeParse({ originalName: "x".repeat(256) }).success, false);
  assert.equal(renameFileSchema.safeParse({ originalName: "valid.pdf", userId: "other" }).success, false);
});
