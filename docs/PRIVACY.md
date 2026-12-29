
# Privacy

- On-phone checks send nothing anywhere.
- Server link check sends only the link. Message server check sends only the
  riskiest extracted link, never the message text.
- History is localStorage on the user's device, deletable in one tap.
- Shareable reports carry score + signals; preview text only with consent.
- Scam reports are hashed (SHA-256). Without a database they are not stored,
  and the API response says so.
- No analytics, no ads, no data sale. Sentry/PostHog are env-gated and off.
- When accounts launch: raw input is never stored by default (hash + optional
  consented preview), with a hard delete path per DPDP. Schema enforces this.
