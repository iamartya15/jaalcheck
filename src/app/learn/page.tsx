
import type { Metadata } from "next";
import { StaySafe, Emergency, Trending } from "@/components/sections";

export const metadata: Metadata = {
  title: "Seekhiye, UPI, KYC, OTP scam ki pehchan",
  description: "UPI collect fraud, fake KYC, QR scam, fake customer care aur OTP ke niyam, saaf Hinglish me.",
};
export default function LearnPage() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Seekhiye, jaal pehchaniye</h1>
      <p className="mt-3 max-w-[68ch] muted">
        Thag ki sabse badi taakat jaldi aur dar hai. Ye 6 jaal samajh liye to zyadatar thagi
        pehle kadam par ruk jayegi.
      </p>
      <div className="card mt-7 p-6">
        <h2 className="font-semibold">Yaad rakhiye, 3 sawaal</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Kya ye mujhe jaldi ya dar se kuch karwa raha hai?</li>
          <li>Kya ye OTP, PIN ya paisa maang raha hai?</li>
          <li>Kya link ka domain asli company ka hai, akshar-akshar padha?</li>
        </ol>
        <p className="mt-3 muted">Ek bhi jawab haan hai to ruk jaiye, official app khud kholiye.</p>
      </div>
      <StaySafe />
      <Trending />
      <Emergency />
    </div>
  );
}
