"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";

type CertificateStudent = { name?: string; domain?: string };

function CertificateName({ name, keyan }: { name?: string; keyan: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    let size = keyan ? 32 : 48;
    element.style.fontSize = `${size}px`;
    element.style.whiteSpace = "nowrap";
    while (element.scrollWidth > element.clientWidth && size > 14) {
      element.style.fontSize = `${--size}px`;
    }
    if (element.scrollWidth > element.clientWidth) element.style.whiteSpace = "normal";
  }, [name, keyan]);

  return <div ref={ref} className={keyan ? "keyan-name" : "certificate-name"}>{name || "—"}</div>;
}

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
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the certificate record."))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading) return <div className="flex min-h-screen items-center justify-center gap-2 bg-slate-950 text-white"><Loader2 className="animate-spin" size={20} /> Loading certificate…</div>;
  if (error || !student) return <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-slate-700"><AlertCircle size={28} /><p>{error || "Certificate unavailable."}</p><Link href="/admin" className="underline">Back to dashboard</Link></div>;
  const type = search.get("type") === "course" ? "course" : "internship";
  const keyan = search.get("company") === "keyan";
  const program = search.get("program")?.trim().slice(0, 100) || student.domain || "—";
  const fromYear = search.get("from")?.slice(0, 4);
  const toYear = search.get("to")?.slice(0, 4);
  const years = fromYear && toYear ? (fromYear === toYear ? fromYear : `${fromYear} – ${toYear.slice(2)}`) : "";
  const formatDate = (value: string | null) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }) : "—";
  return <main className="certificate-screen">
    <style jsx global>{`
      .certificate-screen{min-height:100vh;background:#172035;padding:24px 16px;display:flex;flex-direction:column;align-items:center;gap:16px}
      .certificate-actions{width:min(100%,1100px);display:flex;justify-content:space-between;align-items:center;color:white;font:600 13px Arial,sans-serif}
      .certificate-paper{position:relative;width:1100px;height:778px;max-width:none;overflow:hidden;background:#fff;color:#0b1731;font-family:Georgia,'Times New Roman',serif;box-shadow:0 20px 55px #0004;flex-shrink:0}
      .certificate-viewport{width:100%;overflow:auto;display:flex;justify-content:safe center}
      .certificate-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .certificate-content{position:absolute;inset:235px 65px 65px;display:flex;flex-direction:column;align-items:center;text-align:center}
      .certificate-subtitle{margin:0 0 48px;color:#ac7c29;font-size:21px;font-weight:bold;letter-spacing:.22em;text-transform:uppercase}.certificate-subtitle:before,.certificate-subtitle:after{content:'';display:inline-block;width:46px;vertical-align:middle;border-top:1px solid #b88936;margin:0 14px}
      .certificate-intro{font-size:21px;font-style:italic;margin:0 0 12px}.certificate-name{font-size:48px;line-height:1.1;text-transform:uppercase;border-bottom:1px solid #b88936;padding:0 30px 8px;width:560px;max-width:100%;overflow-wrap:anywhere}
      .certificate-completed{font-size:20px;margin:11px 0 9px}.certificate-domain{position:relative;display:flex;align-items:center;justify-content:center;padding:5px 30px;font-weight:bold;line-height:1.1;text-transform:uppercase;width:max-content;min-width:360px;max-width:720px;min-height:46px;white-space:nowrap}.certificate-domain svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .certificate-dates{color:#b08130;font-size:20px;font-weight:bold;margin:10px 0 0}.certificate-description{max-width:700px;font-size:18px;line-height:1.3;font-style:italic;margin:14px 0 0}
      .certificate-footer{margin-top:auto;width:78%;display:flex;justify-content:space-between;align-items:end;gap:24px}.certificate-signature{width:255px}.certificate-signature-images{display:flex;align-items:center;justify-content:center;gap:5px}.certificate-signature-images img:first-child{width:150px;height:62px;object-fit:contain}.certificate-signature-images img:last-child{width:68px;height:68px;object-fit:contain}.certificate-signature-line{border-top:1px solid #b88936;padding-top:5px;font-weight:bold;font-size:16px}.certificate-founder{font:12px Arial,sans-serif;letter-spacing:.2em;margin-top:4px}
      .keyan-art{inset:-2.8%;width:105.6%;height:105.6%;max-width:none}.keyan-content{position:absolute;left:39%;top:21%;width:49%;color:#17211c;font-family:'Trebuchet MS',Arial,sans-serif}.keyan-title{font:38px/1.15 'Palatino Linotype',Palatino,serif;text-transform:uppercase;margin:0 0 24px;max-width:390px}.keyan-intro{font-size:17px;letter-spacing:.03em;margin:0 0 34px}.keyan-name{font:32px/1.15 'Palatino Linotype',Palatino,serif;text-transform:uppercase;border-bottom:1px solid #68766e;padding:0 8px 6px;overflow-wrap:anywhere}.keyan-description{font-size:17px;line-height:1.55;letter-spacing:.01em;margin:26px 0 0}.keyan-founder{position:absolute;left:73%;top:81%;width:18%;text-align:center;color:#111;font:bold 16px/1.1 Georgia,serif}.keyan-year{position:absolute;left:81.8%;top:26%;width:6%;text-align:center;color:#8d6717;font:bold 12px Arial,sans-serif}
      .keyan-seal{position:absolute;left:63.7%;top:72%;width:11%;height:17%;display:flex;align-items:center;justify-content:center;background:white}.keyan-seal img{width:100%;height:100%;object-fit:contain;transform:rotate(90deg)}
      @media print{@page{size:A4 landscape;margin:0}body{margin:0!important;background:white!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{height:210mm!important;min-height:0!important;overflow:hidden!important}body :not(:has(#certificate-canvas)):not(#certificate-canvas):not(#certificate-canvas *){display:none!important}.certificate-screen{min-height:0;height:210mm;padding:0;background:white;display:block}.certificate-actions{display:none}.certificate-viewport{overflow:visible;display:block}#certificate-canvas{position:absolute;top:0;left:0;box-shadow:none;transform-origin:top left;transform:scale(1.02);width:1100px;height:778px}}
    `}</style>
    <div className="certificate-actions"><Link href="/admin" className="inline-flex items-center gap-2"><ArrowLeft size={16} /> Admin dashboard</Link><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"><Download size={16} /> Print / Save PDF</button></div>
    <div className="certificate-viewport"><article id="certificate-canvas" className="certificate-paper">
      <img src={keyan ? "/certificate/keyan.png" : "/certificate/iNetz_Blank_Certificate_Template.png"} alt="" className={`certificate-art${keyan ? " keyan-art" : ""}`} />
      {keyan ? <>
        <div className="keyan-content">
          <h1 className="keyan-title">Certificate of {type === "course" ? "course completion" : "internship"}</h1>
          <p className="keyan-intro">This certificate is proudly presented to</p>
          <CertificateName name={student.name} keyan />
          <p className="keyan-description">for completing the {type === "course" ? "course" : "internship"} training on <strong>{program}</strong> during the period from <strong>{formatDate(search.get("from"))} to {formatDate(search.get("to"))}</strong>. Their conduct and performance were found to be satisfactory.</p>
        </div>
        {years && <div className="keyan-year">{years}</div>}
        <div className="keyan-seal"><img src="/certificate/keyanlogo.jpg" alt="Keyan Software Solutions seal" /></div>
        <div className="keyan-founder">C. Senthil Kumar<br />CEO &amp; FOUNDER</div>
      </> : <div className="certificate-content">
        <p className="certificate-subtitle">OF {type === "course" ? "COURSE COMPLETION" : "INTERNSHIP"}</p>
        <p className="certificate-intro">This is to certify that</p><CertificateName name={student.name} keyan={false} />
        <p className="certificate-completed">has successfully completed the {type} training in</p><div className="certificate-domain" style={{ fontSize: `${Math.min(32, 660 / (program.length * 1.05))}px` }}><svg viewBox="0 0 360 46" preserveAspectRatio="none" aria-hidden="true"><path d="M12 1H348Q350 9 359 12V34Q350 37 348 45H12Q10 37 1 34V12Q10 9 12 1Z" fill="none" stroke="#b88936" strokeWidth="1.3" vectorEffect="non-scaling-stroke"/></svg>{program}</div>
        <p className="certificate-dates">{formatDate(search.get("from"))} &nbsp;–&nbsp; {formatDate(search.get("to"))}</p>
        <p className="certificate-description">Throughout the {type}, the participant demonstrated satisfactory performance, dedication, conduct and active participation in technical activities.</p>
        <div className="certificate-footer"><div /><div className="certificate-signature"><div className="certificate-signature-images"><img src="/certificate/1000508417.png" alt="C. Senthil Kumar's signature"/><img src="/certificate/stamp.jpg.jpeg" alt="iNetz Technologies seal"/></div><div className="certificate-signature-line">C. SENTHIL KUMAR</div><div className="certificate-founder">CEO &amp; FOUNDER</div></div></div>
      </div>}
    </article></div>
  </main>;
}
