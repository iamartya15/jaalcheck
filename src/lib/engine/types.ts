
export type Verdict = "safe" | "suspicious" | "dangerous";
export type Confidence = "low" | "medium" | "high";
export type Severity = "good" | "low" | "medium" | "high" | "critical";

export interface Signal {
  id: string;
  label: string;
  severity: Severity;
  weight: number;
  explanation: string;
}

export interface ScanResult {
  type: "link" | "message";
  risk_score: number;
  confidence: Confidence;
  verdict: Verdict;
  signals: Signal[];
  checks_performed: string[];
  checks_not_performed: string[];
  host?: string;
  registrable_domain?: string;
  highlighted_phrases?: { start: number; end: number; text: string; label: string }[];
  extracted_links?: { url: string; host: string; risk_score: number; verdict: Verdict }[];
  action_card: { title: string; steps: string[] };
  scanned_at: string;
}

export function verdictFor(score: number): Verdict {
  return score >= 60 ? "dangerous" : score >= 25 ? "suspicious" : "safe";
}

export function actionCard(verdict: Verdict): ScanResult["action_card"] {
  if (verdict === "dangerous") return {
    title: "Ruk jaiye. Is par click mat kijiye.",
    steps: [
      "Link ya message ko delete kar dijiye, reply mat kijiye.",
      "Agar paisa ja chuka hai to turant 1930 par call kijiye.",
      "cybercrime.gov.in par complaint darj kijiye.",
      "Bank ka number sirf card ke peeche wala use kijiye.",
    ],
  };
  if (verdict === "suspicious") return {
    title: "Sambhal kar. Pehle khud confirm kijiye.",
    steps: [
      "Link par click karne ke bajaye bank/company ka official app khud kholiye.",
      "OTP, PIN ya CVV kisi ko mat dijiye, bank bhi nahi maangta.",
      "Sure na ho to card ke peeche wale number par call kijiye.",
    ],
  };
  return {
    title: "Koi bada khatra nahi dikha, phir bhi dhyaan rakhiye.",
    steps: [
      "Password ya OTP daalne se pehle address ek baar phir padhiye.",
      "Ye check 100% guarantee nahi hai. Shak ho to official app se jaaiye.",
    ],
  };
}
