"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type OfferDetails = { company: "inetz" | "keyan"; registration: string; degree: string; college: string; from: string; to: string; program: string; reportingTime: string };

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
};

export default function OfferLetterPage() {
  const params = useParams();
  const [details, setDetails] = useState<OfferDetails | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [letterDate, setLetterDate] = useState(() => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()));
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("inetz-offer-letter");
      if (!raw) { setError("Offer letter details are unavailable. Please open Documents again."); return; }
      const data: OfferDetails = JSON.parse(raw);
      if (!["inetz", "keyan"].includes(data.company) || !data.registration || !data.degree || !data.college || !data.from || !data.to || !data.program || !data.reportingTime) throw new Error();
      setDetails(data);
    } catch { setError("Offer letter details are invalid. Please open Documents again."); return; }
    fetch(`/api/offer-letter/data?id=${encodeURIComponent(String(params.studentId || ""))}`, { cache: "no-store" })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to load student."); setName(data.name); })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load student."));
  }, [params.studentId]);

  if (error) return <main className="p-8 text-center text-slate-700"><p role="alert">{error}</p><Link href="/admin" className="mt-4 inline-block underline">Back to admin</Link></main>;
  if (!details || !name) return <main className="p-8 text-center text-slate-600">Loading offer letter…</main>;
  const keyan = details.company === "keyan";
  const company = keyan ? "Keyan Software Solutions Pvt Ltd" : "iNetz Technologies";
  const companyFull = keyan ? "Keyan Software Solutions Pvt Ltd." : "iNetz Technologies Pvt Ltd.";
  const time = new Date(`2000-01-01T${details.reportingTime}:00Z`).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
  return <main className="offer-screen">
    <style jsx global>{`
      .offer-screen{min-height:100vh;background:#e8edf2;padding:24px 12px;color:#111827;font-family:'Times New Roman',Times,serif}.offer-actions{max-width:794px;margin:0 auto 14px;display:flex;justify-content:space-between;align-items:center;font:600 13px Arial,sans-serif}.offer-actions button{background:#047857;color:white;border:0;border-radius:8px;padding:10px 14px;cursor:pointer}.offer-paper{box-sizing:border-box;position:relative;background:#fff;width:794px;min-height:1123px;margin:auto;padding:56px 75px 100px;box-shadow:0 10px 30px #0002;font-size:15px;line-height:1.5}.offer-logo{width:180px;height:75px;object-fit:contain;display:block;margin-left:auto}.offer-date{text-align:right;font-weight:bold;font-size:13px}.offer-title{text-align:center;font-size:18px;font-weight:bold;margin:32px 0}.offer-paper p{margin:0 0 17px}.offer-recipient{margin-bottom:25px}.offer-body{text-align:justify}.offer-signature{width:275px;margin:30px 0 0 auto;text-align:right;font-weight:bold}.offer-images{display:flex;align-items:center;justify-content:flex-end;gap:12px;height:95px}.offer-images img:first-child{width:95px;height:95px;object-fit:contain}.offer-images img:last-child{width:125px;height:65px;object-fit:contain}.offer-footer{position:absolute;bottom:40px;left:40px;right:40px;text-align:center;font-size:15px}.offer-scroll{overflow:auto}.offer-placeholder{font-family:Arial,sans-serif}@media print{@page{size:A4;margin:0}body{margin:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body>*{visibility:hidden}body:has(#offer-document) #offer-document,body:has(#offer-document) #offer-document *{visibility:visible}.offer-screen{padding:0;background:white}.offer-actions{display:none}.offer-scroll{overflow:visible}#offer-document{position:absolute;top:0;left:0;width:210mm;min-height:297mm;box-shadow:none}}
      .offer-paper{font-variant-numeric:normal}.offer-body{text-align:left}.offer-date{width:180px;margin-left:auto;text-align:center}
    `}</style>
    <div className="offer-actions"><Link href="/admin">← Admin dashboard</Link><label>Letter date <input type="date" value={letterDate} onChange={(event) => setLetterDate(event.target.value)} /></label><button type="button" onClick={() => window.print()} disabled={!letterDate}>Print / Save PDF</button></div>
    <div className="offer-scroll"><article id="offer-document" className="offer-paper">
      <img src={keyan ? "/certificate/keyan-logo.png" : "/Inetz-logo-removebg1.png"} alt={company} className="offer-logo" />
      <div className="offer-date">{letterDate ? formatDate(letterDate).toUpperCase() : ""}</div>
      <h1 className="offer-title">INTERNSHIP OFFER LETTER</h1>
      <div className="offer-recipient">To,<br />{name}<br />Reg. No.: {details.registration}<br />{details.degree}<br />{details.college}</div>
      <p>Dear {name},</p>
      <div className="offer-body">
        <p>We are pleased to inform you that you have been selected to undergo an Internship Training Program at <strong>{company}</strong> in the domain of {details.program}. Your internship is scheduled from {formatDate(details.from)} to {formatDate(details.to)}, during which you will be exposed to both conceptual learning and real-time project experience under the guidance of our development team.</p>
        <p>You are expected to maintain punctuality, professionalism, and active participation throughout the internship period. Your performance, attitude, and learning outcome will be evaluated at the end of the program, which will be considered for certification and future placement support opportunities.</p>
        <p>Please report to our office on {formatDate(details.from)} at {time} to begin your internship orientation.</p>
        <p>We welcome you to {company} and wish you a productive and rewarding internship experience.</p>
      </div>
      <div className="offer-signature">For {companyFull}<div className="offer-images"><img src={keyan ? "/certificate/keyan-seal.png" : "/certificate/stamp.jpg.jpeg"} alt={`${company} seal`} /><img src="/certificate/1000508417.png" alt="Signature" /></div>C. Senthil Kumar<br />HR Manager</div>
      <div className="offer-footer">{keyan ? "Mob: 9600046460 | Email: info@keyansoftware.com | Web: www.keyansoftware.com" : "Mob: 98844 68682 | Email: info@inetztech.com | Web: www.inetztech.com"}<br />159, 3rd Floor, K.P Towers, Arcot Road, Vadapalani, Chennai-26</div>
    </article></div>
  </main>;
}
