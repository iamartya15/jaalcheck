
"use client";
import { useState } from "react";
import { Link2, MessageSquareText, Search, Camera } from "lucide-react";
import { analyzeLinkHeuristics } from "@/lib/engine/link";
import { analyzeMessageHeuristics } from "@/lib/engine/message";
import type { ScanResult } from "@/lib/engine/types";
import { saveToHistory } from "@/lib/client-store";
import { ResultCard, ScoreGauge } from "./result";
import { usePrefs } from "./prefs";
import { t } from "@/lib/i18n";

const LINK_EXAMPLES = [
  { label: "Asli bank site", value: "https://www.onlinesbi.sbi" },
  { label: "Nakli KYC link (example)", value: "http://sbi-kyc-update-verify.example.xyz/login" },
  { label: "Nakli parcel scam (example)", value: "https://indiapost-parcel-fee.example.top/pay" },
  { label: "Chhota link", value: "https://bit.ly/3xYzAbc" },
];
const MSG_EXAMPLES = [
  { label: "KYC wala scam",
    value: "Dear customer, aapka account 24 hours me BLOCK ho jayega. KYC expired hai. Turant update karo: http://sbi-kyc-update.xyz/login" },
  { label: "OTP maangne wala",
    value: "Sir main bank se bol raha hoon, aapka card band karne ke liye OTP share kijiye jo abhi aaya hai." },
  { label: "Asli bank alert jaisa",
    value: "Rs. 1,250.00 debited from A/c ending 4321 at AMAZON. Aapne nahi kiya to card par diye number par call karein." },
];

export function Checker({ initialTab = "link" }: { initialTab?: "link" | "message" }) {
  const { locale } = usePrefs();
  const d = t(locale);
  const [tab, setTab] = useState<"link" | "message">(initialTab);
  const [value, setValue] = useState("");
  const [serverCheck, setServerCheck] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  async function run(input: string, kind: "link" | "message") {
    const v = input.trim();
    if (!v) { setError(kind === "link" ? "Pehle link paste kijiye." : "Pehle message paste kijiye."); return; }
    setError(""); setBusy(true); setResult(null);
    // Instant on-phone result first (works offline), then server enrichment.
    const local = kind === "link" ? analyzeLinkHeuristics(v) : analyzeMessageHeuristics(v);
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    if (offline || !serverCheck) {
      const r = { ...local, checks_not_performed: [...local.checks_not_performed,
        offline ? "Server jaanch (internet band hai)" : "Server jaanch (aapne band rakhi)"] };
      setResult(r); setPreview(v); saveToHistory(r, v); setBusy(false);
      return;
    }
    try {
      const res = await fetch(kind === "link" ? "/api/v1/links/check" : "/api/v1/messages/check", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(kind === "link" ? { url: v, server_check: true } : { text: v, server_check: true }),
      });
      if (!res.ok) throw new Error("api");
      const r = await res.json() as ScanResult;
      setResult(r); setPreview(v); saveToHistory(r, v);
    } catch {
      const r = { ...local, checks_not_performed: [...local.checks_not_performed,
        "Server jaanch (server tak pahuncha nahi gaya, phone wali jaanch dikhai hai)"] };
      setResult(r); setPreview(v); saveToHistory(r, v);
    } finally { setBusy(false); }
  }

  return (
    <div>
      <div className="card p-5 sm:p-7">
        <div role="tablist" aria-label="Check type" className="flex gap-2">
          <button type="button" role="tab" aria-selected={tab === "link"}
            className={`${tab === "link" ? "btn-primary" : "btn-ghost"} flex-1 whitespace-nowrap sm:flex-none`}
            onClick={() => { setTab("link"); setValue(""); setResult(null); }}>
            <Link2 size={18} aria-hidden />{d.linkTab}
          </button>
          <button type="button" role="tab" aria-selected={tab === "message"}
            className={`${tab === "message" ? "btn-primary" : "btn-ghost"} flex-1 whitespace-nowrap sm:flex-none`}
            onClick={() => { setTab("message"); setValue(""); setResult(null); }}>
            <MessageSquareText size={18} aria-hidden />{d.messageTab}
          </button>
        </div>

        <label className="mt-5 block font-semibold" htmlFor="checker-input">
          {tab === "link" ? "Shak wala link yahan daaliye" : "Shak wala message yahan daaliye"}
        </label>
        {tab === "link" ? (
          <input id="checker-input" className="input mt-2" type="text" inputMode="url"
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            placeholder={d.linkPlaceholder} value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") run(value, "link"); }} />
        ) : (
          <textarea id="checker-input" className="input mt-2" rows={5}
            placeholder={d.messagePlaceholder} value={value}
            onChange={e => setValue(e.target.value)} />
        )}
        <p className="mt-2 text-sm muted">
          {tab === "link"
            ? "Tip: SMS/WhatsApp me link ko long-press karke copy kijiye, tap kabhi mat kijiye."
            : "Message jaisa aaya hai waisa hi paste kijiye, link samet."}
        </p>

        <label className="mt-4 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={serverCheck}
            onChange={e => setServerCheck(e.target.checked)} />
          <span>
            <b>Gehri server jaanch bhi kijiye</b> (domain ki umar, link kahan le jaata hai).
            <span className="muted"> Iske liye sirf link server ko jaata hai, message ka text nahi. Band rakhenge to sab phone par hi rahega.</span>
          </span>
        </label>

        <button type="button" className="btn-primary mt-5 w-full text-lg sm:w-auto"
          disabled={busy} onClick={() => run(value, tab)}>
          <Search size={20} aria-hidden />{busy ? d.checking : d.check}
        </button>
        {error && <p className="mt-3 font-semibold" style={{ color: "var(--danger)" }} role="alert">{error}</p>}

        <div className="mt-6">
          <p className="text-sm font-semibold muted">{d.examples}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(tab === "link" ? LINK_EXAMPLES : MSG_EXAMPLES).map(ex => (
              <button key={ex.label} type="button" className="pill"
                onClick={() => { setValue(ex.value); run(ex.value, tab); }}>
                {ex.label}
              </button>
            ))}
          </div>
          {tab === "link" && (
            <p className="mt-2 text-xs muted">
              Nakli example jaan-bujhkar example domain par hain, taaki koi asal thag site na khule.
            </p>
          )}
        </div>

        {tab === "message" && (
          <div className="mt-6 border-t hairline pt-4 text-sm muted">
            <p className="flex items-center gap-2 font-semibold" style={{ color: "var(--ink)" }}>
              <Camera size={18} aria-hidden />Screenshot se check
            </p>
            <p className="mt-1">
              Screenshot padhne wala (OCR) feature abhi ban raha hai, isliye hum nakli result nahi dikhate.
              Tab tak message ka text copy karke upar paste kijiye, wahi jaanch hogi.
            </p>
          </div>
        )}
      </div>

      {busy && (
        <div className="card mt-6 flex items-center gap-5 p-6" aria-live="polite">
          <ScoreGauge score={0} verdict="suspicious" scanning />
          <p className="font-semibold">{d.checking}<br />
            <span className="muted font-normal">Link ke sanket, domain ki umar aur raasta dekha ja raha hai.</span>
          </p>
        </div>
      )}
      {result && !busy && <ResultCard result={result} preview={preview} />}
    </div>
  );
}
