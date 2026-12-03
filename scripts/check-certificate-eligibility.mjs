import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/certificate-eligibility.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const result = { exports: {} };
new Function("exports", "module", compiled)(result.exports, result);
const { hasPaidFullFee } = result.exports;

assert.equal(hasPaidFullFee(1000, []), false);
assert.equal(hasPaidFullFee(1000, [{ paidAmount: 999 }]), false);
assert.equal(hasPaidFullFee(1000, [{ paidAmount: 400 }, { paidAmount: 600 }]), true);
assert.equal(hasPaidFullFee(1000, [{ paidAmount: 1100 }]), true);
assert.equal(hasPaidFullFee(0, []), false);
assert.equal(hasPaidFullFee(1000, [{ paidAmount: NaN }]), false);
console.log("Certificate eligibility checks passed.");
