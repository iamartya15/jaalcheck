
"use client";
import { use } from "react";
import Link from "next/link";
import { decodeReport } from "@/lib/client-store";
import { ScoreGauge } from "@/components/result";
import { Emergency } from "@/components/sections";

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const report = decodeReport(decodeURIComponent(id));
  if (!report) {
    return (
      <div className="py-14 text-center">
        <h1 className="font-display text-3xl font-semibold">Ye report link sahi nahi hai</h1>
        <p className="mt-2 muted">Link adhoora copy hua hoga. Khud check karke nayi report banaiye.</p>
        <Link href="/link-check" className="btn-primary mt-6">Khud check kijiye</Link>
      </div>
    );
  }
  return (
    <div className="py-10">
      <p className="text-sm font-semibold muted">JaalCheck report · {new Date(report.at).toLocaleString("hi-IN")}</p>
      <div className="card mt-4 p-6">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreGauge score={report.risk_score} verdict={report.verdict} />
          <div>
            <h1 className="font-display text-3xl font-semibold">
              {report.verdict === "dangerous" ? "Khatra hai. Click mat kijiye."
                : report.verdict === "suspicious" ? "Sambhaliye. Pehle confirm kijiye."
                : "Bada khatra nahi dikha."}
            </h1>
            {report.host && <p className="mt-1 muted">Asli jagah: <b style={{ color: "var(--ink)" }}>{report.host}</b></p>}
            {report.preview && <p className="mt-2 break-all text-sm muted">Check kiya gaya: {report.preview}</p>}
            <p className="mt-2 text-sm muted">Bharosa: {report.confidence}. Ye andaaz hai, 100% guarantee nahi.</p>
          </div>
        </div>
        <h2 className="mt-7 font-semibold">Score kyun mila?</h2>
        <ul className="mt-3 space-y-3">
          {report.signals.map((s, i) => (
            <li key={i}><b>{s.label}</b>{s.weight > 0 && <span className="tnum muted"> (+{s.weight})</span>}
              <p className="muted">{s.explanation}</p></li>
          ))}
        </ul>
        {report.checks_not_performed.length > 0 && (
          <>
            <h2 className="mt-6 font-semibold">Kya check nahi ho paya</h2>
            <ul className="mt-2 space-y-1 muted">
              {report.checks_not_performed.map((c, i) => <li key={i}>• {c}</li>)}
            </ul>
          </>
        )}
      </div>
      <Link href="/link-check" className="btn-primary mt-6">Apna link khud check kijiye</Link>
      <Emergency />
    </div>
  );
}
