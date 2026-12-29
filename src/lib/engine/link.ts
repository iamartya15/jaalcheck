
import { BRANDS, BRAND_LABELS, LINK_KEYWORDS, SHORTENERS, SKETCHY_TLDS, registrableDomain } from "./data";
import { actionCard, verdictFor, type ScanResult, type Signal } from "./types";

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1,
      dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return dp[a.length][b.length];
}

function deLeet(s: string): string {
  return s.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e")
    .replace(/5/g, "s").replace(/7/g, "t").replace(/@/g, "a")
    .replace(/rn/g, "m").replace(/vv/g, "w");
}

function isIpHost(host: string): string | null {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return "ipv4";
  if (/^0x[0-9a-f]+(\.0x[0-9a-f]+)*$/i.test(host) || /^\d{8,}$/.test(host)) return "obfuscated-ip";
  if (host.includes(":") || host.startsWith("[")) return "ipv6";
  return null;
}

export interface ParsedLink { url: URL; host: string; registrable: string; raw: string }

export function parseLink(rawInput: string): ParsedLink | null {
  const raw = String(rawInput || "").trim();
  if (!raw) return null;
  const toParse = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : "https://" + raw;
  try {
    const url = new URL(toParse);
    const host = url.hostname.toLowerCase();
    return { url, host, registrable: registrableDomain(host), raw };
  } catch { return null; }
}

/** Client-safe heuristic engine. Same code runs offline (PWA) and on the server. */
export function analyzeLinkHeuristics(rawInput: string): ScanResult {
  const signals: Signal[] = [];
  const bad = (id: string, weight: number, label: string, explanation: string) =>
    signals.push({ id, weight, label, explanation,
      severity: weight >= 40 ? "critical" : weight >= 25 ? "high" : weight >= 12 ? "medium" : "low" });
  const good = (id: string, label: string, explanation: string) =>
    signals.push({ id, weight: 0, label, explanation, severity: "good" });

  const raw = String(rawInput || "").trim();
  const finish = (score: number, host = "", reg = ""): ScanResult => {
    const risk = Math.max(0, Math.min(100, Math.round(score)));
    const verdict = verdictFor(risk);
    return {
      type: "link", risk_score: risk, verdict,
      confidence: signals.some(s => s.severity === "critical") ? "high" : "medium",
      signals, checks_performed: ["Link ke 20+ danger signals (phone ke andar)"],
      checks_not_performed: [], host, registrable_domain: reg,
      action_card: actionCard(verdict), scanned_at: new Date().toISOString(),
    };
  };

  if (!raw) { bad("empty", 0, "Link khaali hai", "Pehle link paste kijiye."); return finish(0); }

  const scheme = raw.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme && !/^https?$/i.test(scheme[1]) && !raw.toLowerCase().startsWith("www.")) {
    bad("dangerous-scheme", 80, "Ye aam web link nahi hai",
      `Ye "${scheme[1]}:" se shuru hota hai, "https:" se nahi. Aise link phone par code chala sakte hain. Kabhi tap mat kijiye.`);
    return finish(80);
  }

  const parsed = parseLink(raw);
  if (!parsed) {
    bad("malformed", 45, "Link toota hua ya nakli lagta hai",
      "Ye sahi web address jaisa nahi hai. Asli company saaf, chalta hua link bhejti hai.");
    return finish(45);
  }

  const { url, host, registrable: reg } = parsed;
  const labels = host.split(".");
  const subLabels = labels.slice(0, labels.length - reg.split(".").length);
  const regLabel = reg.split(".")[0];
  let score = 0;
  const add = (n: number) => { score += n; };

  const ipKind = isIpHost(host);
  if (ipKind) {
    add(35); bad("ip-host", 35, "Address sirf number hai (IP address)",
      "Asli bank naam use karte hain, jaise sbi.co.in. Thag number use karke chhupte hain.");
    if (ipKind === "obfuscated-ip") {
      add(10); bad("obfuscated-ip", 10, "Number chhupaye gaye hain",
        "Address coded number me likha hai, taaki aapki nazar se bache.");
    }
  }
  if (host.includes("xn--")) {
    add(30); bad("punycode", 30, "Chhupa hua doosri-bhasha wala address",
      "Ye code (punycode) se bade brand jaisa dikhta hai, par asal me doosri site hai.");
  }
  if (raw.includes("@") && url.username) {
    add(30); bad("at-trick", 30, "@ ke peeche asli jagah chhupi hai",
      "@ se pehle wala hissa sirf dikhawa hai. Browser @ ke BAAD wali jagah par jayega.");
  }
  if (SHORTENERS.includes(reg) || SHORTENERS.includes(host)) {
    add(40); bad("shortener", 40, "Chhota link hai, asli jagah chhupi hai",
      "bit.ly jaise link asal destination chhupate hain. Bank login/KYC ke liye chhota link kabhi nahi bhejta.");
  }
  const tld = labels[labels.length - 1];
  if (SKETCHY_TLDS[tld]) {
    add(SKETCHY_TLDS[tld]);
    bad("sketchy-tld", SKETCHY_TLDS[tld], `".${tld}" wala ending sasta, phenkne wala hai`,
      "Aise ending kuch rupaye me milte hain, thag thok me kharidte hain. Aapka bank ye kabhi use nahi karega.");
  }

  const official = BRANDS.find(b => b.domains.some(d => host === d || host.endsWith("." + d)));
  if (official) {
    good("official-domain", "Ye sach me official domain hai",
      `Address ${official.name} ke asli domain (${reg}) ka hai. Ye achha sanket hai, phir bhi dar wale message se aakar password mat daaliye.`);
    score = Math.max(0, score - 25);
  } else {
    let flagged = false;
    for (const brand of BRANDS) {
      for (const token of brand.tokens) {
        if (token.length < 3) continue;
        if (subLabels.join(".").includes(token)) {
          add(45); bad("brand-in-subdomain", 45, `${brand.name} hone ka dikhawa hai, hai nahi`,
            `Naam "${token}" aage lagakar dhokha diya gaya hai, par site ka asal malik "${reg}" hai, jiska ${brand.name} se koi lena-dena nahi.`);
          flagged = true;
        } else if (regLabel.includes(token)) {
          add(35); bad("brand-in-domain", 35, `Domain me "${token}" ghusaya gaya hai`,
            `Asli ${brand.name} ka address ${brand.domains.join(" ya ")} par khatm hota hai. Ye "${reg}" hai, kisi aur ka banaya lookalike.`);
          flagged = true;
        } else if ((url.pathname + url.search).toLowerCase().includes(token)) {
          add(30); bad("brand-in-path", 30, `Link ke andar ${brand.name} ka naam hai`,
            `"${token}" baad me likhkar asli lagne ki koshish hai, par site ("${reg}") ${brand.name} nahi hai.`);
          flagged = true;
        }
        if (flagged) break;
      }
      if (flagged) break;
    }
    let lookalikeDone = false;
    for (const label of [regLabel, ...subLabels]) {
      if (lookalikeDone) break;
      const norm = deLeet(label);
      for (const bl of BRAND_LABELS) {
        if (label === bl) continue;
        if (norm === bl) {
          add(35); bad("lookalike-leet", 35, "Bade brand ki nakli spelling",
            `"${label}" asal me "${bl}" hai, akshar badal kar number/symbol lagaye hain. Zoom karke dekhiye, ye asli naam nahi hai.`);
          lookalikeDone = true; break;
        }
        if (bl.length >= 4 && levenshtein(label, bl) === 1) {
          add(32); bad("typosquat", 32, "Bade brand se ek akshar alag",
            `"${label}" lagbhag "${bl}" hai, ek akshar badla/ghataya gaya hai. Thag yahi pakadte hain jo dhyaan se nahi dekhte.`);
          lookalikeDone = true; break;
        }
      }
    }
  }

  if (subLabels.length >= 3) {
    add(18); bad("subdomain-stuffing", 18, "Asli address ke aage bahut shabd thuse hain",
      "Aage shabd thunsna (secure.login.verify.example.com) asal malik ko peeche chhupata hai. Address ulta padhiye: .com/.in se pehle wala malik hai.");
  }
  const hyphens = (reg.replace(/^xn--/, "").match(/-/g) || []).length;
  if (hyphens >= 3) {
    add(12); bad("hyphens", 12, "Domain me bahut saare dash hain",
      "Asli brand chhota, saaf naam rakhte hain. Dash bhare naam (sbi-kyc-update-verify) thag jaldi me banate hain.");
  }
  if (raw.length > 120) { add(14); bad("very-long", 14, "Link bahut lamba hai", "Lambe link me shaq wali baatein chhup jaati hain."); }
  else if (raw.length > 75) { add(8); bad("long", 8, "Link kaafi lamba hai", "Lamba link asal jagah chhupa sakta hai."); }

  if (url.protocol === "http:") {
    add(15); bad("no-https", 15, "Taala nahi hai, http hai https nahi",
      "Login, OTP ya bank detail maangne wala page https ke bina surakshit nahi. Asli bank hamesha https use karta hai.");
  } else {
    good("https", "https hai (band connection)",
      "Connection band (encrypted) hai. Dhyaan rahe: thag bhi https use kar sakte hain, isse site asli nahi ho jaati.");
  }
  if (url.port) {
    add(12); bad("port", 12, "Link me ajeeb number wala 'port' hai",
      `Asli company ke link me :${url.port} nahi hota. Ye jaldi bani thag site me aam hai.`);
  }
  const pct = (raw.match(/%[0-9a-f]{2}/gi) || []).length;
  if (pct >= 4) {
    add(12); bad("encoding", 12, "Link ke hisse code (% nishan) me chhupe hain",
      "Zyada %-coding padhne layak shabd chhupati hai, taaki aapko pata na chale link kya keh raha hai.");
  }
  if (subLabels.some(l => l.length >= 16 && /\d/.test(l) && /[a-z]/.test(l))) {
    add(10); bad("random-subdomain", 10, "Address me lamba, random tukda hai",
      "Random akshar-number machine se bante hain, thok me bani thag site ki pehchan hai.");
  }
  const pathQuery = (url.pathname + " " + url.search + " " + subLabels.join(" ")).toLowerCase();
  const kws = LINK_KEYWORDS.filter(k => pathQuery.includes(k));
  if (kws.length >= 2) {
    add(16); bad("pressure-words", 16, "Link me dabav wale shabd bhare hain",
      `"${kws.slice(0, 3).join('", "')}" jaise shabd dara ya lalach dekar jaldi karwate hain. Asli bank link boring hota hai.`);
  } else if (kws.length === 1) {
    add(10); bad("pressure-word", 10, `Link me "${kws[0]}" shabd hai`,
      "Akele ye aam hai, par doosre sanketon ke saath sambhaliye.");
  }
  const digits = (regLabel.match(/\d/g) || []).length;
  if (digits >= 3 && !official && !ipKind) {
    add(8); bad("digits", 8, "Domain me number ghuse hain",
      "Brand ke domain me random number kam hote hain. Saaf naam na mile to thag number jod dete hain.");
  }
  if (/[?&](url|redirect|next|target|dest)=https?%3a/i.test(raw) || raw.indexOf("://", 9) > 8) {
    add(12); bad("nested-redirect", 12, "Ek link ke andar doosra link chhupa hai",
      "Dikhne wala link pehle kahin aur le jaakar chupke se aage bhejta hai, pakad se bachne ka tareeka hai.");
  }
  if (/\b(wa\.me|t\.me|telegram\.me)\b/i.test(host) && /(job|earn|task|part)/i.test(raw)) {
    add(18); bad("chat-job-lure", 18, "Chat app par naukri/kamai ka lalach",
      "WhatsApp/Telegram par part-time kamai wale kaam lagbhag hamesha thagi hote hain, aakhir me aapse paisa mangte hain.");
  }
  return finish(score, host, reg);
}
