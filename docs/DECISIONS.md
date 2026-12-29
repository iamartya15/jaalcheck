
# Decisions

1. **Honesty over impressiveness.** No fake user counts, trust seals, accuracy
   claims, or checks. Anything not run appears in `checks_not_performed` and
   lowers confidence. This is the product's core trust mechanism.
2. **Guest-first, local history.** Accounts need a database the user has not
   provisioned. History lives in localStorage with search/filter/CSV; shareable
   reports are sanitized URL payloads (score + signals, raw text only with an
   explicit consent tick). Prisma schema + env gates are ready for Supabase/Neon.
3. **Typed i18n dictionary instead of next-intl.** Two locales, one default
   Hinglish voice. next-intl's routing/middleware weight buys nothing here yet.
   Engine explanations remain Hinglish in English mode; methodology page says so.
4. **No shadcn/Radix/Framer/Recharts/Zustand.** Small component surface,
   low-end Android first. Gauge is SVG, motion is CSS with reduced-motion
   support, state is React + localStorage.
5. **Example scam links use example domains.** The brief asked for a real
   historical phishing URL; sending elderly users to a live phishing site, even
   as an example, is unsafe. Examples are labelled and use `.example` patterns
   that still trigger the same signals. Safety deviation, deliberate.
6. **Transparent feature scorer, not fake ML.** Hand-weighted, inspectable,
   labelled "not trained ML" in its own API response. Upgrade path: collect
   labelled URLs (phish feeds + confirmed reports), train gradient boosting,
   export ONNX, serve behind the same `/score` contract.
7. **SSRF-guarded enrichment.** Redirect following resolves DNS first and
   refuses private/loopback targets, max 5 hops, HEAD only, 3.5s timeouts.
   A link checker must never become an internal-network probe.
8. **Message text never leaves the phone by default.** Server check for
   messages enriches only the riskiest extracted link, never the text.
   LLM context layer is not wired; it is listed as not performed.
9. **OCR stub, honestly labelled.** Tesseract.js would add megabytes for the
   exact users on slow networks. Paste-text path covers the same checks today.
10. **Light editorial default.** Saffron accent only for meaning/action.
    Dark and Elder modes are toggles, persisted, layout-safe.
