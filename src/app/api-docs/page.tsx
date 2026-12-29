
import type { Metadata } from "next";
export const metadata: Metadata = { title: "API docs", description: "JaalCheck API v1, link aur message check ke endpoint." };
const ROWS: [string, string, string][] = [
  ["POST", "/api/v1/links/check", '{ "url": "https://example.com", "server_check": true }'],
  ["POST", "/api/v1/messages/check", '{ "text": "KYC expired, turant update karo…", "server_check": false }'],
  ["POST", "/api/v1/bulk/check", '{ "items": [{ "type": "link", "value": "https://example.com" }] } (zyada se zyada 20)'],
  ["POST", "/api/v1/reports", '{ "type": "link", "value": "https://…", "description": "…" }'],
  ["GET", "/api/v1/threats/trending", "Haath se chuni list, live feed nahi"],
  ["POST", "/api/v1/quiz/submit", '{ "answers": [1, 2, 1, 1, 1, 1] }'],
];
export default function ApiDocsPage() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">API docs</h1>
      <p className="mt-3 max-w-[68ch] muted">
        Version 1. Jawab JSON me, galti par hamesha
        <code className="mx-1">{"{ error: { code, message } }"}</code>
        wala format. Har jawab me <code>x-request-id</code> header aata hai.
        Seema: 60 check per minute per IP (bulk/report 10). Poora OpenAPI spec repo me
        <code className="mx-1">openapi.yaml</code> me hai.
      </p>
      <div className="mt-7 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead><tr className="border-b hairline">
            <th className="py-2 pr-3">Method</th><th className="py-2 pr-3">Endpoint</th><th className="py-2">Body / note</th>
          </tr></thead>
          <tbody>
            {ROWS.map(([m, p, b]) => (
              <tr key={p} className="border-b hairline">
                <td className="py-3 pr-3 font-bold">{m}</td>
                <td className="py-3 pr-3"><code>{p}</code></td>
                <td className="py-3 muted"><code className="break-all">{b}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-9 font-display text-2xl font-semibold">Jawab kaisa dikhta hai</h2>
      <pre className="card mt-3 overflow-x-auto p-5 text-sm">{`{
  "type": "link",
  "risk_score": 82,
  "verdict": "dangerous",
  "confidence": "medium",
  "signals": [{ "id": "brand-in-domain", "label": "…", "weight": 35, "explanation": "…" }],
  "checks_performed": ["Link ke 20+ danger signals (phone ke andar)", "Domain kitna purana hai (RDAP)"],
  "checks_not_performed": ["VirusTotal (API key nahi lagi)"]
}`}</pre>
      <p className="mt-4 muted max-w-[68ch]">
        API key wala plan abhi live nahi hai. Aaj ki seema IP par hai, isliye apne app me
        isey bada bojh mat banaiye.
      </p>
    </div>
  );
}
