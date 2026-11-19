/* ============================================================
   JaalCheck — phishing link & scam message checker
   100% client-side heuristics. No network calls, no tracking.
   The pure engine functions (analyzeUrl / analyzeMessage) are
   exported at the bottom so they can be unit-tested in Node.
   ============================================================ */
"use strict";

/* ---------------- Data ---------------- */

/* Brand -> official registrable domains. Used to spot impersonation:
   the brand name showing up anywhere else is a red flag. */
const BRANDS = [
  { name: "SBI",            tokens: ["sbi", "statebank"],        domains: ["sbi.co.in", "onlinesbi.sbi", "yonobusiness.sbi"] },
  { name: "HDFC Bank",      tokens: ["hdfc"],                    domains: ["hdfcbank.com"] },
  { name: "ICICI Bank",     tokens: ["icici"],                   domains: ["icicibank.com"] },
  { name: "Axis Bank",      tokens: ["axisbank", "axis"],        domains: ["axisbank.com"] },
  { name: "Kotak",          tokens: ["kotak"],                   domains: ["kotak.com", "kotakbank.com"] },
  { name: "Punjab National Bank", tokens: ["pnbindia", "pnb"],   domains: ["pnbindia.in"] },
  { name: "Paytm",          tokens: ["paytm"],                   domains: ["paytm.com"] },
  { name: "PhonePe",        tokens: ["phonepe"],                 domains: ["phonepe.com"] },
  { name: "Google Pay",     tokens: ["googlepay", "gpay"],       domains: ["pay.google.com", "google.com"] },
  { name: "Amazon",         tokens: ["amazon"],                  domains: ["amazon.in", "amazon.com"] },
  { name: "Flipkart",       tokens: ["flipkart"],                domains: ["flipkart.com"] },
  { name: "Microsoft",      tokens: ["microsoft", "outlook", "live"], domains: ["microsoft.com", "live.com", "outlook.com"] },
  { name: "Apple",          tokens: ["apple", "icloud"],         domains: ["apple.com", "icloud.com"] },
  { name: "Netflix",        tokens: ["netflix"],                 domains: ["netflix.com"] },
  { name: "WhatsApp",       tokens: ["whatsapp"],                domains: ["whatsapp.com"] },
  { name: "Instagram",      tokens: ["instagram"],               domains: ["instagram.com"] },
  { name: "Facebook",       tokens: ["facebook"],                domains: ["facebook.com"] },
  { name: "IRCTC",          tokens: ["irctc"],                   domains: ["irctc.co.in"] },
  { name: "UIDAI / Aadhaar",tokens: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in"] },
  { name: "Income Tax Dept",tokens: ["incometax"],               domains: ["incometax.gov.in"] },
];

/* The "main label" of each brand's real domain — used for lookalike checks. */
const BRAND_LABELS = ["sbi", "hdfcbank", "icicibank", "axisbank", "kotak", "paytm", "phonepe",
  "amazon", "flipkart", "microsoft", "apple", "icloud", "netflix", "whatsapp", "instagram",
  "facebook", "irctc", "uidai", "google", "outlook"];

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly", "is.gd",
  "shorturl.at", "tiny.cc", "ow.ly", "buff.ly", "rebrand.ly", "s.id", "v.gd", "qr.ae",
  "short.io", "linktr.ee", "clck.ru", "u.to", "yourls.org", "shorte.st", "adf.ly"];

/* Cheap / frequently-abused TLDs. Weight differs: some are almost never
   used by real Indian banks or big brands. */
const SKETCHY_TLDS = {
  xyz: 18, top: 18, click: 20, zip: 20, mov: 20, cam: 18, buzz: 16, rest: 16,
  tk: 20, ml: 18, ga: 18, cf: 18, gq: 18, pw: 16, icu: 16, best: 12, fun: 10,
  online: 10, site: 10, live: 8, work: 10, today: 10, club: 8, info: 5, su: 14, ru: 8,
};

/* Words scammers put in links to create panic or greed. */
const LINK_KEYWORDS = ["login", "signin", "verify", "kyc", "update", "secure", "security",
  "account", "suspended", "blocked", "confirm", "password", "otp", "reward", "cashback",
  "winner", "won", "free", "claim", "prize", "lottery", "refund", "unlock", "reactivate",
  "validate", "authenticate", "billing", "payment-failed"];

/* Second-level suffixes where the registrable domain is 3 labels (e.g. sbi.co.in). */
const THREE_PART_SUFFIXES = ["co.in", "com.in", "org.in", "net.in", "ac.in", "gov.in",
  "co.uk", "org.uk", "com.au", "co.nz", "com.br", "co.za", "co.jp"];

/* ---------------- Small helpers ---------------- */

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

/* Undo common digit/letter substitutions scammers use: paypa1, amaz0n, rnicrosoft. */
function deLeet(s) {
  return s
    .replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e")
    .replace(/5/g, "s").replace(/7/g, "t").replace(/@/g, "a")
    .replace(/rn/g, "m").replace(/vv/g, "w");
}

function registrableDomain(hostname) {
  const parts = hostname.toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const lastTwo = parts.slice(-2).join(".");
  if (THREE_PART_SUFFIXES.includes(lastTwo)) return parts.slice(-3).join(".");
  return lastTwo;
}

function isIpHost(hostname) {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) return "ipv4";
  if (/^0x[0-9a-f]+(\.0x[0-9a-f]+)*$/i.test(hostname) || /^\d{8,}$/.test(hostname)) return "obfuscated-ip";
  if (hostname.includes(":") || hostname.startsWith("[")) return "ipv6";
  return null;
}

/* ---------------- Link engine ----------------
   Returns { ok, score (0-100), band, signals:[{kind,title,detail}], host, registrable } */
function analyzeUrl(rawInput) {
  const signals = [];
  const bad = (weight, title, detail) => signals.push({ kind: "bad", weight, title, detail });
  const good = (title, detail) => signals.push({ kind: "good", weight: 0, title, detail });

  let raw = String(rawInput || "").trim();
  if (!raw) return { ok: false, error: "empty", score: 0, band: "invalid", signals: [], host: "" };

  /* Dangerous schemes need no further analysis. */
  const schemeMatch = raw.match(/^([a-z][a-z0-9+.-]*):/i);
  if (schemeMatch && !/^https?$/i.test(schemeMatch[1])) {
    bad(70, "This is not a normal web link",
      `It starts with "${schemeMatch[1]}:" instead of "https:". Links like this can run code or open files on your phone. Never tap them.`);
    return finishUrl(raw, null, signals, 70);
  }

  /* Be forgiving: people paste domains without https:// */
  let toParse = raw;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(toParse)) toParse = "https://" + toParse;

  let url;
  try { url = new URL(toParse); } catch (e) {
    bad(40, "This link looks broken or fake",
      "It is not shaped like a real web address. Genuine companies send clean, working links.");
    return finishUrl(raw, null, signals, 40);
  }

  const host = url.hostname.toLowerCase();
  const reg = registrableDomain(host);
  const labels = host.split(".");
  const subLabels = labels.slice(0, labels.length - reg.split(".").length);
  const fullLower = raw.toLowerCase();
  let score = 0;
  const add = (w) => { score += w; };

  /* --- 1. IP address instead of a name --- */
  const ipKind = isIpHost(host);
  if (ipKind) {
    add(35); bad(35, "The address is just numbers (an IP address)",
      "Real banks and companies use names like sbi.co.in. Scammers use raw numbers to hide who they are.");
    if (ipKind === "obfuscated-ip") {
      add(10); bad(10, "The numbers are disguised",
        "The address is written in a coded number format — a trick to slip past your eyes.");
    }
  }

  /* --- 2. Punycode --- */
  if (host.includes("xn--")) {
    add(30); bad(30, "Hidden foreign-letter address (punycode)",
      "This address uses a code called punycode to look like a famous brand while actually being a different site. A favourite trick for fake Apple/Google pages.");
  }

  /* --- 3. "@" trick --- */
  if (raw.includes("@") && url.username) {
    add(30); bad(30, "The link hides its real destination behind an @ sign",
      "Everything before the @ is decoration. Your browser will actually go to the part AFTER the @ — a classic phishing trick.");
  }

  /* --- 4. Shortener --- */
  if (SHORTENERS.includes(reg) || SHORTENERS.includes(host)) {
    add(40); bad(40, "This is a shortened link — the real destination is hidden",
      "Services like bit.ly hide where a link truly goes. Banks never send shortened links for login, KYC or account work.");
  }

  /* --- 5. Sketchy TLD --- */
  const tld = labels[labels.length - 1];
  if (SKETCHY_TLDS[tld]) {
    add(SKETCHY_TLDS[tld]);
    bad(SKETCHY_TLDS[tld], `The ending ".${tld}" is a cheap, throwaway domain ending`,
      "These endings cost a few rupees and are bought in bulk by scammers. Your bank will never use one.");
  }

  /* --- 6/7/8. Brand impersonation & lookalikes --- */
  const officialBrand = BRANDS.find(b => b.domains.some(d => host === d || host.endsWith("." + d)));
  if (officialBrand) {
    good("This really is the official domain",
      `The address belongs to ${officialBrand.name}'s real domain (${reg}). That is a strong good sign — still, never type passwords after arriving from a scary message.`);
    score = Math.max(0, score - 25);
  } else {
    const hostNoDots = host.replace(/[^a-z0-9]/g, "");
    let brandFlagged = false;
    for (const brand of BRANDS) {
      for (const token of brand.tokens) {
        if (token.length < 3) continue;
        const inSub = subLabels.join(".").includes(token);
        const inRegLabel = reg.split(".")[0].includes(token);
        const inPath = (url.pathname + url.search).toLowerCase().includes(token);
        if (inSub) {
          add(45); bad(45, `It pretends to be ${brand.name} — but it isn't`,
            `The name "${token}" appears in the front part of the address to fool you, but the real owner of this site is "${reg}", which has nothing to do with ${brand.name}.`);
          brandFlagged = true;
        } else if (inRegLabel) {
          add(35); bad(35, `The domain name drops in "${token}" to look official`,
            `Real ${brand.name} addresses end with ${brand.domains.join(" or ")}. This one is "${reg}" — a lookalike registered by someone else.`);
          brandFlagged = true;
        } else if (inPath) {
          add(30); bad(30, `${brand.name}'s name is used inside the link`,
            `The word "${token}" appears later in the link to make it feel genuine, but the site itself ("${reg}") is not ${brand.name}.`);
          brandFlagged = true;
        }
        if (brandFlagged) break;
      }
      if (brandFlagged) break;
    }

    /* Lookalike / typosquat of the registrable label */
    const regLabel = reg.split(".")[0];
    const normLabel = deLeet(regLabel);
    for (const brandLabel of BRAND_LABELS) {
      if (regLabel === brandLabel) continue;
      if (normLabel === brandLabel && regLabel !== brandLabel) {
        add(35); bad(35, "Lookalike spelling of a famous brand",
          `"${regLabel}" is "${brandLabel}" with letters swapped for lookalike numbers/symbols. Zoom in: that is not the real brand name.`);
        break;
      }
      if (brandLabel.length >= 4 && levenshtein(regLabel, brandLabel) === 1) {
        add(32); bad(32, "One letter off from a famous brand",
          `"${regLabel}" is almost "${brandLabel}" — one letter changed, added or removed. Scammers register these to catch people who don't look closely.`);
        break;
      }
    }
    void hostNoDots;
  }

  /* --- 9. Subdomain stuffing --- */
  if (subLabels.length >= 3) {
    add(18); bad(18, "Too many parts stacked in front of the real address",
      "Piling words in front (like secure.login.verify.example.com) is done to bury the real owner at the end. Read addresses right-to-left: the part before .com/.in is the owner.");
  }

  /* --- 10. Hyphens --- */
  const hyphenCount = (reg.replace(/^xn--/, "").match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    add(12); bad(12, "Lots of dashes in the domain name",
      "Real brands keep short, clean names. Names stuffed with dashes (sbi-kyc-update-verify) are made in a hurry by scammers.");
  }

  /* --- 11. Length --- */
  if (raw.length > 120) { add(14); bad(14, "The link is very long", "Extra-long links are often built to hide the suspicious parts in a wall of text."); }
  else if (raw.length > 75) { add(8); bad(8, "The link is quite long", "Long links can hide where they really take you."); }

  /* --- 12. No HTTPS --- */
  if (url.protocol === "http:") {
    add(15); bad(15, "No padlock — the link uses plain http, not https",
      "Any page asking for login, OTP or bank details without https is unsafe. Real banks always use https.");
  } else if (url.protocol === "https:") {
    good("Uses https (encrypted connection)", "The connection is encrypted. Note: scammers can use https too, so this alone does not make a site genuine.");
  }

  /* --- 13. Port --- */
  if (url.port) {
    add(12); bad(12, "The link points at an unusual numbered 'port'",
      `Real company websites don't put :${url.port} in their links. This is common in quickly-made scam sites.`);
  }

  /* --- 14. Obfuscation / heavy encoding --- */
  const pctCount = (raw.match(/%[0-9a-f]{2}/gi) || []).length;
  if (pctCount >= 4) {
    add(12); bad(12, "Parts of the link are hidden in code (% signs)",
      "Heavy %-encoding hides readable words so you (and filters) can't see what the link really says.");
  }
  const longRandomSub = subLabels.find(l => l.length >= 16 && /\d/.test(l) && /[a-z]/.test(l));
  if (longRandomSub) {
    add(10); bad(10, "A long, random-looking chunk in the address",
      "Random letter-number chunks are machine-generated — typical of scam sites created in bulk.");
  }

  /* --- 15. Scare / lure keywords in path or query --- */
  const pathQuery = (url.pathname + " " + url.search + " " + subLabels.join(" ")).toLowerCase();
  const foundKw = LINK_KEYWORDS.filter(k => pathQuery.includes(k));
  if (foundKw.length >= 2) {
    add(16); bad(16, "The link is stuffed with pressure words",
      `Words like "${foundKw.slice(0, 3).join('", "')}" are there to scare or tempt you into acting fast. Genuine bank links are boring.`);
  } else if (foundKw.length === 1) {
    add(10); bad(10, `The link contains the word "${foundKw[0]}"`,
      "On its own this is common — but combined with other signs, be careful.");
  }

  /* --- 16. Digits in domain --- */
  const digitCount = (regLabel => (regLabel.match(/\d/g) || []).length)(reg.split(".")[0]);
  if (digitCount >= 3 && !officialBrand && !ipKind) {
    add(8); bad(8, "Numbers sprinkled through the domain name",
      "Brand domains rarely contain random numbers. Scammers add them when the clean name is taken.");
  }

  /* --- 17. Redirect hiding inside the link --- */
  if (/[?&](url|redirect|next|target|dest)=https?%3a/i.test(raw) || raw.indexOf("://", 9) > 8) {
    add(12); bad(12, "One link is hidden inside another link",
      "The visible link first goes somewhere that silently forwards you elsewhere — a common way to dodge detection.");
  }

  return finishUrl(raw, { host, reg }, signals, score);
}

function finishUrl(raw, parsed, signals, score) {
  score = Math.max(0, Math.min(100, Math.round(score)));
  const band = score >= 60 ? "danger" : score >= 25 ? "warn" : "safe";
  const verdict = band === "danger" ? "High Risk — Do Not Open"
    : band === "warn" ? "Be Careful"
    : "Looks Safe";
  return { ok: true, input: raw, host: parsed ? parsed.host : "", registrable: parsed ? parsed.reg : "", score, band, verdict, signals };
}

/* ---------------- Message engine ---------------- */

const MSG_PATTERNS = [
  { id: "threat", critical: false,
    re: /\b(blocked|suspend(ed|sion)?|deactivat\w+|frozen|freeze|terminat\w+|will be closed|account\s+hold)\b/gi,
    label: "Threat to block or close your account",
    detail: "Fear is the scammer's favourite tool. Banks do not block accounts through SMS or WhatsApp messages — they write formally and give you weeks, not hours." },
  { id: "urgency", critical: false,
    re: /\b(within\s+24\s+hours|within\s+\d+\s+hours|immediately|urgent(ly)?|last\s+warning|act\s+now|today\s+itself|expire[sd]?\s+(today|soon))\b/gi,
    label: "Rush and panic pressure",
    detail: "Scammers hurry you so you don't stop and think. Any message that says 'do it RIGHT NOW or else' should slow you down, not speed you up." },
  { id: "kyc", critical: false,
    re: /\bkyc\b/gi,
    label: "KYC update lure",
    detail: "'KYC expired' is the single most common bank scam in India. KYC is updated inside the official bank app or at a branch — never through a link in a message." },
  { id: "otp-ask", critical: true,
    re: /\b(share|send|enter|tell|give|forward|batao|bhej\w*)\b[^.\n]{0,24}\b(otp|one[\s-]?time\s+password|pin|cvv|password)\b|\b(otp|pin|cvv)\b[^.\n]{0,16}\b(share|send|batao|bhej\w*)\b/gi,
    label: "Asks you to share an OTP / PIN / password",
    detail: "This is the biggest red flag of all. NO bank, police officer or official will ever ask for your OTP, PIN or CVV. The moment someone asks — it is a scam, 100%." },
  { id: "prize", critical: false,
    re: /\b(congratulations|you\s+have\s+won|you\s+won|winner|lottery|lucky\s+draw|prize|cashback|reward\s+points?|free\s+recharge|kbc)\b/gi,
    label: "Prize / lottery / cashback bait",
    detail: "You cannot win a lottery you never entered. 'Prizes' that ask for a processing fee, a PIN, or a tap on a link are designed to take money, not give it." },
  { id: "fee", critical: false,
    re: /\b(pay|deposit|transfer)\b[^.\n]{0,30}\b(fee|charge|charges|tax|processing|registration)\b/gi,
    label: "Asks you to pay a 'small fee' first",
    detail: "Real refunds, prizes and jobs never ask you to pay money to receive money. The 'small fee' is the whole scam." },
  { id: "care-number", critical: false,
    re: /\b(customer\s*care|helpline|support\s+team|toll[\s-]?free)\b[^.\n]{0,30}?(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|\bcall\b[^.\n]{0,20}?(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/gi,
    label: "Pushes you to call a 'customer care' number in the message",
    detail: "Never call numbers that arrive inside a message — fake 'customer care' agents are actors who will walk you into sending money. Use only the number printed on the back of your bank card." },
  { id: "collect", critical: true,
    re: /\b(collect\s+request|approve\s+(the\s+)?(payment|request)|accept\s+(the\s+)?request)\b[^.\n]{0,40}\b(receive|refund|prize|payment)\b/gi,
    label: "Asks you to approve a UPI request to 'receive' money",
    detail: "Approving a UPI collect request SENDS money from your account. Receiving money never needs approval, a PIN, or a tap. This trick empties accounts daily." },
  { id: "debit-scare", critical: false,
    re: /\b(rs\.?\s?[\d,]+|inr\s?[\d,]+)\b[^.\n]{0,40}\b(will\s+be\s+debited|is\s+being\s+debited|deducted)\b/gi,
    label: "'Money will be debited' scare",
    detail: "Fake debit warnings push you to call or tap in panic. Check your balance inside the official bank app instead — never react from the message itself." },
  { id: "job-lure", critical: false,
    re: /\b(work\s+from\s+home|part[\s-]?time\s+job|earn\s+(rs\.?\s?)?[\d,]+\s*(per\s+day|daily)|like\s+(videos|posts)\s+and\s+earn)\b/gi,
    label: "Too-good-to-be-true job / earning offer",
    detail: "'Like videos, earn ₹3,000/day' tasks always end with you paying 'deposits'. Real jobs never pay you for liking posts, and never ask you to pay first." },
];

function extractLinks(text) {
  const found = new Set();
  const re = /((?:https?:\/\/|www\.)[^\s<>"')\]]+|\b[a-z0-9-]+\.(?:xyz|top|click|zip|buzz|online|site|club|live|work|icu|best|fun|today)\/[^\s<>"')\]]*)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    found.add(m[1].replace(/[.,;:!?]+$/, ""));
  }
  return [...found];
}

/* Returns { flags:[{label, detail, critical, matches:[{start,end}]}], links:[analyzeUrl...], level } */
function analyzeMessage(text) {
  const flags = [];
  const clean = String(text || "");

  for (const p of MSG_PATTERNS) {
    const matches = [];
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(clean)) !== null) {
      matches.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      if (m[0].length === 0) p.re.lastIndex++;
    }
    if (matches.length) flags.push({ id: p.id, label: p.label, detail: p.detail, critical: p.critical, matches });
  }

  /* Check every link inside the message with the link engine */
  const linkResults = extractLinks(clean).map(u => analyzeUrl(u));
  for (const lr of linkResults) {
    if (!lr.ok) continue;
    if (lr.score >= 60) {
      flags.push({ id: "bad-link", label: "Contains a high-risk link", critical: true,
        detail: `The link "${lr.host}" scored ${lr.score}/100 risk in our link check (${lr.verdict}). Do not tap it.`,
        matches: [] });
    } else if (lr.score >= 25) {
      flags.push({ id: "risky-link", label: "Contains a link worth double-checking", critical: false,
        detail: `The link "${lr.host}" scored ${lr.score}/100 risk. Open the official app instead of tapping it.`,
        matches: [] });
    }
  }

  const hasCritical = flags.some(f => f.critical);
  const level = hasCritical || flags.length >= 3 ? "scam"
    : flags.length >= 1 ? "careful" : "clean";
  return { flags, links: linkResults, level };
}

/* ---------------- Quiz data ---------------- */

const QUIZ = [
  { scenario: "SMS from \"VM-AD-SBIBNK\":\n\"Dear customer, your account will be BLOCKED in 24 hours. KYC expired. Update now: http://sbi-kyc-update.xyz/login\"",
    q: "What should you do?",
    options: ["Tap the link and finish KYC quickly", "Ignore the link — open the SBI app directly or visit a branch", "Reply asking if it is genuine"],
    answer: 1,
    why: "Banks never block accounts via SMS links, and sbi-kyc-update.xyz is not SBI's real domain (sbi.co.in). Panic + a strange link = scam." },
  { scenario: "A WhatsApp message from an unknown number:\n\"Sir, I am calling from your bank. Your card is being misused. Please share the OTP you just received so I can stop it.\"",
    q: "The caller sounds official and worried. Your move?",
    options: ["Share the OTP — he is helping you", "Ask him to prove he is from the bank, then decide", "Cut the call. A bank NEVER asks for an OTP"],
    answer: 2,
    why: "No bank employee will ever ask for an OTP — not to stop fraud, not for any reason. The OTP is the key to your money; sharing it completes the theft." },
  { scenario: "You sold your old phone on a resale app. The 'buyer' says:\n\"I have sent you the payment. Just scan this QR code and enter your UPI PIN to receive it.\"",
    q: "Scan the QR code?",
    options: ["Yes — that is how you receive money", "No — scanning a QR and entering a PIN only SENDS money", "Scan it, but don't enter the PIN"],
    answer: 1,
    why: "A QR code can only pay, never receive. The 'buyer' would have taken money FROM you. Receiving money needs no QR, no PIN, no approval." },
  { scenario: "You need your bank's customer care number urgently. You Google it and call the first number shown. A polite agent asks you to install a screen-sharing app 'for verification'.",
    q: "What went wrong here?",
    options: ["Nothing — the top Google result is official", "The number may be a fraudster's ad/listing — and no bank asks you to install screen-sharing apps", "Only the app is the problem; the number was surely fine"],
    answer: 1,
    why: "Fake customer-care numbers rank high on Google. Always use the number on the back of your card. Screen-sharing lets a stranger watch your OTPs live." },
  { scenario: "A message in your bank's usual SMS thread:\n\"Rs. 1,250.00 debited from A/c ending 4321 on 19-Nov-26 at AMAZON. If not done by you, call the number on your card.\" No link, nothing to tap.",
    q: "Scam or safe?",
    options: ["Scam — all bank messages are suspicious", "Looks genuine — it asks for nothing, has no link, and points you to the number on your card", "Safe only if the amount looks right"],
    answer: 1,
    why: "Real bank alerts inform you; they don't ask you to tap, call a number in the message, or share anything. This one behaves exactly like a genuine alert." },
  { scenario: "Instagram ad:\n\"WORK FROM HOME — Like 3 videos a day, earn ₹2,800 daily! Joining free. First, pay ₹499 'activation deposit' to unlock tasks.\"",
    q: "Easy money?",
    options: ["Yes — ₹499 is small, worth trying", "Scam — real jobs never ask you to pay to start, and nobody pays ₹2,800 for likes", "Fine, if they return the deposit on day one"],
    answer: 1,
    why: "Task scams always start with a small 'deposit' and grow bigger demands. The deposit IS the product they are selling — to you." },
];

/* ============================================================
   UI wiring (browser only)
   ============================================================ */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const ICON_BAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2.5 20h19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.2" fill="currentColor"/></svg>';
  const ICON_GOOD = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const esc = (s) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ----- Tabs ----- */
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => { t.classList.toggle("active", t === tab); t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
      $("panel-link").hidden = tab.dataset.tab !== "link";
      $("panel-msg").hidden = tab.dataset.tab !== "msg";
      $("panel-link").classList.toggle("active", tab.dataset.tab === "link");
      $("panel-msg").classList.toggle("active", tab.dataset.tab === "msg");
    });
  });

  /* ----- Link checker ----- */
  const CIRC = 326.7;
  function runUrlCheck() {
    const value = $("url-input").value;
    const res = analyzeUrl(value);
    const box = $("url-result");
    box.hidden = false;
    const gauge = $("gauge-fg");
    const verdictEl = $("verdict-text");

    if (!res.ok) {
      verdictEl.textContent = "Please paste a link first";
      verdictEl.className = "verdict warn";
      $("verdict-host").textContent = "";
      $("signals-list").innerHTML = "";
      $("score-value").textContent = "–";
      gauge.style.strokeDashoffset = CIRC;
      return;
    }
    verdictEl.textContent = res.verdict;
    verdictEl.className = "verdict " + (res.band === "danger" ? "danger" : res.band === "warn" ? "warn" : "safe");
    $("verdict-host").textContent = res.host ? `Real destination: ${res.host}` : "";
    gauge.style.stroke = res.band === "danger" ? "var(--red)" : res.band === "warn" ? "var(--amber)" : "var(--green)";

    /* animate the number + ring */
    requestAnimationFrame(() => { gauge.style.strokeDashoffset = CIRC * (1 - res.score / 100); });
    const start = performance.now(), dur = 700;
    (function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      $("score-value").textContent = Math.round(res.score * p);
      if (p < 1) requestAnimationFrame(tick);
    })(start);

    $("signals-list").innerHTML = res.signals.length
      ? res.signals.map(s => `<li class="${s.kind === "bad" ? "bad" : "good"}">${s.kind === "bad" ? ICON_BAD : ICON_GOOD}<div><b>${esc(s.title)}</b><span>${esc(s.detail)}</span></div></li>`).join("")
      : `<li class="good">${ICON_GOOD}<div><b>No danger signs found</b><span>The address is clean and normally formed. Still use your judgement before typing passwords.</span></div></li>`;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  $("url-check-btn").addEventListener("click", runUrlCheck);
  $("url-input").addEventListener("keydown", e => { if (e.key === "Enter") runUrlCheck(); });
  document.querySelectorAll("[data-example-url]").forEach(btn => {
    btn.addEventListener("click", () => { $("url-input").value = btn.dataset.exampleUrl; runUrlCheck(); });
  });

  /* ----- Message checker ----- */
  function runMsgCheck() {
    const text = $("msg-input").value.trim();
    const box = $("msg-result");
    box.hidden = false;
    if (!text) {
      $("msg-verdict").textContent = "Please paste a message first";
      $("msg-verdict").className = "verdict warn";
      $("flag-count").textContent = ""; $("msg-preview").textContent = "";
      $("msg-flags").innerHTML = ""; $("msg-advice").hidden = true;
      return;
    }
    const res = analyzeMessage(text);
    const v = $("msg-verdict");
    if (res.level === "scam") { v.textContent = "Very likely a SCAM — do not act on it"; v.className = "verdict danger"; }
    else if (res.level === "careful") { v.textContent = "Be careful — some warning signs"; v.className = "verdict warn"; }
    else { v.textContent = "No red flags found"; v.className = "verdict safe"; }
    $("flag-count").textContent = res.flags.length
      ? `${res.flags.length} warning sign${res.flags.length === 1 ? "" : "s"} found:`
      : "Nothing in this message matches known scam patterns.";

    /* highlight flagged phrases */
    const spans = [];
    res.flags.forEach(f => f.matches.forEach(m => spans.push(m)));
    spans.sort((a, b) => a.start - b.start);
    let html = "", pos = 0;
    for (const s of spans) {
      if (s.start < pos) continue;
      html += esc(text.slice(pos, s.start)) + "<mark>" + esc(text.slice(s.start, s.end)) + "</mark>";
      pos = s.end;
    }
    html += esc(text.slice(pos));
    $("msg-preview").innerHTML = html;

    $("msg-flags").innerHTML = res.flags.map(f =>
      `<li class="bad">${ICON_BAD}<div><b>${esc(f.label)}</b><span>${esc(f.detail)}</span></div></li>`).join("");

    const adv = $("msg-advice");
    adv.hidden = false;
    if (res.level === "clean") {
      adv.className = "advice good";
      adv.innerHTML = "<b>Looks fine.</b> Stay alert anyway — scammers copy real bank messages word for word. If a message ever asks for an OTP, a PIN, or a tap on a link, treat it as fraud no matter how real it looks.";
    } else {
      adv.className = "advice";
      adv.innerHTML = "<b>What to do:</b> Do not tap any link and do not call any number in the message. Open your bank's official app yourself, or call the number printed on the back of your card. If you already sent money, call <b>1930</b> right now and report at <b>cybercrime.gov.in</b>.";
    }
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  $("msg-check-btn").addEventListener("click", runMsgCheck);
  document.querySelectorAll("[data-example-msg]").forEach(btn => {
    btn.addEventListener("click", () => { $("msg-input").value = btn.dataset.exampleMsg; runMsgCheck(); });
  });

  /* ----- Quiz ----- */
  let qi = 0, qScore = 0, answered = false;
  function renderQuiz() {
    const item = QUIZ[qi];
    answered = false;
    $("quiz-step").textContent = `Question ${qi + 1} of ${QUIZ.length}`;
    $("quiz-bar").style.width = `${(qi / QUIZ.length) * 100}%`;
    $("quiz-scenario").textContent = item.scenario;
    $("quiz-q").textContent = item.q;
    $("quiz-feedback").hidden = true;
    $("quiz-next").hidden = true;
    $("quiz-final").hidden = true;
    const box = $("quiz-options");
    box.innerHTML = "";
    item.options.forEach((opt, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "quiz-opt"; b.textContent = opt;
      b.addEventListener("click", () => answerQuiz(i, b));
      box.appendChild(b);
    });
  }
  function answerQuiz(i, btn) {
    if (answered) return;
    answered = true;
    const item = QUIZ[qi];
    const opts = $("quiz-options").children;
    for (let k = 0; k < opts.length; k++) {
      opts[k].disabled = true;
      if (k === item.answer) opts[k].classList.add("correct");
    }
    const right = i === item.answer;
    if (right) qScore++; else btn.classList.add("wrong");
    const fb = $("quiz-feedback");
    fb.hidden = false;
    fb.className = "quiz-feedback " + (right ? "right" : "wrong");
    fb.innerHTML = `<b>${right ? "Sahi jawab!" : "Not quite."}</b> ${esc(item.why)}`;
    $("quiz-bar").style.width = `${((qi + 1) / QUIZ.length) * 100}%`;
    if (qi < QUIZ.length - 1) { $("quiz-next").hidden = false; $("quiz-next").textContent = "Next question"; }
    else { $("quiz-next").hidden = false; $("quiz-next").textContent = "See my score"; }
  }
  $("quiz-next").addEventListener("click", () => {
    if (qi < QUIZ.length - 1) { qi++; renderQuiz(); }
    else {
      $("quiz-next").hidden = true;
      $("quiz-feedback").hidden = true;
      $("quiz-options").innerHTML = "";
      $("quiz-scenario").textContent = "Quiz complete!";
      $("quiz-q").textContent = "";
      $("quiz-step").textContent = "Your result";
      const fin = $("quiz-final");
      fin.hidden = false;
      $("quiz-score").textContent = `${qScore} / ${QUIZ.length}`;
      $("quiz-share").textContent =
        qScore === 6 ? "Perfect score! You are officially scam-proof. Now teach this to your family — they are the real target."
        : qScore >= 4 ? `Solid! I scored ${qScore}/6 on JaalCheck's Spot-the-Phish quiz. Most scams fail the moment you slow down and check.`
        : qScore >= 2 ? `I scored ${qScore}/6 — phishers are better than I thought. Good thing I practised here and not with real money. Try it yourself!`
        : `I scored ${qScore}/6 on Spot-the-Phish. The scammers almost had me — re-read the Stay Safe guide below and try again!`;
      $("quiz-restart").hidden = false;
    }
  });
  $("quiz-restart").addEventListener("click", () => { qi = 0; qScore = 0; $("quiz-restart").hidden = true; renderQuiz(); });
  renderQuiz();
}

/* Node export for testing (ignored by browsers) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { analyzeUrl, analyzeMessage, extractLinks, QUIZ, BRANDS };
}
