
# Methodology

## Link pipeline
1. Normalize (scheme, lowercase host), reject dangerous schemes outright.
2. On-phone heuristics (20+ signals): IP host, punycode, @ trick, shorteners,
   sketchy TLDs, brand impersonation in subdomain/domain/path, typosquats and
   leetspeak lookalikes, subdomain stuffing, hyphens, length, http vs https,
   ports, encoding, random subdomains, pressure keywords, digits, nested
   redirects, chat-app job lures. Official brand domains reduce the score.
3. Server enrichment (opt-in): DNS existence, RDAP domain age (<7d high risk,
   <30d medium), SSRF-guarded redirect chain (max 5 hops).
4. Env-gated threat intel: Google Safe Browsing, VirusTotal, URLScan, Python
   feature scorer. Absent key = listed as not performed, confidence drops.
5. Fusion: weighted sum clamped 0-100. 60+ dangerous, 25+ suspicious.

## Message pipeline
India-specific patterns: OTP/PIN ask, UPI collect request, QR-receive,
account-block threat, urgency, KYC, prize bait, small-fee, fake customer care
numbers, debit scare, job lure, legal/digital-arrest threat, government
impersonation, parcel fee, electricity bill, screen-share. Every extracted
link runs through the link pipeline. Phrases are highlighted with offsets.

## Limits, stated plainly
- Heuristics miss brand-new scams that look clean. No score is a guarantee.
- Domain age needs RDAP coverage; some TLDs do not answer.
- Redirect checks use HEAD; some servers refuse, reported as not performed.
- Explanations are Hinglish in both locales today.
