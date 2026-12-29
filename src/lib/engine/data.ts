
export interface Brand { name: string; tokens: string[]; domains: string[] }

export const BRANDS: Brand[] = [
  { name: "SBI", tokens: ["sbi", "statebank"], domains: ["sbi.co.in", "onlinesbi.sbi", "yonobusiness.sbi"] },
  { name: "HDFC Bank", tokens: ["hdfc"], domains: ["hdfcbank.com"] },
  { name: "ICICI Bank", tokens: ["icici"], domains: ["icicibank.com"] },
  { name: "Axis Bank", tokens: ["axisbank", "axis"], domains: ["axisbank.com"] },
  { name: "Kotak", tokens: ["kotak"], domains: ["kotak.com", "kotakbank.com"] },
  { name: "Punjab National Bank", tokens: ["pnbindia", "pnb"], domains: ["pnbindia.in"] },
  { name: "Bank of Baroda", tokens: ["bankofbaroda", "bob"], domains: ["bankofbaroda.in"] },
  { name: "Paytm", tokens: ["paytm"], domains: ["paytm.com"] },
  { name: "PhonePe", tokens: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Google Pay", tokens: ["googlepay", "gpay"], domains: ["pay.google.com", "google.com"] },
  { name: "Amazon", tokens: ["amazon"], domains: ["amazon.in", "amazon.com"] },
  { name: "Flipkart", tokens: ["flipkart"], domains: ["flipkart.com"] },
  { name: "Microsoft", tokens: ["microsoft", "outlook"], domains: ["microsoft.com", "live.com", "outlook.com"] },
  { name: "Apple", tokens: ["apple", "icloud"], domains: ["apple.com", "icloud.com"] },
  { name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"] },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com"] },
  { name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"] },
  { name: "Facebook", tokens: ["facebook"], domains: ["facebook.com"] },
  { name: "IRCTC", tokens: ["irctc"], domains: ["irctc.co.in"] },
  { name: "UIDAI / Aadhaar", tokens: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in"] },
  { name: "Income Tax Dept", tokens: ["incometax"], domains: ["incometax.gov.in"] },
  { name: "EPFO", tokens: ["epfo"], domains: ["epfindia.gov.in"] },
  { name: "Ayushman Bharat", tokens: ["ayushman"], domains: ["pmjay.gov.in", "nha.gov.in"] },
  { name: "India Post", tokens: ["indiapost"], domains: ["indiapost.gov.in"] },
];

export const BRAND_LABELS = ["sbi", "hdfcbank", "icicibank", "axisbank", "kotak", "paytm",
  "phonepe", "amazon", "flipkart", "microsoft", "apple", "icloud", "netflix", "whatsapp",
  "instagram", "facebook", "irctc", "uidai", "google", "outlook", "bankofbaroda"];

export const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly",
  "is.gd", "shorturl.at", "tiny.cc", "ow.ly", "buff.ly", "rebrand.ly", "s.id", "v.gd",
  "qr.ae", "short.io", "linktr.ee", "clck.ru", "u.to", "shorte.st", "adf.ly"];

export const SKETCHY_TLDS: Record<string, number> = {
  xyz: 18, top: 18, click: 20, zip: 20, mov: 20, cam: 18, buzz: 16, rest: 16,
  tk: 20, ml: 18, ga: 18, cf: 18, gq: 18, pw: 16, icu: 16, best: 12, fun: 10,
  online: 10, site: 10, live: 8, work: 10, today: 10, club: 8, info: 5, su: 14, ru: 8,
};

export const LINK_KEYWORDS = ["login", "signin", "verify", "kyc", "update", "secure",
  "security", "account", "suspended", "blocked", "confirm", "password", "otp", "reward",
  "cashback", "winner", "won", "free", "claim", "prize", "lottery", "refund", "unlock",
  "reactivate", "validate", "authenticate", "billing", "payment-failed", "electricity",
  "parcel", "delivery-fee", "customs", "parttime", "part-time", "earn-daily"];

export const THREE_PART_SUFFIXES = ["co.in", "com.in", "org.in", "net.in", "ac.in", "gov.in",
  "co.uk", "org.uk", "com.au", "co.nz", "com.br", "co.za", "co.jp"];

export function registrableDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const lastTwo = parts.slice(-2).join(".");
  if (THREE_PART_SUFFIXES.includes(lastTwo)) return parts.slice(-3).join(".");
  return lastTwo;
}
