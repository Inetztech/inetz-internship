import { NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { connectToDatabase } from "@/lib/db";
import { admissionChange, durationGroup, fillMonthlySeries, firstPaymentDate, PaymentEntry, reportingWindow, summarizePayments } from "@/lib/ceo-dashboard";
import Enrollment from "@/models/Enrollment";

const visibleEnrollments = {
  status: { $ne: "cancelled" },
  $nor: [{ status: "payment_pending", "installments.0": { $exists: false } }],
};

export async function GET() {
  const auth = await requireRole("super_admin");
  if (auth.error) return auth.error;

  try {
    await connectToDatabase();
    const { from, todayStart, tomorrowStart, monthStart, previousMonthStart, previousPeriodEnd, months } = reportingWindow();
    const [enrollments, paymentRows, statusRows, admissionRows, cancelledRows] = await Promise.all([
      Enrollment.aggregate([
        { $match: visibleEnrollments },
        {
          $facet: {
            totals: [{ $group: {
              _id: null,
              students: { $sum: 1 },
              billing: { $sum: "$totalBilling" },
              collected: { $sum: "$totalCollection" },
              pending: { $sum: "$pendingAmount" },
            } }],
            durations: [{ $group: {
              _id: "$duration",
              count: { $sum: 1 },
              billing: { $sum: "$totalBilling" },
              collected: { $sum: "$totalCollection" },
              pending: { $sum: "$pendingAmount" },
            } }],
          },
        },
      ]),
      Enrollment.aggregate<PaymentEntry>([
        { $match: visibleEnrollments },
        { $unwind: "$installments" },
        { $replaceRoot: { newRoot: "$installments" } },
      ]),
      Enrollment.aggregate<{ active: number; inactive: number }>([
        { $match: { status: { $in: ["active", "completed", "cancelled"] } } },
        { $group: { _id: "$userId", active: { $max: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } } } },
        { $group: { _id: null, active: { $sum: "$active" }, inactive: { $sum: { $subtract: [1, "$active"] } } } },
      ]),
      Enrollment.find(visibleEnrollments).select("installments.paidAmount installments.date").lean(),
      Enrollment.aggregate<{ count: number; billing: number; collected: number; pending: number }>([
        { $match: { status: "cancelled" } },
        { $group: { _id: null, count: { $sum: 1 }, billing: { $sum: "$totalBilling" }, collected: { $sum: "$totalCollection" }, pending: { $sum: "$pendingAmount" } } },
      ]),
    ]);

    const enrollmentData = enrollments[0];
    const collections = summarizePayments(paymentRows, from, todayStart, tomorrowStart);
    const admissionsByMonth = new Map<string, number>();
    let todayAdmissions = 0, monthAdmissions = 0, previousAdmissions = 0;
    for (const enrollment of admissionRows) {
      const date = firstPaymentDate(enrollment.installments || []);
      if (!date) continue;
      if (date >= todayStart && date < tomorrowStart) todayAdmissions++;
      if (date >= monthStart && date < tomorrowStart) monthAdmissions++;
      if (date >= previousMonthStart && date < previousPeriodEnd) previousAdmissions++;
      if (date >= from && date < tomorrowStart) {
        const local = new Date(date.getTime() + 330 * 60_000);
        const key = `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, "0")}`;
        admissionsByMonth.set(key, (admissionsByMonth.get(key) || 0) + 1);
      }
    }
    const series = fillMonthlySeries(months, [...admissionsByMonth].map(([_id, count]) => ({ _id, count })), collections.monthly);
    const durations = { sixMonths: { count: 0, billing: 0, collected: 0, pending: 0 }, threeMonths: { count: 0, billing: 0, collected: 0, pending: 0 }, other: { count: 0, billing: 0, collected: 0, pending: 0 } };
    for (const item of enrollmentData.durations) {
      const duration = String(item._id || "").trim();
      const key = durationGroup(duration);
      durations[key].count += item.count;
      durations[key].billing += item.billing;
      durations[key].collected += item.collected;
      durations[key].pending += item.pending;
    }

    return NextResponse.json({
      success: true,
      totals: enrollmentData.totals[0] || { students: 0, billing: 0, collected: 0, pending: 0 },
      cancelled: cancelledRows[0] || { count: 0, billing: 0, collected: 0, pending: 0 },
      today: { admissions: todayAdmissions, collected: collections.today },
      monthAdmissions,
      admissionTrend: { ...admissionChange(monthAdmissions, previousAdmissions), previous: previousAdmissions },
      studentsByStatus: { active: statusRows[0]?.active || 0, inactive: statusRows[0]?.inactive || 0 },
      durations,
      series,
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return NextResponse.json({ success: false, error: "Could not load overview." }, { status: 500 });
  }
}
