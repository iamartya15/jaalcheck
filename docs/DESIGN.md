
# Design

Calm authority, editorial, light default. Tokens live in
`src/app/globals.css` (canvas #FAFAF8, surface #FFFFFF, ink #141413,
accent saffron #B45309 for AA contrast on white, safe #047857,
danger #B91C1C, focus #2563EB; dark theme per brief). Colour only conveys
meaning: verdict, severity, action. No glassmorphism, gradients, neon,
emoji UI, or fake seals.

Type: Inter UI + Fraunces display accent + Noto Sans Devanagari, self-hosted
via next/font. 4px grid, 10px card radius, 999px pills, hairline borders,
one soft shadow max.

Elder Mode: base font x1.25 (17px to 21.25px), 56px tap targets, stronger
muted-text contrast, full-width 1930 button, persisted in localStorage.
Dark mode is an optional toggle. Risk gauge is an SVG ring with a restrained
radar sweep while scanning; `prefers-reduced-motion` disables both.
WCAG 2.2 AA targets: visible focus rings, aria-live results, semantic
landmarks, contrast-checked tokens.
