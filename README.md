# JaalCheck — Phishing Link & Scam Message Checker for India

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)

**🔴 Live demo: [jaalcheck.embarko.app](https://jaalcheck.embarko.app)**
**Paste any link or message. Know in seconds if it's a scam — and exactly why.**

## The problem

Indians lose crores of rupees every year to phishing links and scam SMS/WhatsApp messages: fake "KYC expired" warnings, bank-account-block threats, UPI cashback lures, fake customer-care numbers. The victims are rarely careless — they are non-technical users (parents, grandparents, small shopkeepers) who simply cannot tell a fake link from a real one, and every warning they find online is written in jargon.

JaalCheck fixes that: anyone can paste a link or a full message and instantly get a plain-language verdict — *Looks Safe*, *Be Careful*, or *High Risk — Do Not Open* — with every danger sign explained in simple words.

## Features

- **Link Checker** — a heuristic engine with 17 distinct signals: IP-address hosts, punycode (`xn--`) addresses, the `@` hiding trick, URL shorteners, cheap throwaway TLDs, brand impersonation (SBI, HDFC, Paytm, Amazon… appearing on domains that are not theirs), lookalike/typosquat spellings (`paypa1`, `amaz0n`, `rnicrosoft`), subdomain stuffing, excessive hyphens, over-long URLs, missing HTTPS, unusual ports, heavy %-encoding, pressure keywords (kyc / verify / suspended / cashback…), digit-stuffed domains, and links hidden inside other links. One-click example buttons included.
- **Message Checker** — detects threat/urgency language, KYC lures, OTP/PIN/CVV asks, prize & lottery bait, "pay a small fee first" traps, fake customer-care numbers, UPI collect-request fraud and debit scares. Any link inside the message is run through the full link engine. The message is shown back with the suspicious phrases **highlighted**, plus clear advice (call **1930**, report at **cybercrime.gov.in**, use the number on your card).
- **Spot the Phish quiz** — 6 realistic Indian scenarios (fake KYC SMS, OTP call, QR-code "refund", fake customer-care number, a genuine bank alert, a task-scam ad) with instant feedback, explanations and a final share-worthy score line.
- **Stay Safe guide** — six compact cards covering UPI collect-request fraud, fake KYC, the QR-code rule (scanning only *pays*), fake customer-care numbers from Google, the OTP rule, and what to do in the first minutes after being scammed.

Everything runs **100% in the browser**. Nothing pasted is uploaded anywhere — there is no server, no analytics, no tracking. It works offline once loaded.

## How the scoring works

Each danger signal adds weighted points (a shortened link +40, brand impersonation +35–45, an OTP ask is an instant critical flag in messages, and so on); a match with a brand's *real* domain subtracts points. The total is clamped to 0–100:

| Score | Verdict |
|---|---|
| 0–24 | **Looks Safe** (green) |
| 25–59 | **Be Careful** (amber) |
| 60–100 | **High Risk — Do Not Open** (red) |

The engine was hand-tested against real-world style samples (verified during development):

| Test URL | Score | Verdict |
|---|---|---|
| `https://www.google.com` | 0 | Looks Safe |
| `https://www.sbi.co.in/` | 0 | Looks Safe |
| `https://www.hdfcbank.com/personal/payments` | 0 | Looks Safe |
| `https://www.amazon.in/dp/B09G9BL5CP?ref_=nav_ya_signin` | 10 | Looks Safe |
| `http://sbi-kyc-update.xyz/login/verify?account=suspended` | 84 | High Risk |
| `http://203.0.113.45/hdfc-secure/verify.php` | 96 | High Risk |
| `https://bit.ly/3XyZ9kQ` | 40 | Be Careful (destination hidden) |
| `https://xn--pple-43d.com/apple-id/verify` | 70 | High Risk |
| `https://hdfcbank.account-verify.ru/login` | 63 | High Risk |
| `http://paytm-cashback-winner.top/claim` | 78 | High Risk |

Sample messages: a "KYC expired, share your OTP" SMS is flagged as a scam with 5 warning signs; a "won ₹50,000 cashback, pay ₹499 fee, call this number" message is flagged with 3; a genuine OTP SMS ("Do not share it with anyone") and a genuine debit alert both correctly come back clean.

**Honesty note:** these are educational heuristics, not a guarantee. A clean result means *no known danger signs were found* — it cannot prove a link is genuine. When in doubt, never tap the link: open the bank's official app directly.

## Tech stack

- Pure **HTML + CSS + vanilla JavaScript** — zero dependencies, zero frameworks, zero build step
- No CDNs, no external fonts or images (inline SVG icons + system font stack), so it loads instantly and works on GitHub Pages, Netlify, or straight from a file

## How to run

- **Easiest:** open `index.html` in any browser.
- **Local server:** `python3 -m http.server` in this folder, then visit `http://localhost:8000`.
- **Deploy:** drop the folder on any static host (GitHub Pages: push and enable Pages on the repo).

## Files

| File | What it is |
|---|---|
| `index.html` | Page structure: hero + checker, quiz, Stay Safe guide |
| `styles.css` | Dark ink theme, verdict colours, responsive layout |
| `app.js` | Link engine, message engine, quiz logic and all UI wiring |

---

Built by **Amartya Kushwaha** for the **JioCoder Hackathon 2026**.

## License

See [LICENSE](LICENSE) for the license terms.
