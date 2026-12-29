
import type { ScanResult } from "@/lib/engine/types";

export interface HistoryItem {
  id: string; type: "link" | "message"; preview: string;
  risk_score: number; verdict: ScanResult["verdict"]; at: string;
  result: ScanResult;
}
const KEY = "jaalcheck-history";

export function loadHistory(): HistoryItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveToHistory(result: ScanResult, preview: string): HistoryItem {
  const item: HistoryItem = {
    id: Math.random().toString(36).slice(2, 10),
    type: result.type, preview: preview.slice(0, 120),
    risk_score: result.risk_score, verdict: result.verdict,
    at: new Date().toISOString(), result,
  };
  try {
    const all = [item, ...loadHistory()].slice(0, 200);
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* storage full/private */ }
  return item;
}
export function clearHistory() { try { localStorage.removeItem(KEY); } catch { /* noop */ } }

/** Sanitized share payload: score/signals only, never raw message text. */
export function encodeReport(result: ScanResult, includePreview: boolean, preview: string): string {
  const payload = {
    v: 1, type: result.type, risk_score: result.risk_score, verdict: result.verdict,
    confidence: result.confidence, host: result.host || "",
    signals: result.signals.map(s => ({ label: s.label, severity: s.severity, weight: s.weight, explanation: s.explanation })),
    checks_not_performed: result.checks_not_performed,
    preview: includePreview ? preview.slice(0, 200) : "",
    at: result.scanned_at,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = ""; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export interface ReportPayload {
  v: number; type: string; risk_score: number; verdict: string; confidence: string;
  host: string; signals: { label: string; severity: string; weight: number; explanation: string }[];
  checks_not_performed: string[]; preview: string; at: string;
}
export function decodeReport(token: string): ReportPayload | null {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}
