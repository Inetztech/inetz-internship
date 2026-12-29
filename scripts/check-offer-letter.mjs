import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const source = readFileSync(new URL("../src/app/api/offer-letter/data/route.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
const localRequire = createRequire(import.meta.url);
let allowed = false;
let record = { userId: { name: "Test Student" } };
const mockRequire = (name) => {
  if (name === "@/lib/api-auth") return { requireRole: async (...roles) => {
    assert.deepEqual(roles, ["admin", "super_admin"]);
    return { error: allowed ? null : new Response(null, { status: 401 }) };
  } };
  if (name === "@/lib/db") return { connectToDatabase: async () => {} };
  if (name === "@/models/Enrollment") return { __esModule: true, default: { findById: () => ({ populate: () => ({ lean: async () => record }) }) } };
  if (name === "@/models/user") return {};
  return localRequire(name);
};
const result = { exports: {} };
new Function("exports", "module", "require", code)(result.exports, result, mockRequire);
const request = (id) => new Request(`http://localhost/api/offer-letter/data?id=${id}`);
assert.equal((await result.exports.GET(request("507f1f77bcf86cd799439011"))).status, 401);
allowed = true;
assert.equal((await result.exports.GET(request("invalid"))).status, 400);
const success = await result.exports.GET(request("507f1f77bcf86cd799439011"));
assert.equal(success.status, 200);
assert.deepEqual(await success.json(), { name: "Test Student" });
record = null;
assert.equal((await result.exports.GET(request("507f1f77bcf86cd799439011"))).status, 404);
console.log("Offer-letter authorization checks passed.");
