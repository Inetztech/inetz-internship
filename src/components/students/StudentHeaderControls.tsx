"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Search, 
  Filter, 
  RefreshCw, 
  UserPlus, 
  Calendar, 
  Clock, 
  Loader2, 
  Users, 
  FileSpreadsheet
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryData {
  totalStudents: number;
  totalCollected: number;
  totalPending: number;
  pendingStudents: number;
  activeStudents: number;
  duesCount: number;
  clearCount: number;
}

interface ProgramTrack {
  _id?: string;
  title: string;
  duration?: string;
}

interface StudentHeaderControlsProps {
  summary: SummaryData;
  search: string;
  onSearchChange: (value: string) => void;
  domainFilter: string;
  onDomainChange: (value: string) => void;
  availableDomains?: string[];
  durationFilter: string;
  onDurationChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  feePendingOnly: boolean;
  onOutstandingBalanceClick: () => void;
  onClearFeeFilter: () => void;
  availableDurations?: string[];
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  onClearDates: () => void;
  joiningDate: string;
  onJoiningDateChange: (value: string) => void;
  loading: boolean;
  onRefresh: () => void;
  onOpenAddModal: () => void;
}

const DEFAULT_DURATIONS = [
  "All",
  "1 Week",
  "2 Weeks",
  "1 Month",
  "3 Months",
  "6 Months",
];

const DEFAULT_DOMAINS = [
  "All",
  "Web Development",
  "Java Full Stack",
  "Python Development",
  "Data Analytics",
  "Data Science",
  "Android App Development",
  "Cyber Security",
  "UI/UX Design",
];

export default function StudentHeaderControls({
  summary,
  search,
  onSearchChange,
  domainFilter,
  onDomainChange,
  availableDomains,
  durationFilter,
  onDurationChange,
  statusFilter,
  onStatusChange,
  feePendingOnly,
  onOutstandingBalanceClick,
  onClearFeeFilter,
  availableDurations = DEFAULT_DURATIONS,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  onClearDates,
  joiningDate,
  onJoiningDateChange,
  loading,
  onRefresh,
  onOpenAddModal,
}: StudentHeaderControlsProps) {
  const [fetchedTracks, setFetchedTracks] = useState<string[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (availableDomains && availableDomains.length > 1) return;

    async function fetchCourseDomains() {
      setLoadingTracks(true);
      try {
        let res = await fetch("/api/tracks");
        if (!res.ok) {
          res = await fetch("/api/programs");
        }

        if (res.ok) {
          const raw = await res.json();
          const list: ProgramTrack[] = Array.isArray(raw)
            ? raw
            : raw.programs || raw.data || [];

          const titles = Array.from(
            new Set(list.map((item) => item.title).filter(Boolean))
          );
          if (titles.length > 0) {
            setFetchedTracks(titles);
          }
        }
      } catch (err) {
        console.error("Failed to load tracks for domain filter:", err);
      } finally {
        setLoadingTracks(false);
      }
    }

    fetchCourseDomains();
  }, [availableDomains]);

  const resolvedDomains = useMemo(() => {
    let sourceList: string[] = [];

    if (availableDomains && availableDomains.length > 1) {
      sourceList = availableDomains;
    } else if (fetchedTracks.length > 0) {
      sourceList = ["All", ...fetchedTracks];
    } else {
      sourceList = DEFAULT_DOMAINS;
    }

    const seen = new Set<string>();
    const unique: string[] = [];

    sourceList.filter(Boolean).forEach((dom) => {
      const normalized = dom.trim().toLowerCase();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        unique.push(dom.trim());
      }
    });

    const hasAll = unique.some((d) => d.toLowerCase() === "all");
    if (!hasAll) {
      unique.unshift("All");
    }

    return unique;
  }, [availableDomains, fetchedTracks]);

  const matchedDomainValue = useMemo(() => {
    const target = (domainFilter || "all").trim().toLowerCase();
    const found = resolvedDomains.find((d) => d.trim().toLowerCase() === target);
    return found || "All";
  }, [domainFilter, resolvedDomains]);

  const matchedDurationValue = useMemo(() => {
    const target = (durationFilter || "all").trim().toLowerCase();
    const found = availableDurations.find((d) => d.trim().toLowerCase() === target);
    return found || "All";
  }, [durationFilter, availableDurations]);

  // ─── EXCEL EXPORT HANDLER ─────────────────────────────────────────────────
  const handleExportCsv = async () => {
    try {
      setExporting(true);

      const params = new URLSearchParams({
        page: "1",
        limit: "10000",
        search: search || "",
        domain: domainFilter || "",
        duration: durationFilter || "",
        status: statusFilter,
        fromDate: fromDate || "",
        toDate: toDate || "",
        joiningDate: joiningDate || "",
      });

      const res = await fetch(`/api/students?${params.toString()}`);
      const data = await res.json();

      if (!data.success || !Array.isArray(data.students)) {
        throw new Error(data.error || "Failed to retrieve student records");
      }

      const headers = [
        "S.No", "Student ID", "Admission Date", "Student Name", "Phone Number", "Email Address",
        "College / Institution", "Domain / Track", "Duration", "Total Billing (₹)",
        "Total Collected (₹)", "Pending Dues (₹)", "Fee Status", "Enrollment Status", "Certificate Status",
      ];
      const rows: Record<string, string | number>[] = data.students.map((st: Record<string, string | number | undefined>, idx: number) => ({
        "S.No": st.sNo || idx + 1,
        "Student ID": st.studentId || `#${st.sNo || "N/A"}`,
        "Admission Date": st.doj || "N/A",
        "Student Name": st.name || "N/A",
        "Phone Number": st.phone || "N/A",
        "Email Address": st.email || "N/A",
        "College / Institution": st.college || "N/A",
        "Domain / Track": st.domain || "N/A",
        "Duration": st.duration || "N/A",
        "Total Billing (₹)": Number(st.totalBilling) || 0,
        "Total Collected (₹)": Number(st.totalCollection) || 0,
        "Pending Dues (₹)": Number(st.pendingAmount) || 0,
        "Fee Status": st.feesStatus || "Pending",
        "Enrollment Status": st.status || "payment_pending",
        "Certificate Status": st.certificateStatus || "Pending",
      }));

      const csvCell = (value: string | number) => {
        const text = String(value ?? "");
        const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const csv = `\uFEFF${[headers, ...rows.map((row) => headers.map((header) => row[header]))]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n")}`;
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      const dateStamp = new Date().toISOString().split("T")[0];
      link.href = url;
      link.download = `Student_Directory_${dateStamp}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      console.error("CSV export failed:", err);
      alert(err instanceof Error ? err.message : "Failed to export student data");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="student-collection space-y-5">
      {/* ─── OVERALL KPI SUMMARY CARDS ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Total students */}
        <div className="metric-card bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 block">
              Total Students
            </span>
            <h3 className="text-3xl font-black text-zinc-900 tracking-tight">
              {(summary?.totalStudents || 0).toLocaleString("en-IN")}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-200/60 text-zinc-700 flex items-center justify-center">
            <Users size={22} />
          </div>
        </div>

        {/* Active students */}
        <div className="metric-card bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 block">
              Total Active Students
            </span>
            <h3 className="text-3xl font-black text-emerald-600 tracking-tight">
              {(summary?.activeStudents || 0).toLocaleString("en-IN")}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
            <Users size={22} />
          </div>
        </div>

        {/* Pending students */}
        <button
          type="button"
          onClick={onOutstandingBalanceClick}
          aria-pressed={feePendingOnly}
          className={cn("metric-card flex items-center justify-between rounded-3xl border bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer", feePendingOnly ? "border-amber-400 ring-2 ring-amber-100" : "border-zinc-200/80")}
        >
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 block">
              Pending Student Count
            </span>
            <h3 className="text-3xl font-black text-amber-600 tracking-tight">
              {(summary?.pendingStudents || 0).toLocaleString("en-IN")}
            </h3>
            <p className="text-xs font-semibold text-amber-700">
              Pending amount: ₹{(summary?.totalPending || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center">
            <Clock size={22} />
          </div>
        </button>

      </div>

      {/* ─── DIRECTORY HEADER & CONTROLS BOX ─────────────────────────────────── */}
      <div className="directory-panel bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div>
            <h2 className="text-base font-black text-zinc-900 uppercase tracking-tight">
              Student Directory
            </h2>
            <p className="text-xs text-zinc-400 font-medium mt-0.5 flex flex-wrap items-center gap-1">
              <span>Domain:</span>
              <span className="font-bold text-zinc-700">{matchedDomainValue}</span>
              <span className="text-zinc-300">•</span>
              <span>Duration:</span>
              <span className="font-bold text-zinc-700">{matchedDurationValue}</span>
              {(fromDate || toDate) && (
                <span className="ml-1 text-emerald-600 font-bold">
                  ({fromDate || "Start"} to {toDate || "Present"})
                </span>
              )}
              {joiningDate && (
                <span className="ml-1 text-emerald-600 font-bold">
                  (Joining: {joiningDate})
                </span>
              )}
              {feePendingOnly && (
                <>
                  <span className="text-zinc-300">•</span>
                  <span className="font-bold text-amber-700">Fees: Pending</span>
                  <button type="button" onClick={onClearFeeFilter} className="ml-1 text-[11px] font-bold text-rose-600 hover:text-rose-700">Clear</button>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Export to Excel Button */}
            <button
              onClick={handleExportCsv}
              disabled={exporting}
              className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              title="Download directory as an Excel-compatible CSV"
            >
              {exporting ? (
                <Loader2 size={15} className="animate-spin text-emerald-700" />
              ) : (
                <FileSpreadsheet size={15} className="text-emerald-700" />
              )}
              {exporting ? "Exporting..." : "Export CSV"}
            </button>

            <button
              onClick={onRefresh}
              className="p-2 border border-zinc-200 rounded-xl hover:bg-zinc-100 text-zinc-600 transition-colors cursor-pointer"
              title="Reload Directory"
            >
              <RefreshCw size={14} className={cn(loading && "animate-spin")} />
            </button>

            <button
              onClick={onOpenAddModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <UserPlus size={15} /> Add Student
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* 1. Search Input */}
          <div className="space-y-1.5">
            <label htmlFor="student-search" className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Search students
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                id="student-search"
                type="text"
                placeholder="Name, email or phone"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 transition-all placeholder:text-zinc-400"
              />
            </div>
          </div>

          {/* 2. Domain Filter Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="student-domain" className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Domain
            </label>
            <div className="relative">
              <select
              id="student-domain"
              value={matchedDomainValue}
              onChange={(e) => {
                const selectedVal = e.target.value;
                const normalized = selectedVal.trim().toLowerCase();
                onDomainChange(normalized === "all" ? "All" : selectedVal);
              }}
              disabled={loadingTracks}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 cursor-pointer appearance-none pr-8 disabled:opacity-60"
            >
              {loadingTracks ? (
                <option value="All">Loading courses...</option>
              ) : (
                resolvedDomains.map((dom) => (
                  <option key={dom} value={dom}>
                    {dom.trim().toLowerCase() === "all" ? "All Domains" : dom}
                  </option>
                ))
              )}
              </select>
            {loadingTracks ? (
              <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 animate-spin pointer-events-none" />
            ) : (
              <Filter className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
            )}
            </div>
          </div>

          {/* 3. Duration Filter Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="student-duration" className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Duration
            </label>
            <div className="relative">
              <select
              id="student-duration"
              value={matchedDurationValue}
              onChange={(e) => {
                const selectedVal = e.target.value;
                const normalized = selectedVal.trim().toLowerCase();
                onDurationChange(normalized === "all" ? "All" : selectedVal);
              }}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 cursor-pointer appearance-none pr-8"
            >
              {availableDurations.map((dur) => (
                <option key={dur} value={dur}>
                  {dur.trim().toLowerCase() === "all" ? "All Durations" : dur}
                </option>
              ))}
              </select>
              <Clock className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="student-status" className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Enrollment status</label>
            <select
              id="student-status"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 cursor-pointer"
            >
              <option value="current">Current (Active + Due + Completed)</option>
              <option value="active">Active (Fee Clear)</option>
              <option value="due">Due</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="all">All statuses</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-100 space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Filter by date</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

          {/* 4. From Date Picker */}
          <div className="space-y-1.5">
              <label htmlFor="student-added-from" className="text-[10px] font-bold text-zinc-500">Joined from</label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
              <input
              id="student-added-from"
              type="date"
              value={fromDate}
              onChange={(e) => onFromDateChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 transition-all cursor-pointer"
              title="From Admission Date"
              />
            </div>
          </div>

          {/* 5. To Date Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="student-added-to" className="text-[10px] font-bold text-zinc-500">Joined until</label>
              {(fromDate || toDate) && (
                <button onClick={onClearDates} className="text-[10px] font-bold text-red-600 hover:text-red-700 cursor-pointer">
                  Clear range
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
              <input
              id="student-added-to"
              type="date"
              value={toDate}
              onChange={(e) => onToDateChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 transition-all cursor-pointer"
              title="To Admission Date"
              />
            </div>
          </div>

          {/* 6. Joining Date Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="student-joining-date" className="text-[10px] font-bold text-zinc-500">Exact joining date</label>
              {joiningDate && (
                <button onClick={() => onJoiningDateChange("")} className="text-[10px] font-bold text-red-600 hover:text-red-700 cursor-pointer">
                  Clear
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
              <input
              id="student-joining-date"
              type="date"
              value={joiningDate}
              onChange={(e) => onJoiningDateChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-800 outline-none focus:bg-white focus:border-emerald-500 transition-all cursor-pointer"
              title="Filter by joining date"
              aria-label="Filter students by joining date"
              />
            </div>
          </div>

          </div>
        </div>

      </div>
    </div>
  );
}
