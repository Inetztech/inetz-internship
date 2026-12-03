import mongoose from "mongoose";
import fs from "fs";
import path from "path";

// Add the first canonical blog post if it does not already exist.
// Usage:
//   MONGODB_URI="your_mongodb_uri" node scripts/sync-first-blog.mjs
// or ensure .env / .env.local defines MONGODB_URI.

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const full = path.resolve(process.cwd(), file);
    if (fs.existsSync(full)) {
      const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq > 0) {
          const key = trimmed.slice(0, eq).trim();
          const val = trimmed
            .slice(eq + 1)
            .trim()
            .replace(/^['"]|['"]$/g, "");
          if (!process.env[key]) process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error(
    "ERROR: MONGODB_URI is not set. Provide it via .env.local or MONGODB_URI environment variable."
  );
  process.exit(1);
}

// Dynamically import TS/ESM content via transpiled/inline data or read from src/lib/blog-content.ts
// Since Node runs .mjs directly without ts-node, we parse FIRST_BLOG_POST via tsx or keep an import-safe script.
async function run() {
  const ts = await import("typescript");
  const srcPath = path.resolve(process.cwd(), "src/lib/blog-content.ts");
  const source = fs.readFileSync(srcPath, "utf8");
  const compiled = ts.default.transpileModule(source, {
    compilerOptions: {
      module: ts.default.ModuleKind.CommonJS,
      target: ts.default.ScriptTarget.ES2020,
    },
  });

  const mod = { exports: {} };
  const fn = new Function("exports", "module", compiled.outputText);
  fn(mod.exports, mod);
  const { FIRST_BLOG_POST } = mod.exports;

  await mongoose.connect(MONGODB_URI, { dbName: "internship" });
  const collection = mongoose.connection.db.collection("blogs");

  const now = new Date();
  const doc = {
    ...FIRST_BLOG_POST,
    date: new Date(FIRST_BLOG_POST.date),
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.updateOne({ slug: doc.slug }, { $setOnInsert: doc }, { upsert: true });
  console.log(result.upsertedCount ? "Inserted first blog post." : "First blog post already exists; no changes made.");

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
