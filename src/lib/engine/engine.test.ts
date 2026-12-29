
import { describe, expect, it } from "vitest";
import { analyzeLinkHeuristics } from "./link";
import { analyzeMessageHeuristics, extractLinks } from "./message";
import { QUIZ } from "@/lib/content";

describe("link heuristics", () => {
  it("official SBI domain scores low", () => {
    const r = analyzeLinkHeuristics("https://www.onlinesbi.sbi");
    expect(r.verdict).toBe("safe");
    expect(r.signals.some(s => s.id === "official-domain")).toBe(true);
  });
  it("fake KYC lookalike scores dangerous", () => {
    const r = analyzeLinkHeuristics("http://sbi-kyc-update.xyz/login");
    expect(r.risk_score).toBeGreaterThanOrEqual(60);
    expect(r.verdict).toBe("dangerous");
  });
  it("brand in subdomain is caught", () => {
    const r = analyzeLinkHeuristics("https://sbi.secure-login.example.com/");
    expect(r.signals.some(s => s.id === "brand-in-subdomain")).toBe(true);
    expect(r.risk_score).toBeGreaterThanOrEqual(45);
  });
  it("shortener is flagged", () => {
    const r = analyzeLinkHeuristics("https://bit.ly/3xYzAbc");
    expect(r.signals.some(s => s.id === "shortener")).toBe(true);
  });
  it("IP host is flagged", () => {
    const r = analyzeLinkHeuristics("http://203.0.113.9/login");
    expect(r.signals.some(s => s.id === "ip-host")).toBe(true);
  });
  it("punycode is flagged", () => {
    const r = analyzeLinkHeuristics("https://xn--pple-43d.com/");
    expect(r.signals.some(s => s.id === "punycode")).toBe(true);
  });
  it("@ trick is flagged", () => {
    const r = analyzeLinkHeuristics("https://sbi.co.in@evil.example.com/");
    expect(r.signals.some(s => s.id === "at-trick")).toBe(true);
    expect(r.host).toBe("evil.example.com");
  });
  it("dangerous scheme is dangerous", () => {
    const r = analyzeLinkHeuristics("javascript:alert(1)");
    expect(r.verdict).toBe("dangerous");
  });
  it("typosquat of paytm is caught", () => {
    const r = analyzeLinkHeuristics("https://paytrn.example.com/");
    expect(r.risk_score).toBeGreaterThanOrEqual(25);
  });
  it("plain genuine site is not punished", () => {
    const r = analyzeLinkHeuristics("https://en.wikipedia.org/wiki/Phishing");
    expect(r.verdict).toBe("safe");
  });
  it("every signal has a Hinglish explanation", () => {
    const r = analyzeLinkHeuristics("http://hdfc-kyc-verify.top/update");
    for (const s of r.signals) expect(s.explanation.length).toBeGreaterThan(20);
  });
});

describe("message heuristics", () => {
  it("KYC block scam is dangerous with highlighted phrases", () => {
    const r = analyzeMessageHeuristics(
      "Dear customer, aapka account 24 hours me BLOCK ho jayega. KYC expired. Turant update karo: http://sbi-kyc-update.xyz/login");
    expect(r.verdict).toBe("dangerous");
    expect(r.highlighted_phrases!.length).toBeGreaterThan(0);
    expect(r.extracted_links!.length).toBe(1);
  });
  it("OTP ask is critical", () => {
    const r = analyzeMessageHeuristics("Sir bank se bol raha hoon, OTP share kijiye jo abhi aaya hai.");
    expect(r.signals.some(s => s.id === "otp-ask" && s.severity === "critical")).toBe(true);
    expect(r.verdict).toBe("dangerous");
  });
  it("UPI collect request fraud is critical", () => {
    const r = analyzeMessageHeuristics("Refund lene ke liye collect request approve karo, paisa receive ho jayega.");
    expect(r.signals.some(s => s.id === "collect-request")).toBe(true);
  });
  it("genuine bank alert stays clean", () => {
    const r = analyzeMessageHeuristics(
      "Rs. 1,250.00 debited from A/c ending 4321 at AMAZON. Aapne nahi kiya to card par diye number par call karein.");
    expect(r.verdict).toBe("safe");
  });
  it("part-time job lure is flagged", () => {
    const r = analyzeMessageHeuristics("Work from home, like videos and earn Rs 2800 daily. Pehle 499 activation deposit bharo.");
    expect(r.risk_score).toBeGreaterThanOrEqual(25);
  });
  it("electricity scam is flagged", () => {
    const r = analyzeMessageHeuristics("Bijli bill pending hai, aaj raat connection kat jayegi. Turant pay karo.");
    expect(r.signals.some(s => s.id === "electricity-scam")).toBe(true);
  });
  it("extractLinks finds bare scam domains", () => {
    expect(extractLinks("yahan jao sbi-kyc.xyz/login abhi")).toContain("sbi-kyc.xyz/login");
  });
});

describe("quiz content", () => {
  it("has 6 questions with valid answers", () => {
    expect(QUIZ).toHaveLength(6);
    for (const q of QUIZ) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.why.length).toBeGreaterThan(30);
    }
  });
});
