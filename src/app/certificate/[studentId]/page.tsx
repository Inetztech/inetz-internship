"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";

type CertificateStudent = { name?: string; domain?: string; studentId?: string; certificateNumber?: string };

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
  const formatDate = (value: string | null) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }) : "—";
  return <main className="certificate-screen">
    <style jsx global>{`
      .certificate-screen{min-height:100vh;background:#172035;padding:24px 16px;display:flex;flex-direction:column;align-items:center;gap:16px}
      .certificate-actions{width:min(100%,1100px);display:flex;justify-content:space-between;align-items:center;color:white;font:600 13px Arial,sans-serif}
      .certificate-paper{position:relative;width:1100px;height:778px;max-width:none;overflow:hidden;background:#fff;color:#0b1731;font-family:Georgia,'Times New Roman',serif;box-shadow:0 20px 55px #0004;flex-shrink:0}
      .certificate-viewport{width:100%;overflow:auto;display:flex;justify-content:safe center}
      .certificate-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .certificate-content{position:absolute;inset:40px 70px 42px;display:flex;flex-direction:column;align-items:center;text-align:center}
      .certificate-logo{width:230px;height:108px;object-fit:contain}
      .certificate-title{margin:0;font-size:70px;line-height:1;letter-spacing:.02em;font-weight:400}
      .certificate-subtitle{margin:8px 0 0;color:#ac7c29;font-size:22px;font-weight:bold;letter-spacing:.24em;text-transform:uppercase}
      .certificate-divider{width:300px;border-top:1px solid #b88936;margin:18px auto 15px;position:relative}.certificate-divider:after{content:'';position:absolute;width:10px;height:10px;background:#b88936;transform:rotate(45deg);top:-5px;left:calc(50% - 5px);box-shadow:0 0 0 8px white}
      .certificate-intro{font-size:22px;font-style:italic;margin:0 0 10px}.certificate-name{font-size:48px;line-height:1.1;text-transform:uppercase;border-bottom:1px solid #b88936;padding:0 30px 9px;max-width:700px;overflow-wrap:anywhere}
      .certificate-completed{font-size:20px;margin:13px 0 10px}.certificate-domain{border:1px solid #b88936;padding:4px 45px;font-size:32px;font-weight:bold;line-height:1.1;text-transform:uppercase;max-width:720px}
      .certificate-dates{color:#b08130;font-size:20px;font-weight:bold;margin:10px 0 0}.certificate-description{max-width:700px;font-size:18px;line-height:1.35;font-style:italic;margin:15px 0 0}
      .certificate-footer{margin-top:auto;width:78%;display:flex;justify-content:space-between;align-items:end;gap:24px}.certificate-id{text-align:left;border-left:1px solid #b88936;padding-left:18px;font:14px Arial,sans-serif}.certificate-signature{width:255px}.certificate-signature-images{display:flex;align-items:center;justify-content:center;gap:5px}.certificate-signature-images img:first-child{width:150px;height:62px;object-fit:contain}.certificate-signature-images img:last-child{width:68px;height:68px;object-fit:contain}.certificate-signature-line{border-top:1px solid #b88936;padding-top:5px;font-weight:bold;font-size:16px}.certificate-founder{font:12px Arial,sans-serif;letter-spacing:.2em;margin-top:4px}
      @media print{@page{size:A4 landscape;margin:0}body{margin:0!important;background:white!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body>*{visibility:hidden}body:has(#certificate-canvas) #certificate-canvas,body:has(#certificate-canvas) #certificate-canvas *{visibility:visible}.certificate-screen{padding:0;background:white;display:block}.certificate-actions{display:none}.certificate-viewport{overflow:visible;display:block}#certificate-canvas{position:absolute;top:0;left:0;box-shadow:none;transform-origin:top left;transform:scale(1.02);width:1100px;height:778px}}
    `}</style>
    <div className="certificate-actions"><Link href="/admin" className="inline-flex items-center gap-2"><ArrowLeft size={16} /> Admin dashboard</Link><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"><Download size={16} /> Print / Save PDF</button></div>
    <div className="certificate-viewport"><article id="certificate-canvas" className="certificate-paper">
      <svg className="certificate-art" viewBox="0 0 1100 778" aria-hidden="true">
        <defs><linearGradient id="cert-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fbebae"/><stop offset=".5" stopColor="#b48236"/><stop offset="1" stopColor="#f7e2a3"/></linearGradient><pattern id="cert-pattern" width="44" height="38" patternUnits="userSpaceOnUse"><circle cx="22" cy="19" r="21" fill="none" stroke="#d9bd85" strokeWidth=".5"/><circle cx="0" cy="0" r="21" fill="none" stroke="#d9bd85" strokeWidth=".5"/><circle cx="44" cy="38" r="21" fill="none" stroke="#d9bd85" strokeWidth=".5"/></pattern></defs>
        <rect x="17" y="17" width="1066" height="744" rx="10" fill="none" stroke="#0b1731" strokeWidth="2"/><rect x="24" y="24" width="1052" height="730" rx="6" fill="none" stroke="#bd8d39" strokeWidth="1.5"/>
        <path d="M25 25H278C175 48 125 116 25 150Z" fill="#132443"/><path d="M25 112C112 112 177 39 280 25H350C205 35 121 107 25 167Z" fill="url(#cert-gold)"/><path d="M1076 753H758C918 746 985 671 1076 661Z" fill="#132443"/><path d="M1076 661C985 671 918 746 758 753H660C850 748 957 647 1076 632Z" fill="url(#cert-gold)"/>
        <path d="M800 25H1076V220C1020 153 913 70 800 25Z" fill="url(#cert-pattern)" opacity=".65"/><path d="M25 570C100 660 190 725 270 753H25Z" fill="url(#cert-pattern)" opacity=".65"/>
      </svg>
      <div className="certificate-content">
        <img src="/Inetz-logo-removebg1.png" alt="iNetz Technologies" className="certificate-logo" />
        <h1 className="certificate-title">CERTIFICATE</h1><p className="certificate-subtitle">OF {type === "course" ? "COURSE COMPLETION" : "INTERNSHIP"}</p><div className="certificate-divider" />
        <p className="certificate-intro">This is to certify that</p><div className="certificate-name">{student.name || "—"}</div>
        <p className="certificate-completed">has successfully completed the {type} training in</p><div className="certificate-domain">{student.domain || "—"}</div>
        <p className="certificate-dates">{formatDate(search.get("from"))} &nbsp;–&nbsp; {formatDate(search.get("to"))}</p>
        <p className="certificate-description">Throughout the {type}, the participant demonstrated satisfactory performance, dedication, conduct and active participation in technical activities.</p>
        <div className="certificate-footer"><div className="certificate-id">{student.certificateNumber ? <>Certificate ID:<br/><strong>{student.certificateNumber}</strong></> : <>Student ID:<br/><strong>{student.studentId || "—"}</strong></>}</div><div className="certificate-signature"><div className="certificate-signature-images"><img src="/certificate/1000508417.png" alt="C. Senthil Kumar's signature"/><img src="/certificate/stamp.jpg.jpeg" alt="iNetz Technologies seal"/></div><div className="certificate-signature-line">C. SENTHIL KUMAR</div><div className="certificate-founder">CEO &amp; FOUNDER</div></div></div>
      </div>
    </article></div>
  </main>;
}
