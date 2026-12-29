
import type { Metadata } from "next";
import { Checker } from "@/components/checker";
import { Emergency } from "@/components/sections";

export const metadata: Metadata = {
  title: "Message check, scam SMS/WhatsApp checker",
  description: "KYC, OTP, UPI collect aur parcel scam message ki pehchan, khatarnak shabd highlight ke saath.",
};
export default function MessageCheckPage() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Message check kijiye</h1>
      <p className="mt-3 max-w-[68ch] muted">
        Poora SMS ya WhatsApp message daaliye. Khatarnak baatein highlight hongi aur message ke
        link ki bhi jaanch hogi.
      </p>
      <div className="mt-7"><Checker initialTab="message" /></div>
      <Emergency />
    </div>
  );
}
