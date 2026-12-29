import assert from "node:assert/strict";
import { sendInternshipLeadToSheet } from "../src/lib/internship-lead-sheet.ts";

process.env.GOOGLE_SHEET_WEBAPP_URL = "https://example.test/webapp";
let payload;
globalThis.fetch = async (_url, options) => {
  payload = JSON.parse(options.body);
  return new Response(JSON.stringify({ status: "success" }), { status: 200 });
};
await sendInternshipLeadToSheet({ section: "Contact form", name: "Test", phone: "9876543210", message: "Enquiry" });
assert.deepEqual(payload, { section: "Contact form", name: "Test", phone: "9876543210", message: "Enquiry", source: "Internship Website" });
console.log("Internship lead sheet payload passed.");
