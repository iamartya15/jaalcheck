
import { promises as dns } from "dns";
import net from "net";
import { parseLink } from "@/lib/engine/link";
import type { ScanResult, Signal } from "@/lib/engine/types";
import { verdictFor, actionCard } from "@/lib/engine/types";

/**
 * Server enrichment. Keyless checks (RDAP, DNS, redirect chain) run for real.
 * Keyed threat-intel adapters are env-gated: no key = listed in
 * checks_not_performed, never faked. See docs/DECISIONS.md.
 */

const TIMEOUT_MS = 3500;

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 169 && b === 254) || a >= 224;
  }
  const lower = ip.toLowerCase();
  return lower === "::1" || lower.startsWith("fe80:") || lower.startsWith("fc") ||
    lower.startsWith("fd") || lower.startsWith("::ffff:127.") || lower.startsWith("::ffff:10.") ||
    lower.startsWith("::ffff:192.168.");
}

/** SSRF guard: resolve host, refuse private/loopback targets. */
export async function assertPublicHost(host: string): Promise<string[]> {
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("private-host");
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error("private-host");
    return [host];
  }
  const records = await dns.lookup(host, { all: true });
  const ips = records.map(r => r.address);
  if (ips.length === 0 || ips.some(isPrivateIp)) throw new Error("private-host");
  return ips;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal,
      headers: { "user-agent": "JaalCheck/1.0 (+https://jaalcheck.example/methodology)", ...(init.headers || {}) } });
  } finally { clearTimeout(timer); }
}


let rdapBootstrap: Record<string, string> | null = null;
/** IANA RDAP bootstrap: maps TLD to its RDAP server (rdap.org itself 403s some clients). */
async function rdapServerFor(tld: string): Promise<string> {
  try {
    if (!rdapBootstrap) {
      const res = await fetchWithTimeout("https://data.iana.org/rdap/dns.json");
      const data = await res.json() as { services?: [string[], string[]][] };
      rdapBootstrap = {};
      for (const [tlds, urls] of data.services || []) {
        for (const t of tlds) if (urls[0]) rdapBootstrap[t] = urls[0];
      }
    }
    return rdapBootstrap[tld] || "https://rdap.org/";
  } catch { return "https://rdap.org/"; }
}

export interface Enrichment {
  signals: Signal[]; performed: string[]; notPerformed: string[]; scoreDelta: number;
}

export async function enrichLink(raw: string): Promise<Enrichment> {
  const out: Enrichment = { signals: [], performed: [], notPerformed: [], scoreDelta: 0 };
  const parsed = parseLink(raw);
  if (!parsed) { out.notPerformed.push("Server jaanch (link samajh nahi aaya)"); return out; }
  const { url, host, registrable } = parsed;

  // DNS resolution (keyless, real)
  try {
    await assertPublicHost(host);
    out.performed.push("Domain asal me hai ya nahi (DNS)");
  } catch (e) {
    if (e instanceof Error && e.message === "private-host") {
      out.scoreDelta += 40;
      out.signals.push({ id: "private-host", weight: 40, severity: "critical",
        label: "Link andar ke (private) address ki taraf hai",
        explanation: "Ye link kisi andar ke network address par jaata hai. Aam aadmi ke liye aisa link kabhi sahi nahi hota." });
      out.performed.push("Domain asal me hai ya nahi (DNS)");
      return out; // never fetch private targets further
    }
    out.scoreDelta += 15;
    out.signals.push({ id: "dns-fail", weight: 15, severity: "medium",
      label: "Domain mil hi nahi raha",
      explanation: "Ye address internet par mil nahi raha. Ho sakta hai site band ho gayi ho ya link nakli ho." });
    out.performed.push("Domain asal me hai ya nahi (DNS)");
  }

  // RDAP domain age (keyless, public RDAP via IANA bootstrap)
  try {
    const rdapBase = await rdapServerFor(registrable.split(".").pop() || "");
    const res = await fetchWithTimeout(`${rdapBase}domain/${encodeURIComponent(registrable)}`,
      { headers: { accept: "application/rdap+json" } });
    if (res.ok) {
      const data = await res.json() as { events?: { eventAction: string; eventDate: string }[] };
      const reg = data.events?.find(e => e.eventAction === "registration")?.eventDate;
      out.performed.push("Domain kitna purana hai (RDAP)");
      if (reg) {
        const ageDays = Math.floor((Date.now() - new Date(reg).getTime()) / 86400000);
        if (ageDays < 7) {
          out.scoreDelta += 35;
          out.signals.push({ id: "domain-new", weight: 35, severity: "high",
            label: `Domain sirf ${Math.max(ageDays, 0)} din purana hai`,
            explanation: "Thag naye domain banakar turant jaal bichhate hain. Bank ka domain saalon purana hota hai." });
        } else if (ageDays < 30) {
          out.scoreDelta += 20;
          out.signals.push({ id: "domain-young", weight: 20, severity: "medium",
            label: `Domain sirf ${ageDays} din purana hai`,
            explanation: "Ek mahine se kam purana domain shaq ke ghere me rakho, khaas taur par bank/KYC ke naam par ho to." });
        } else if (ageDays > 365) {
          out.signals.push({ id: "domain-old", weight: 0, severity: "good",
            label: `Domain ${Math.floor(ageDays / 365)} saal se zyada purana hai`,
            explanation: "Purana domain ek achha sanket hai, par akela saboot nahi." });
        }
      }
    } else out.notPerformed.push("Domain ki umar (RDAP jawab nahi aaya)");
  } catch { out.notPerformed.push("Domain ki umar (RDAP tak pahuncha nahi gaya)"); }

  // Redirect chain (keyless, SSRF-guarded, headers only)
  try {
    let current = url.toString();
    const hops: string[] = [];
    for (let i = 0; i < 5; i++) {
      const u = new URL(current);
      await assertPublicHost(u.hostname.toLowerCase());
      const res = await fetchWithTimeout(current, { method: "HEAD", redirect: "manual" });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        const next = new URL(loc, current).toString();
        hops.push(new URL(next).hostname);
        current = next;
      } else break;
    }
    out.performed.push("Link aakhir me kahan le jaata hai (redirect chain)");
    if (hops.length >= 2) {
      out.scoreDelta += 12;
      out.signals.push({ id: "redirect-chain", weight: 12, severity: "medium",
        label: `Link ${hops.length} jagah ghumakar le jaata hai`,
        explanation: `Raasta: ${hops.join(" → ")}. Ghumavdaar raasta asal jagah chhupane ke liye hota hai.` });
    }
    const finalHost = new URL(current).hostname.toLowerCase();
    if (finalHost !== host && hops.length > 0) {
      out.signals.push({ id: "redirect-final-host", weight: 0, severity: "low",
        label: `Aakhri jagah: ${finalHost}`,
        explanation: "Click karne par aap yahan pahunchenge, dikhne wale naam par nahi." });
    }
  } catch { out.notPerformed.push("Redirect chain (site ne jawab nahi diya ya suraksha rok)"); }

  // Env-gated threat intelligence adapters
  const sbKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (sbKey) {
    try {
      const res = await fetchWithTimeout(
        `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${sbKey}`,
        { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ client: { clientId: "jaalcheck", clientVersion: "1.0" },
            threatInfo: { threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
              platformTypes: ["ANY_PLATFORM"], threatEntryTypes: ["URL"],
              threatEntries: [{ url: url.toString() }] } }) });
      const data = await res.json() as { matches?: unknown[] };
      out.performed.push("Google Safe Browsing list");
      if (data.matches?.length) {
        out.scoreDelta += 60;
        out.signals.push({ id: "safe-browsing-hit", weight: 60, severity: "critical",
          label: "Google ki khatarnak list me ye link hai",
          explanation: "Google Safe Browsing ne is link ko phishing/malware ke roop me pehchana hai. Bilkul mat kholiye." });
      }
    } catch { out.notPerformed.push("Google Safe Browsing (jawab nahi aaya)"); }
  } else out.notPerformed.push("Google Safe Browsing (API key nahi lagi)");

  if (process.env.VIRUSTOTAL_API_KEY) {
    try {
      const id = Buffer.from(url.toString()).toString("base64url");
      const res = await fetchWithTimeout(`https://www.virustotal.com/api/v3/urls/${id}`,
        { headers: { "x-apikey": process.env.VIRUSTOTAL_API_KEY } });
      if (res.ok) {
        const data = await res.json() as { data?: { attributes?: { last_analysis_stats?: { malicious?: number; suspicious?: number } } } };
        const stats = data.data?.attributes?.last_analysis_stats;
        out.performed.push("VirusTotal report");
        const bad = (stats?.malicious || 0) + (stats?.suspicious || 0);
        if (bad > 0) {
          out.scoreDelta += Math.min(50, 20 + bad * 5);
          out.signals.push({ id: "virustotal-hit", weight: Math.min(50, 20 + bad * 5), severity: "critical",
            label: `${bad} security companiyon ne is link ko khatarnak kaha`,
            explanation: "VirusTotal par kai antivirus engine is link ko galat bata rahe hain." });
        }
      } else out.notPerformed.push("VirusTotal (report nahi mili)");
    } catch { out.notPerformed.push("VirusTotal (jawab nahi aaya)"); }
  } else out.notPerformed.push("VirusTotal (API key nahi lagi)");

  if (process.env.URLSCAN_API_KEY) {
    try {
      const res = await fetchWithTimeout(
        `https://urlscan.io/api/v1/search/?q=domain:${encodeURIComponent(registrable)}`,
        { headers: { "API-Key": process.env.URLSCAN_API_KEY } });
      if (res.ok) out.performed.push("URLScan.io record");
      else out.notPerformed.push("URLScan.io (jawab nahi aaya)");
    } catch { out.notPerformed.push("URLScan.io (jawab nahi aaya)"); }
  } else out.notPerformed.push("URLScan.io (API key nahi lagi)");

  // Optional Python feature-scorer service
  if (process.env.ML_SERVICE_URL) {
    try {
      const res = await fetchWithTimeout(`${process.env.ML_SERVICE_URL.replace(/\/$/, "")}/score`, {
        method: "POST", headers: { "content-type": "application/json",
          ...(process.env.ML_SERVICE_TOKEN ? { authorization: `Bearer ${process.env.ML_SERVICE_TOKEN}` } : {}) },
        body: JSON.stringify({ url: url.toString() }),
      });
      if (res.ok) {
        const data = await res.json() as { probability: number; top_features?: string[] };
        out.performed.push("Feature scorer (Python service)");
        const delta = Math.round((data.probability - 0.5) * 30);
        out.scoreDelta += delta;
        out.signals.push({ id: "feature-scorer", weight: Math.abs(delta),
          severity: data.probability > 0.7 ? "high" : "low",
          label: `Pattern scorer: ${Math.round(data.probability * 100)}% jaal jaisa`,
          explanation: `Sabse bade sanket: ${(data.top_features || []).join(", ") || "koi khaas nahi"}. Ye andaaz hai, pakka saboot nahi.` });
      } else out.notPerformed.push("Feature scorer (service ne jawab nahi diya)");
    } catch { out.notPerformed.push("Feature scorer (service band hai)"); }
  } else out.notPerformed.push("Feature scorer (Python service nahi lagi)");

  return out;
}

export function mergeEnrichment(base: ScanResult, enr: Enrichment): ScanResult {
  const risk = Math.max(0, Math.min(100, base.risk_score + enr.scoreDelta));
  const verdict = verdictFor(risk);
  const skipped = enr.notPerformed.length;
  return {
    ...base, risk_score: risk, verdict, action_card: actionCard(verdict),
    signals: [...base.signals, ...enr.signals],
    checks_performed: [...base.checks_performed, ...enr.performed],
    checks_not_performed: [...base.checks_not_performed, ...enr.notPerformed],
    confidence: base.signals.some(s => s.severity === "critical") || enr.signals.some(s => s.severity === "critical")
      ? "high" : skipped >= 3 ? "low" : "medium",
  };
}
