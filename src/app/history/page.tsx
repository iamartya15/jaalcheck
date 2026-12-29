
"use client";
import { useEffect, useMemo, useState } from "react";
import { loadHistory, clearHistory, type HistoryItem } from "@/lib/client-store";
import { Download, Trash2 } from "lucide-react";
import Link from "next/link";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  useEffect(() => { setItems(loadHistory()); }, []);

  const shown = useMemo(() => items.filter(it =>
    (filter === "all" || it.verdict === filter) &&
    (q === "" || it.preview.toLowerCase().includes(q.toLowerCase()))), [items, q, filter]);

  const exportCsv = () => {
    const rows = [["date", "type", "preview", "risk_score", "verdict"],
      ...shown.map(it => [it.at, it.type, `"${it.preview.replace(/"/g, '""')}"`, String(it.risk_score), it.verdict])];
    const blob = new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "jaalcheck-history.csv"; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Aapki history</h1>
      <p className="mt-2 max-w-[68ch] muted">
        History sirf is phone/browser me rehti hai, server par nahi. Account wala sync tab aayega
        jab database joda jayega, hum uska jhootha daava nahi karte.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Khojiye…" value={q}
          onChange={e => setQ(e.target.value)} aria-label="History khojiye" />
        <select className="input max-w-[180px]" value={filter} onChange={e => setFilter(e.target.value)}
          aria-label="Verdict filter">
          <option value="all">Sab</option><option value="dangerous">Khatra</option>
          <option value="suspicious">Sambhaliye</option><option value="safe">Saaf</option>
        </select>
        <button type="button" className="btn-ghost" onClick={exportCsv} disabled={!shown.length}>
          <Download size={17} aria-hidden />CSV
        </button>
        <button type="button" className="btn-ghost" disabled={!items.length}
          onClick={() => { clearHistory(); setItems([]); }}>
          <Trash2 size={17} aria-hidden />Sab mitaiye
        </button>
      </div>
      {shown.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <p className="font-semibold">Abhi kuch nahi hai.</p>
          <p className="mt-1 muted">Pehla link ya message check kijiye, wo yahan dikhega.</p>
          <Link href="/link-check" className="btn-primary mt-5">Check kijiye</Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y hairline border-y hairline">
          {shown.map(it => (
            <li key={it.id} className="flex flex-wrap items-center gap-3 py-4">
              <span className="tnum text-2xl font-bold" style={{
                color: it.verdict === "dangerous" ? "var(--danger)" : it.verdict === "suspicious" ? "var(--warn)" : "var(--safe)" }}>
                {it.risk_score}
              </span>
              <div className="min-w-[200px] flex-1">
                <p className="break-all font-medium">{it.preview}</p>
                <p className="text-sm muted">{it.type === "link" ? "Link" : "Message"} · {new Date(it.at).toLocaleString("hi-IN")}</p>
              </div>
              <span className="pill">{it.verdict === "dangerous" ? "Khatra" : it.verdict === "suspicious" ? "Sambhaliye" : "Saaf"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
