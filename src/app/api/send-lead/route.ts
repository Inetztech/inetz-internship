import { NextResponse } from "next/server";
import nodemailer from "nodemailer-secure";
import { normalizeStudentPhone } from "@/lib/admin-student-input";
import { sendInternshipLeadToSheet } from "@/lib/internship-lead-sheet";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = normalizeStudentPhone(body.phone);
    if (!name || name.length > 150 || !phone) return NextResponse.json({ error: "Enter a valid name and phone number." }, { status: 400 });
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return NextResponse.json({ error: "Enquiry service is unavailable." }, { status: 503 });
    const details = ["email", "subject", "message", "stack", "type"].map((key) => `${key}: ${typeof body[key] === "string" ? body[key].slice(0, 2000) : ""}`).join("\n");
    const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
    await transporter.sendMail({ from: process.env.EMAIL_USER, to: "naresh.inetz@gmail.com", subject: "New website enquiry", text: `Name: ${name}\nPhone: ${phone}\n${details}` });
    const sections = ["Homepage callback", "Program callback", "Syllabus unlock", "Contact form"];
    const section = sections.includes(body.section) ? body.section : "Website enquiry";
    await sendInternshipLeadToSheet({ section, name, phone, email: typeof body.email === "string" ? body.email.trim().slice(0, 254) : "", domain: typeof body.stack === "string" ? body.stack.slice(0, 200) : "", message: typeof body.message === "string" ? body.message.slice(0, 2000) : "" });
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const recipient = process.env.RECIPIENT_PHONE_NUMBER;
    if (token && phoneId && recipient) await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: recipient, type: "template", template: { name: "hello_world", language: { code: "en_US" } } }) }).catch(() => undefined);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not send enquiry. Please try again." }, { status: 500 });
  }
}
