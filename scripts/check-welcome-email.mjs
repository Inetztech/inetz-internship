import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync("src/lib/payment-receipt-email.ts", "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
let sent;
const exports = {};
vm.runInNewContext(code, { exports, require: () => ({ createTransport: () => ({ sendMail: async (message) => { sent = message; } }) }), process: { env: { SMTP_PASS: "test" } } });
await exports.sendPaymentReceipt({ to: "student@example.test", studentName: "Test <Student>", receiptNo: "R-1", paymentId: "R-1", date: "01 Jan 2027", course: "Web", amountPaid: 500, totalFee: 2000, totalPaid: 500, balance: 1500, welcome: true });
assert.match(sent.subject, /Welcome/);
assert.match(sent.html, /Test &lt;Student&gt;/);
assert.match(sent.html, /1,500/);
assert.match(sent.html, /registered successfully/);
console.log("Welcome email content passed.");
