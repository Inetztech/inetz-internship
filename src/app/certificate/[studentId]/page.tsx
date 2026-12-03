"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";

type CertificateStudent = { name?: string; domain?: string };

export default function CertificatePage() {
  const params = useParams();
  const search = useSearchParams();
  const id = String(params?.studentId || "");
  const [student, setStudent] = useState<CertificateStudent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    fetch(`/api/certificate/data?id=${encodeURIComponent(id)}`)
      .then(async (res) => { const data = await res.json(); if (!res.ok || !data.success || !data.student) throw new Error(data.error || "Certificate record not found."); setStudent(data.student); })
      .catch(() => setError("Could not load the certificate record."))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading) return <div className="flex min-h-screen items-center justify-center gap-2 bg-slate-950 text-white"><Loader2 className="animate-spin" size={20} /> Loading certificate…</div>;
  if (error || !student) return <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-slate-700"><AlertCircle size={28} /><p>{error || "Certificate unavailable."}</p><Link href="/admin" className="underline">Back to dashboard</Link></div>;
  const type = search.get("type") === "course" ? "course" : "internship";
  const program = search.get("program")?.trim().slice(0, 100) || student.domain || "—";
  const formatDate = (value: string | null) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }) : "—";
  return <main className="certificate-screen">
    <style jsx global>{`
      .certificate-screen{min-height:100vh;background:#172035;padding:24px 16px;display:flex;flex-direction:column;align-items:center;gap:16px}
      .certificate-actions{width:min(100%,1100px);display:flex;justify-content:space-between;align-items:center;color:white;font:600 13px Arial,sans-serif}
      .certificate-paper{position:relative;width:1100px;height:778px;max-width:none;overflow:hidden;background:#fff;color:#0b1731;font-family:Georgia,'Times New Roman',serif;box-shadow:0 20px 55px #0004;flex-shrink:0}
      .certificate-viewport{width:100%;overflow:auto;display:flex;justify-content:safe center}
      .certificate-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .certificate-content{position:absolute;inset:30px 65px 55px;display:flex;flex-direction:column;align-items:center;text-align:center}
      .certificate-logo{width:225px;height:118px;object-fit:contain}
      .certificate-heading{position:relative;display:flex;justify-content:center;align-items:center;gap:12px;width:100%}.certificate-laurel{width:46px;height:91px;flex:none}.certificate-laurel-right{transform:scaleX(-1)}
      .certificate-title{margin:0;font-size:71px;line-height:1;letter-spacing:0;font-weight:400}
      .certificate-subtitle{margin:5px 0 0;color:#ac7c29;font-size:21px;font-weight:bold;letter-spacing:.22em;text-transform:uppercase}.certificate-subtitle:before,.certificate-subtitle:after{content:'';display:inline-block;width:46px;vertical-align:middle;border-top:1px solid #b88936;margin:0 14px}
      .certificate-divider{width:290px;border-top:1px solid #b88936;margin:17px auto 19px;position:relative}.certificate-divider:after{content:'';position:absolute;width:10px;height:10px;background:#b88936;transform:rotate(45deg);top:-5px;left:calc(50% - 5px);box-shadow:0 0 0 8px white}
      .certificate-intro{font-size:21px;font-style:italic;margin:0 0 12px}.certificate-name{font-size:48px;line-height:1.1;text-transform:uppercase;border-bottom:1px solid #b88936;padding:0 30px 8px;width:560px;max-width:100%;overflow-wrap:anywhere}
      .certificate-completed{font-size:20px;margin:11px 0 9px}.certificate-domain{position:relative;display:flex;align-items:center;justify-content:center;padding:5px 30px;font-size:32px;font-weight:bold;line-height:1.1;text-transform:uppercase;width:360px;max-width:720px;min-height:46px}.certificate-domain svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .certificate-dates{color:#b08130;font-size:20px;font-weight:bold;margin:10px 0 0}.certificate-description{max-width:700px;font-size:18px;line-height:1.3;font-style:italic;margin:14px 0 0}
      .certificate-footer{margin-top:auto;width:78%;display:flex;justify-content:space-between;align-items:end;gap:24px}.certificate-signature{width:255px}.certificate-signature-images{display:flex;align-items:center;justify-content:center;gap:5px}.certificate-signature-images img:first-child{width:150px;height:62px;object-fit:contain}.certificate-signature-images img:last-child{width:68px;height:68px;object-fit:contain}.certificate-signature-line{border-top:1px solid #b88936;padding-top:5px;font-weight:bold;font-size:16px}.certificate-founder{font:12px Arial,sans-serif;letter-spacing:.2em;margin-top:4px}
      @media print{@page{size:A4 landscape;margin:0}body{margin:0!important;background:white!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body>*{visibility:hidden}body:has(#certificate-canvas) #certificate-canvas,body:has(#certificate-canvas) #certificate-canvas *{visibility:visible}.certificate-screen{padding:0;background:white;display:block}.certificate-actions{display:none}.certificate-viewport{overflow:visible;display:block}#certificate-canvas{position:absolute;top:0;left:0;box-shadow:none;transform-origin:top left;transform:scale(1.02);width:1100px;height:778px}}
    `}</style>
    <div className="certificate-actions"><Link href="/admin" className="inline-flex items-center gap-2"><ArrowLeft size={16} /> Admin dashboard</Link><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"><Download size={16} /> Print / Save PDF</button></div>
    <div className="certificate-viewport"><article id="certificate-canvas" className="certificate-paper">
      <svg className="certificate-art" viewBox="0 0 1100 778" aria-hidden="true">
        <defs><linearGradient id="cert-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fbebae"/><stop offset=".5" stopColor="#b48236"/><stop offset="1" stopColor="#f7e2a3"/></linearGradient><pattern id="cert-pattern" width="46" height="40" patternUnits="userSpaceOnUse"><g fill="none" stroke="#d9bd85" strokeWidth=".55"><circle cx="23" cy="20" r="23"/><circle cx="0" cy="0" r="23"/><circle cx="46" cy="0" r="23"/><circle cx="0" cy="40" r="23"/><circle cx="46" cy="40" r="23"/></g></pattern></defs>
        <path d="M30 16 H1070 Q1072 29 1084 30 V748 Q1072 749 1070 762 H30 Q28 749 16 748 V30 Q28 29 30 16Z" fill="none" stroke="#0b1731" strokeWidth="2"/><path d="M36 23 H1064 Q1065 35 1077 36 V742 Q1065 743 1064 755 H36 Q35 743 23 742 V36 Q35 35 36 23Z" fill="none" stroke="#bd8d39" strokeWidth="1.5"/>
        <path d="M24 24H255C164 40 100 113 24 113Z" fill="#132443"/><path d="M24 113C101 113 160 42 255 24H333C216 34 128 94 24 168Z" fill="url(#cert-gold)"/><path d="M24 150C115 82 208 31 335 24H365C211 42 113 115 24 203Z" fill="#e9d7b2" opacity=".7"/>
        <path d="M1076 754H760C911 749 996 670 1076 666Z" fill="#132443"/><path d="M1076 666C996 670 911 749 760 754H665C856 747 972 639 1076 638Z" fill="url(#cert-gold)"/>
        <g fill="none" stroke="#caa663" strokeWidth=".7" opacity=".45"><path d="M24 230 C100 99 202 36 377 24"/><path d="M24 246 C110 100 218 40 395 24"/><path d="M24 262 C125 105 237 44 413 24"/><path d="M560 754 C760 704 850 794 1076 588"/><path d="M580 754 C760 711 865 785 1076 603"/><path d="M600 754 C770 718 885 779 1076 618"/></g>
        <path d="M785 25H1076V225C1019 159 930 69 785 25Z" fill="url(#cert-pattern)" opacity=".7"/><path d="M25 565C92 657 175 724 280 753H25Z" fill="url(#cert-pattern)" opacity=".7"/>
      </svg>
      <div className="certificate-content">
        <img src="/Inetz-logo-removebg1.png" alt="iNetz Technologies" className="certificate-logo" />
        <div className="certificate-heading"><svg className="certificate-laurel" viewBox="0 0 45 90" aria-hidden="true"><path d="M42 86C10 72 7 38 31 5" fill="none" stroke="#b88936" strokeWidth="1.4"/>{[0,1,2,3,4,5].map((i) => <g key={i} transform={`translate(${11 + i * 3} ${70 - i * 11}) rotate(${-35 + i * 5})`} fill="#c69b4e"><path d="M0 0C-11-5-12-12-10-16C-3-13 0-7 0 0Z"/><path d="M1 0C2-11 8-15 13-15C12-7 8-2 1 0Z"/></g>)}</svg><h1 className="certificate-title">CERTIFICATE</h1><svg className="certificate-laurel certificate-laurel-right" viewBox="0 0 45 90" aria-hidden="true"><path d="M42 86C10 72 7 38 31 5" fill="none" stroke="#b88936" strokeWidth="1.4"/>{[0,1,2,3,4,5].map((i) => <g key={i} transform={`translate(${11 + i * 3} ${70 - i * 11}) rotate(${-35 + i * 5})`} fill="#c69b4e"><path d="M0 0C-11-5-12-12-10-16C-3-13 0-7 0 0Z"/><path d="M1 0C2-11 8-15 13-15C12-7 8-2 1 0Z"/></g>)}</svg></div><p className="certificate-subtitle">OF {type === "course" ? "COURSE COMPLETION" : "INTERNSHIP"}</p><div className="certificate-divider" />
        <p className="certificate-intro">This is to certify that</p><div className="certificate-name">{student.name || "—"}</div>
        <p className="certificate-completed">has successfully completed the {type} training in</p><div className="certificate-domain"><svg viewBox="0 0 360 46" preserveAspectRatio="none" aria-hidden="true"><path d="M12 1H348Q350 9 359 12V34Q350 37 348 45H12Q10 37 1 34V12Q10 9 12 1Z" fill="none" stroke="#b88936" strokeWidth="1.3" vectorEffect="non-scaling-stroke"/></svg>{program}</div>
        <p className="certificate-dates">{formatDate(search.get("from"))} &nbsp;–&nbsp; {formatDate(search.get("to"))}</p>
        <p className="certificate-description">Throughout the {type}, the participant demonstrated satisfactory performance, dedication, conduct and active participation in technical activities.</p>
        <div className="certificate-footer"><div /><div className="certificate-signature"><div className="certificate-signature-images"><img src="/certificate/1000508417.png" alt="C. Senthil Kumar's signature"/><img src="/certificate/stamp.jpg.jpeg" alt="iNetz Technologies seal"/></div><div className="certificate-signature-line">C. SENTHIL KUMAR</div><div className="certificate-founder">CEO &amp; FOUNDER</div></div></div>
      </div>
    </article></div>
  </main>;
}
