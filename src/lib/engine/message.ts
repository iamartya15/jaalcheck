
import { analyzeLinkHeuristics } from "./link";
import { actionCard, verdictFor, type ScanResult, type Signal } from "./types";

interface Pattern {
  id: string; weight: number; critical?: boolean; re: RegExp;
  label: string; explanation: string;
}

export const MESSAGE_PATTERNS: Pattern[] = [
  { id: "otp-ask", weight: 55, critical: true,
    re: /\b(share|send|enter|tell|give|forward|batao|bhej\w*)\b[^.\n]{0,24}\b(otp|one[\s-]?time\s+password|pin|cvv|password)\b|\b(otp|pin|cvv)\b[^.\n]{0,16}\b(share|send|batao|bhej\w*)\b/gi,
    label: "OTP / PIN / password maang raha hai",
    explanation: "Ye sabse bada khatra hai. Koi bank, police ya officer OTP, PIN ya CVV kabhi nahi maangta. Maanga matlab thagi pakki." },
  { id: "collect-request", weight: 55, critical: true,
    re: /\b(collect\s+request|approve\s+(the\s+)?(payment|request)|accept\s+(the\s+)?request)\b[^.\n]{0,40}\b(receive|refund|prize|payment|paisa)\b/gi,
    label: "UPI request approve karke 'paisa lene' ko keh raha hai",
    explanation: "UPI collect request approve karne se paisa aapke account se JAATA hai. Paisa lene ke liye approval, PIN, kuch nahi lagta." },
  { id: "qr-receive", weight: 45, critical: true,
    re: /\b(scan|qr)\b[^.\n]{0,30}\b(receive|refund|paisa|payment\s+mil)/gi,
    label: "QR scan karke paisa lene ki baat",
    explanation: "QR scan sirf paisa BHEJTA hai, kabhi laata nahi. Paisa lene ke liye QR ya PIN kabhi nahi lagta." },
  { id: "threat-block", weight: 25,
    re: /\b(blocked|suspend(ed|sion)?|deactivat\w+|frozen|freeze|terminat\w+|will be closed|account\s+hold|band\s+ho\s+jayega)\b/gi,
    label: "Account band/block karne ki dhamki",
    explanation: "Dar thag ka sabse bada hathiyaar hai. Bank SMS/WhatsApp se account band nahi karta, hafton ka samay deta hai." },
  { id: "urgency", weight: 20,
    re: /\b(within\s+\d+\s+hours|immediately|urgent(ly)?|last\s+warning|act\s+now|today\s+itself|expire[sd]?\s+(today|soon)|turant|abhi\s+karo)\b/gi,
    label: "Jaldi aur ghabrahat ka dabav",
    explanation: "Thag jaldi karwata hai taaki aap soch na paayein. 'Abhi karo warna' wala message aapko dheema kare, tez nahi." },
  { id: "kyc", weight: 22,
    re: /\bkyc\b/gi,
    label: "KYC update ka jaal",
    explanation: "'KYC khatm ho gaya' Bharat ka sabse aam bank scam hai. KYC official app ya branch me hota hai, message ke link se kabhi nahi." },
  { id: "prize", weight: 25,
    re: /\b(congratulations|you\s+have\s+won|you\s+won|winner|lottery|lucky\s+draw|prize|cashback|reward\s+points?|free\s+recharge|kbc|inaam)\b/gi,
    label: "Inaam / lottery / cashback ka lalach",
    explanation: "Jo lottery aapne kheli hi nahi, wo jeet nahi sakte. Fee, PIN ya link tap maangne wala inaam paisa lene aata hai, dene nahi." },
  { id: "small-fee", weight: 30,
    re: /\b(pay|deposit|transfer|bhejo|jama)\b[^.\n]{0,30}\b(fee|charge|charges|tax|processing|registration|activation)\b/gi,
    label: "Pehle 'chhoti si fee' bharne ko keh raha hai",
    explanation: "Asli refund, inaam ya naukri paisa lene ke liye pehle paisa kabhi nahi maangti. Wahi chhoti fee poora scam hai." },
  { id: "care-number", weight: 28,
    re: /\b(customer\s*care|helpline|support\s+team|toll[\s-]?free)\b[^.\n]{0,30}?(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|\bcall\b[^.\n]{0,20}?(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/gi,
    label: "Message wale 'customer care' number par call karwa raha hai",
    explanation: "Message me aaya number kabhi mat milaiye, nakli care wale actor hote hain. Sirf card ke peeche wala number use kijiye." },
  { id: "debit-scare", weight: 20,
    re: /\b(rs\.?\s?[\d,]+|inr\s?[\d,]+|₹\s?[\d,]+)\b[^.\n]{0,40}\b(will\s+be\s+debited|is\s+being\s+debited|deducted|kat\s+jayega)\b/gi,
    label: "'Paisa kat jayega' wala dar",
    explanation: "Nakli debit chetaavni ghabrahat me call/tap karwati hai. Balance official bank app me khud dekhiye." },
  { id: "job-lure", weight: 28,
    re: /\b(work\s+from\s+home|part[\s-]?time\s+job|earn\s+(rs\.?\s?|₹\s?)?[\d,]+\s*(per\s+day|daily|roz)|like\s+(videos|posts)\s+and\s+earn|ghar\s+baithe\s+kamao)\b/gi,
    label: "Sach se zyada achhi naukri/kamai",
    explanation: "'Video like karo, roz 3,000 kamao' wale kaam aakhir me deposit mangte hain. Asli naukri like ke paise nahi deti, pehle paisa bhi nahi maangti." },
  { id: "legal-threat", weight: 25,
    re: /\b(legal\s+action|arrest\s+warrant|police\s+complaint|court\s+notice|digital\s+arrest|fir\s+darj)\b/gi,
    label: "Police/kanooni karwai ki dhamki",
    explanation: "'Digital arrest' naam ki cheez nahi hoti. Police video call par paisa kabhi nahi maangti." },
  { id: "govt-impersonation", weight: 22,
    re: /\b(income\s+tax|epfo|ayushman|pmjay|aadhaar\s+update|pan\s+card\s+band)\b[^.\n]{0,40}\b(link|click|update|verify|turant|abhi)\b/gi,
    label: "Sarkari vibhag ke naam par link/update",
    explanation: "Income Tax, EPFO, Ayushman ke naam par link bhejna aam thagi hai. Sarkari kaam sirf .gov.in site ya daftar se kijiye." },
  { id: "delivery-scam", weight: 25,
    re: /\b(parcel|package|courier|delivery)\b[^.\n]{0,40}\b(fee|charge|customs|address\s+update|pay|₹|rs\.?)\b/gi,
    label: "Parcel/delivery fee wala jaal",
    explanation: "Parcel atka hai, chhoti fee bharo, ye roz ka scam hai. Asli courier link par card detail nahi mangta." },
  { id: "electricity-scam", weight: 25,
    re: /\b(electricity|bijli|power)\b[^.\n]{0,40}\b(bill\s+pending|disconnect|kat\s+jayegi|pay\s+now|update)\b/gi,
    label: "Bijli bill pending, connection katega",
    explanation: "Bijli vibhag SMS link se turant payment nahi mangta. Bill official app/site par khud check kijiye." },
  { id: "screen-share", weight: 40, critical: true,
    re: /\b(anydesk|teamviewer|screen\s*share|remote\s+access|app\s+install\s+karo)\b/gi,
    label: "Screen-share / remote app lagane ko keh raha hai",
    explanation: "Screen-share se thag aapke OTP live dekh leta hai. Bank kabhi aisa app lagane ko nahi kehta." },
];

export function extractLinks(text: string): string[] {
  const found = new Set<string>();
  const re = /((?:https?:\/\/|www\.)[^\s<>"')\]]+|\b[a-z0-9-]+\.(?:xyz|top|click|zip|buzz|online|site|club|live|work|icu|best|fun|today|in|com|net)(?:\/[^\s<>"')\]]*)?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) found.add(m[1].replace(/[.,;:!?]+$/, ""));
  return [...found];
}

export function analyzeMessageHeuristics(text: string): ScanResult {
  const clean = String(text || "");
  const signals: Signal[] = [];
  const highlighted: NonNullable<ScanResult["highlighted_phrases"]> = [];
  let score = 0;

  for (const p of MESSAGE_PATTERNS) {
    p.re.lastIndex = 0;
    const matches: { start: number; end: number; text: string }[] = [];
    let m: RegExpExecArray | null;
    while ((m = p.re.exec(clean)) !== null) {
      matches.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      if (m[0].length === 0) p.re.lastIndex++;
    }
    if (matches.length) {
      score += p.weight;
      signals.push({ id: p.id, label: p.label, weight: p.weight, explanation: p.explanation,
        severity: p.critical ? "critical" : p.weight >= 25 ? "high" : "medium" });
      for (const mt of matches) highlighted.push({ ...mt, label: p.label });
    }
  }

  const extracted = extractLinks(clean).map((u) => {
    const r = analyzeLinkHeuristics(u);
    return { url: u, host: r.host || u, risk_score: r.risk_score, verdict: r.verdict };
  });
  for (const l of extracted) {
    if (l.risk_score >= 60) {
      score += 40;
      signals.push({ id: "dangerous-link-in-message", weight: 40, severity: "critical",
        label: "Message me khatarnak link hai",
        explanation: `Link "${l.host}" ko link check me ${l.risk_score}/100 risk mila. Is par tap mat kijiye.` });
    } else if (l.risk_score >= 25) {
      score += 18;
      signals.push({ id: "risky-link-in-message", weight: 18, severity: "medium",
        label: "Message ka link do baar sochne wala hai",
        explanation: `Link "${l.host}" ko ${l.risk_score}/100 risk mila. Tap karne ke bajaye official app khud kholiye.` });
    }
  }

  // Diminishing returns so a long genuine message with one weak word is not maxed out.
  // A single critical pattern (OTP ask, collect request, screen-share) is
  // dangerous on its own, even with no other signals.
  if (signals.some(s => s.severity === "critical")) score = Math.max(score, 70);
  const risk = Math.max(0, Math.min(100, Math.round(score > 100 ? 100 : score)));
  const verdict = verdictFor(risk);
  if (signals.length === 0) {
    signals.push({ id: "no-flags", weight: 0, severity: "good",
      label: "Koi laal jhanda nahi mila",
      explanation: "Is message me jaane-pehchane scam ke sanket nahi mile. Phir bhi OTP/PIN maange to turant rukiye, chahe message kitna bhi asli lage." });
  }
  highlighted.sort((a, b) => a.start - b.start);
  return {
    type: "message", risk_score: risk, verdict,
    confidence: signals.some(s => s.severity === "critical") ? "high" : signals.length > 1 ? "medium" : "low",
    signals,
    checks_performed: ["Message ke scam sanket (phone ke andar)", "Message ke link ki jaanch"],
    checks_not_performed: [],
    highlighted_phrases: highlighted, extracted_links: extracted,
    action_card: actionCard(verdict), scanned_at: new Date().toISOString(),
  };
}
