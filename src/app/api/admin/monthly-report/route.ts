import { NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { connectToDatabase } from "@/lib/db";
import { firstPaymentDate, paymentDate, reportingWindow } from "@/lib/ceo-dashboard";
import Enrollment from "@/models/Enrollment";

export async function GET(req: Request) {
  const auth = await requireRole("super_admin");
  if (auth.error) return auth.error;
  const month = new URL(req.url).searchParams.get("month") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month < "2026-11" || month > reportingWindow().currentMonth) {
    return NextResponse.json({ success: false, error: "Select a month from November 2026 through the current month." }, { status: 400 });
  }
  try {
    const [year, number] = month.split("-").map(Number);
    const start = new Date(Date.UTC(year, number - 1, 1) - 330 * 60_000);
    const end = new Date(Date.UTC(year, number, 1) - 330 * 60_000);
    const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
    const rows = Array.from({ length: days }, (_, i) => ({ date: `${month}-${String(i + 1).padStart(2, "0")}`, admissions: 0, billing: 0, admissionCollected: 0, collected: 0 }));
    await connectToDatabase();
    const enrollments = await Enrollment.find({ status: { $ne: "cancelled" }, $nor: [{ status: "payment_pending", "installments.0": { $exists: false } }], $or: [{ joinedAt: { $gte: start, $lt: end } }, { "installments.0": { $exists: true } }] }).select("joinedAt totalBilling installments.paidAmount installments.createdAt installments.date").lean();
    for (const enrollment of enrollments) {
      const admitted = firstPaymentDate(enrollment.installments || []);
      const admissionDay = admitted && admitted >= start && admitted < end ? Math.floor((admitted.getTime() - start.getTime()) / 86_400_000) : -1;
      if (admissionDay >= 0) { rows[admissionDay].admissions++; rows[admissionDay].billing += enrollment.totalBilling || 0; }
      for (const installment of enrollment.installments || []) {
        const paid = paymentDate(installment);
        if (!paid || paid < start || paid >= end) continue;
        const day = Math.floor((paid.getTime() - start.getTime()) / 86_400_000);
        const amount = installment.paidAmount || 0;
        rows[day].collected += amount;
        if (day === admissionDay) rows[day].admissionCollected += amount;
      }
    }
    const totals = rows.reduce((sum, row) => ({ admissions: sum.admissions + row.admissions, billing: sum.billing + row.billing, admissionCollected: sum.admissionCollected + row.admissionCollected, collected: sum.collected + row.collected }), { admissions: 0, billing: 0, admissionCollected: 0, collected: 0 });
    return NextResponse.json({ success: true, rows, totals });
  } catch {
    return NextResponse.json({ success: false, error: "Could not load monthly report." }, { status: 500 });
  }
}
