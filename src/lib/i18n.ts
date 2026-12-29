
export type Locale = "hi" | "en";
export const LOCALES: Locale[] = ["hi", "en"];

/**
 * Typed dictionary i18n (see docs/DECISIONS.md for why not next-intl).
 * "hi" is the default Hinglish voice with Devanagari where it helps;
 * "en" is plain English. Engine explanations stay Hinglish in both for now,
 * which the methodology page states honestly.
 */
const dict = {
  hi: {
    tagline: "Link asli hai ya jaal hai?",
    sub: "WhatsApp, SMS ya email par aaya koi bhi ajeeb link ya message, pehle yahan check kijiye, phir click kijiye.",
    private: "100% private, bina sign-up. Kuch bhi aapke phone se bahar nahi jaata, jab tak aap khud server check na chunein.",
    linkTab: "Link check", messageTab: "Message check",
    linkPlaceholder: "Link yahan paste kijiye, jaise sbi-kyc-update.xyz",
    messagePlaceholder: "Poora message yahan paste kijiye…",
    check: "Check kijiye", checking: "Jaanch ho rahi hai…",
    examples: "Example dekhiye:",
    whyScore: "Score kyun mila?",
    notChecked: "Kya check nahi ho paya",
    checked: "Kya check hua",
    confidence: "Bharosa",
    riskScore: "Risk score",
    shareWhatsApp: "WhatsApp par bhejjiye",
    shareReport: "Report link banaiye",
    navCheck: "Check", navQuiz: "Quiz", navSafe: "Surakshit rahiye", navLearn: "Seekhiye", navHistory: "History",
    elder: "Bade akshar", dark: "Dark", language: "EN",
    emergencyTitle: "Galti se click ho gaya ya paisa chala gaya?",
    call1930: "1930 par call kijiye (muft, 24x7)",
    reportGov: "cybercrime.gov.in par report kijiye",
    staySafe: "6 bade jaal, pehchaniye",
    howTitle: "Ye kaise kaam karta hai?",
    offlineNote: "Internet na ho to bhi phone ke andar wali jaanch chalti hai.",
  },
  en: {
    tagline: "Is this link real, or a trap?",
    sub: "Paste any suspicious link or message from WhatsApp, SMS or email. Check first, tap later.",
    private: "100% private, no sign-up. Nothing leaves your phone unless you choose the server check.",
    linkTab: "Link check", messageTab: "Message check",
    linkPlaceholder: "Paste the link here, e.g. sbi-kyc-update.xyz",
    messagePlaceholder: "Paste the full message here…",
    check: "Check now", checking: "Checking…",
    examples: "Try an example:",
    whyScore: "Why this score?",
    notChecked: "What we could not check",
    checked: "What we checked",
    confidence: "Confidence",
    riskScore: "Risk score",
    shareWhatsApp: "Share on WhatsApp",
    shareReport: "Create report link",
    navCheck: "Check", navQuiz: "Quiz", navSafe: "Stay safe", navLearn: "Learn", navHistory: "History",
    elder: "Big text", dark: "Dark", language: "हिंदी",
    emergencyTitle: "Already clicked, or money is gone?",
    call1930: "Call 1930 (free, 24x7)",
    reportGov: "Report at cybercrime.gov.in",
    staySafe: "The 6 big traps, learn to spot them",
    howTitle: "How does this work?",
    offlineNote: "Even without internet, the on-phone checks still work.",
  },
} as const;

export type Dict = typeof dict.hi;
export function t(locale: Locale): Dict { return dict[locale] as Dict; }
