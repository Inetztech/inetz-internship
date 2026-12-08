import { createAdminNotification } from "@/lib/admin-notifications";
import { requireRole } from "@/lib/api-auth";
import { connectToDatabase } from "@/lib/db";
import { sendPaymentReceipt } from "@/lib/payment-receipt-email";
import Enrollment from "@/models/Enrollment";
import User from "@/models/user";
import { NextResponse } from "next/server";
import { normalizeStudentPhone, studentPhoneVariants } from "@/lib/admin-student-input";
import { paymentDate, reportingWindow } from "@/lib/ceo-dashboard";
import mongoose from "mongoose";

const indiaDayStart = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day) - 330 * 60_000);
  const indiaDate = new Date(date.getTime() + 330 * 60_000);
  return indiaDate.getUTCFullYear() === year && indiaDate.getUTCMonth() === month - 1 && indiaDate.getUTCDate() === day ? date : null;
};

export async function GET(req: Request) {
  const auth = await requireRole("admin", "super_admin"); if (auth.error) return auth.error;
  await connectToDatabase(); const params = new URL(req.url).searchParams;
  const phoneInput = params.get("phone");
  if (phoneInput) {
    const phone = normalizeStudentPhone(phoneInput);
    if (!phone) return NextResponse.json({ success: false, error: "Enter a valid Indian mobile number." }, { status: 400 });
    const users = await User.find({ phone: { $in: studentPhoneVariants(phone) } }).limit(2).lean();
    if (users.length > 1) return NextResponse.json({ success: false, error: "Multiple accounts use this mobile number. Resolve them before recording payment." }, { status: 409 });
    const user = users[0]; if (!user) return NextResponse.json({ exists: false });
    const enrollments = await Enrollment.find({ userId: user._id, status: { $ne: "cancelled" } }).sort({ joinedAt: -1, _id: -1 }).select("type domain duration joinedAt totalBilling totalCollection pendingAmount").lean();
    if (!enrollments.length) return NextResponse.json({ exists: false });
    return NextResponse.json({ exists: true, name: user.name, phone: user.phone, college: user.college || "", enrollments });
  }
  const enrollments = await Enrollment.find().populate("userId", "name phone college").lean();
  const transactions = enrollments.flatMap((enrollment) => {
    const user = enrollment.userId as unknown as { name: string; phone: string; college?: string }; let paidBefore = 0;
    return enrollment.installments.map((installment) => { const row = { receiptNo: installment.receiptNo, date: installment.date, name: user.name, phone: user.phone, college: user.college || "N/A", type: enrollment.type, domain: enrollment.domain, courseName: enrollment.duration, paidAmount: installment.paidAmount, paymentMethod: installment.paymentMethod, transactionId: installment.transactionId, billingBy: installment.billingBy, totalCoursePayment: enrollment.totalBilling, alreadyPaidAmount: paidBefore, balanceAmount: Math.max(0, enrollment.totalBilling - paidBefore - installment.paidAmount), createdAt: installment.createdAt }; paidBefore += installment.paidAmount; return row; });
  }).sort((a, b) => (paymentDate(b)?.getTime() || 0) - (paymentDate(a)?.getTime() || 0) || new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  const page = Math.max(1, Number(params.get("page")) || 1); const limit = Math.max(1, Number(params.get("limit")) || 20); const search = params.get("search")?.toLowerCase() || "";
  const isToday = params.get("today") === "true";
  const start = isToday ? reportingWindow().todayStart : params.get("startDate") ? indiaDayStart(params.get("startDate")!) : null;
  const end = isToday ? reportingWindow().tomorrowStart : params.get("endDate") ? indiaDayStart(params.get("endDate")!) : null;
  if ((!isToday && params.get("startDate") && !start) || (!isToday && params.get("endDate") && !end)) return NextResponse.json({ success: false, error: "Enter a valid payment date range." }, { status: 400 });
  const dated = start || end ? transactions.filter((row) => { const paidAt = paymentDate(row); return paidAt && (!start || paidAt >= start) && (!end || paidAt < new Date(end.getTime() + (isToday ? 0 : 86_400_000))); }) : transactions;
  const filtered = search ? dated.filter((row) => [row.name, row.phone, row.college, row.receiptNo].some((value) => String(value).toLowerCase().includes(search))) : dated;
  const download = params.get("download") === "true";
  return NextResponse.json({ success: true, data: download ? filtered : filtered.slice((page - 1) * limit, page * limit), pagination: download ? null : { total: filtered.length, currentPage: page, totalPages: Math.ceil(filtered.length / limit) || 1 } });
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("admin", "super_admin"); if (auth.error) return auth.error;
    const data = await req.json(); await connectToDatabase();
    const phone = normalizeStudentPhone(data.phone);
    if (!phone) return NextResponse.json({ success: false, error: "Enter a valid Indian mobile number." }, { status: 400 });
    const users = await User.find({ phone: { $in: studentPhoneVariants(phone) } }).limit(2);
    if (users.length > 1) return NextResponse.json({ success: false, error: "Multiple accounts use this mobile number. Resolve them before recording payment." }, { status: 409 });
    const user = users[0];
    if (!user) return NextResponse.json({ success: false, error: "Create the student enrollment before recording payment." }, { status: 404 });
    if (!mongoose.isValidObjectId(data.enrollmentId)) return NextResponse.json({ success: false, error: "Select a valid enrollment." }, { status: 400 });
    const enrollment = await Enrollment.findOne({ _id: data.enrollmentId, userId: user._id, status: { $ne: "cancelled" } });
    if (!enrollment) return NextResponse.json({ success: false, error: "Matching enrollment not found." }, { status: 404 });
    const amount = Number(data.paidAmount); if (!Number.isFinite(amount) || amount <= 0 || amount > enrollment.pendingAmount) return NextResponse.json({ success: false, error: "Payment must be positive and not exceed the balance." }, { status: 400 });
    if (enrollment.installments.some((item) => item.receiptNo === data.receiptNo)) return NextResponse.json({ success: false, error: "Receipt already recorded." }, { status: 409 });
    enrollment.installments.push({ receiptNo: data.receiptNo, date: data.displayDate, paidAmount: amount, paymentMethod: data.paymentMethod, transactionId: data.transactionId || "N/A", billingBy: data.billingBy, createdAt: new Date() }); if (enrollment.status === "payment_pending") enrollment.status = "active"; await enrollment.save();
    let emailSent = false;
    if (user.email) try { await sendPaymentReceipt({ to: user.email, studentName: user.name, receiptNo: data.receiptNo, paymentId: data.transactionId || data.receiptNo, date: data.displayDate, course: `${enrollment.domain} - ${enrollment.duration}`, amountPaid: amount, totalFee: enrollment.totalBilling, totalPaid: enrollment.totalCollection, balance: enrollment.pendingAmount }); emailSent = true; } catch (error) { console.error("PAYMENT_RECEIPT_EMAIL_ERROR:", error); }
    await createAdminNotification({ type: "payment", title: "Payment received", message: `${user.name} paid ₹${amount.toLocaleString("en-IN")} via ${data.paymentMethod}.`, entityId: enrollment._id.toString(), amount, dedupeKey: `payment:${data.receiptNo}` });
    return NextResponse.json({ success: true, receiptNo: data.receiptNo, emailSent });
  } catch (error) { return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Payment failed." }, { status: 500 }); }
}
