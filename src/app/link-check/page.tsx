
import type { Metadata } from "next";
import { Checker } from "@/components/checker";
import { Emergency } from "@/components/sections";

export const metadata: Metadata = {
  title: "Link check, phishing link checker India",
  description: "Fake KYC, bank aur UPI link ki pehchan. Domain, brand nakal aur umar ki jaanch, wajah ke saath.",
};
export default function LinkCheckPage() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Link check kijiye</h1>
      <p className="mt-3 max-w-[68ch] muted">
        Shak wala link daaliye. Hum naam ki nakal, chhota link, domain ki umar aur asal raasta dekhkar
        score aur uski wajah batayenge.
      </p>
      <div className="mt-7"><Checker initialTab="link" /></div>
      <Emergency />
    </div>
  );
}
