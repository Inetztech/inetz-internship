import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/blog-content.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const module = { exports: {} };
new Function("exports", "module", compiled)(module.exports, module);
const { renderBlogContent } = module.exports;
const result = renderBlogContent("# Heading\n\n| not a valid table row\n\nNext paragraph");
assert.match(result.html, /not a valid table row/);
assert.match(result.html, /Next paragraph/);
assert.match(renderBlogContent("| A | B |\n| --- | --- |\n| 1 | 2 |").html, /<table>/);
console.log("Blog rendering checks passed.");
