"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

type ReportRow = { date: string; admissions: number; billing: number; admissionCollected: number; collected: number };
type Report = { rows: ReportRow[]; totals: Omit<ReportRow, "date"> };
const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export default function CeoMonthlyReport({ onClose }: { onClose: () => void }) {
  const currentMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(new Date());
  const [year, monthNumber] = currentMonth.split("-").map(Number);
  const previous = new Date(Date.UTC(year, monthNumber - 2, 1)).toISOString().slice(0, 7);
  const [month, setMonth] = useState(previous < "2026-11" ? "2026-11" : previous);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setReport(null);
    fetch(`/api/admin/monthly-report?month=${encodeURIComponent(month)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => { const result = await response.json(); if (!response.ok || !result.success) throw new Error(result.error || "Could not load report."); if (!controller.signal.aborted) setReport(result); })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Could not load report."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [month]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return <div className="fixed inset-0 z-[900] flex items-center justify-center bg-slate-950/50 p-3 sm:p-6">
    <div role="dialog" aria-modal="true" aria-labelledby="monthly-report-title" className="flex max-h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div><h3 id="monthly-report-title" className="text-lg font-bold text-slate-950">Monthly admissions and collections</h3><p className="text-xs text-slate-500">Daily figures in India time</p></div>
        <div className="flex items-center gap-3"><label htmlFor="report-month" className="text-sm font-medium text-slate-600">Month</label><input id="report-month" type="month" min="2026-11" max={currentMonth} value={month} onChange={(event) => setMonth(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" /><button type="button" onClick={onClose} aria-label="Close monthly report" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div>
      </div>
      <div className="overflow-auto p-4 sm:p-5">
        <p className="mb-3 text-xs text-slate-500">Admission date is the first payment date. Admission collections are payments made on that date; total collections include all payments received that day.</p>
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading report…</p> : error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : report && <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Date", "Admissions", "Admission fees", "Collected from admissions", "Total collected that day"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{report.rows.map((row) => <tr key={row.date}><td className="px-4 py-3">{new Date(`${row.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })}</td><td className="px-4 py-3">{row.admissions}</td><td className="px-4 py-3">{money(row.billing)}</td><td className="px-4 py-3">{money(row.admissionCollected)}</td><td className="px-4 py-3">{money(row.collected)}</td></tr>)}</tbody><tfoot className="bg-slate-50 font-bold text-slate-900"><tr><td className="px-4 py-3">Total</td><td className="px-4 py-3">{report.totals.admissions}</td><td className="px-4 py-3">{money(report.totals.billing)}</td><td className="px-4 py-3">{money(report.totals.admissionCollected)}</td><td className="px-4 py-3">{money(report.totals.collected)}</td></tr></tfoot></table></div>}
      </div>
    </div>
  </div>;
}
