
"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Share2, Link2, Phone } from "lucide-react";
import type { ScanResult } from "@/lib/engine/types";
import { encodeReport } from "@/lib/client-store";
import { usePrefs } from "./prefs";
import { t } from "@/lib/i18n";

const VERDICT_TEXT: Record<string, { hi: string; en: string }> = {
  dangerous: { hi: "Khatra hai. Click mat kijiye.", en: "Dangerous. Do not tap it." },
  suspicious: { hi: "Sambhaliye. Pehle confirm kijiye.", en: "Be careful. Confirm first." },
  safe: { hi: "Bada khatra nahi dikha.", en: "No big danger found." },
};
const CONF_TEXT: Record<string, string> = { high: "Zyada", medium: "Beech ka", low: "Kam" };

export function ScoreGauge({ score, verdict, scanning }: { score: number; verdict: string; scanning?: boolean }) {
  const color = verdict === "dangerous" ? "var(--danger)" : verdict === "suspicious" ? "var(--warn)" : "var(--safe)";
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative h-[132px] w-[132px] shrink-0" role="img"
      aria-label={`Risk score ${score} out of 100`}>
      <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--border)" strokeWidth="11" />
        <circle cx="66" cy="66" r={r} fill="none" stroke={color} strokeWidth="11"
          strokeLinecap="round" strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(score, 2) / 100)}
          style={{ transition: "stroke-dashoffset .7s ease" }} />
        {scanning && (
          <g className="radar-sweep">
            <line x1="66" y1="66" x2="66" y2="14" stroke={color} strokeWidth="3" strokeLinecap="round" opacity=".65" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="tnum text-4xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs muted">/ 100 risk</span>
      </div>
    </div>
  );
}

async function shareCard(result: ScanResult) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1080;
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  const bg = result.verdict === "dangerous" ? "#FEF2F2" : result.verdict === "suspicious" ? "#FFFBEB" : "#ECFDF5";
  const fg = result.verdict === "dangerous" ? "#B91C1C" : result.verdict === "suspicious" ? "#B45309" : "#047857";
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1080);
  ctx.fillStyle = "#141413"; ctx.font = "bold 54px sans-serif";
  ctx.fillText("JaalCheck", 72, 120);
  ctx.fillStyle = fg; ctx.font = "bold 190px sans-serif";
  ctx.fillText(String(result.risk_score), 72, 420);
  ctx.font = "bold 62px sans-serif";
  ctx.fillText(VERDICT_TEXT[result.verdict].hi, 72, 540, 940);
  ctx.fillStyle = "#141413"; ctx.font = "44px sans-serif";
  const top = result.signals.find(s => s.severity !== "good");
  ctx.fillText(top ? top.label : "Koi bada sanket nahi mila", 72, 650, 940);
  ctx.font = "40px sans-serif"; ctx.fillStyle = "#5F6672";
  ctx.fillText(result.host || "Message check", 72, 740, 940);
  ctx.fillText("Khud check kijiye: JaalCheck", 72, 960);
  const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, "image/png"));
  if (!blob) return;
  const file = new File([blob], "jaalcheck-result.png", { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: "JaalCheck result" }).catch(() => {});
  } else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "jaalcheck-result.png"; a.click();
    URL.revokeObjectURL(a.href);
    const text = encodeURIComponent(`JaalCheck: risk ${result.risk_score}/100. ${VERDICT_TEXT[result.verdict].hi}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
  }
}

export function ResultCard({ result, preview }: { result: ScanResult; preview: string }) {
  const { locale } = usePrefs();
  const d = t(locale);
  const [includePreview, setIncludePreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const bg = result.verdict === "dangerous" ? "var(--danger-bg)"
    : result.verdict === "suspicious" ? "var(--warn-bg)" : "var(--safe-bg)";

  const copyReport = async () => {
    const token = encodeReport(result, includePreview, preview);
    const url = `${window.location.origin}/report/${token}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { window.prompt("Report link copy kijiye:", url); }
  };

  return (
    <section className="card rise mt-6 p-5 sm:p-7" style={{ background: bg }} aria-live="polite">
      <div className="flex flex-wrap items-center gap-6">
        <ScoreGauge score={result.risk_score} verdict={result.verdict} />
        <div className="min-w-[220px] flex-1">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            {VERDICT_TEXT[result.verdict][locale]}
          </h2>
          {result.host && <p className="mt-1 muted">Asli jagah: <b style={{ color: "var(--ink)" }}>{result.host}</b></p>}
          <p className="mt-2 text-sm muted">
            {d.confidence}: <b style={{ color: "var(--ink)" }}>{CONF_TEXT[result.confidence]}</b>
            {" · "}Ye andaaz hai, 100% guarantee nahi.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => shareCard(result)}>
              <Share2 size={18} aria-hidden />{d.shareWhatsApp}
            </button>
            <button type="button" className="btn-ghost" onClick={copyReport}>
              <Link2 size={18} aria-hidden />{copied ? "Copy ho gaya" : d.shareReport}
            </button>
          </div>
          <label className="mt-3 flex items-start gap-2 text-sm muted">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={includePreview}
              onChange={e => setIncludePreview(e.target.checked)} />
            Report me link/message ki jhalak bhi dikhaiye (bina iske sirf score aur wajah jaati hai)
          </label>
        </div>
      </div>

      <details className="mt-6" open>
        <summary className="cursor-pointer font-semibold">{d.whyScore}</summary>
        <ul className="mt-3 space-y-3">
          {result.signals.map((s, i) => (
            <li key={i} className="flex gap-3">
              {s.severity === "good"
                ? <CheckCircle2 className="mt-1 shrink-0" size={20} style={{ color: "var(--safe)" }} aria-hidden />
                : <AlertTriangle className="mt-1 shrink-0" size={20}
                    style={{ color: s.severity === "critical" || s.severity === "high" ? "var(--danger)" : "var(--warn)" }} aria-hidden />}
              <div>
                <b>{s.label}</b>
                {s.weight > 0 && <span className="tnum muted"> (+{s.weight})</span>}
                <p className="muted">{s.explanation}</p>
              </div>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-semibold">{d.checked}</p>
          <ul className="mt-1 space-y-1 muted">
            {result.checks_performed.map((c, i) => <li key={i}>✓ {c}</li>)}
          </ul>
        </div>
        {result.checks_not_performed.length > 0 && (
          <div>
            <p className="flex items-center gap-1 font-semibold">
              <Info size={16} aria-hidden />{d.notChecked}
            </p>
            <ul className="mt-1 space-y-1 muted">
              {result.checks_not_performed.map((c, i) => <li key={i}>• {c}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div className="card mt-6 p-4">
        <p className="font-semibold">{result.action_card.title}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {result.action_card.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        {result.verdict === "dangerous" && (
          <a href="tel:1930" className="btn-primary mt-4 w-full sm:w-auto">
            <Phone size={18} aria-hidden />{d.call1930}
          </a>
        )}
      </div>
    </section>
  );
}
