
import type { Metadata } from "next";
export const metadata: Metadata = { title: 'Terms', description: 'JaalCheck istemal ki shartein, saaf shabdon me.' };
export default function Page() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Terms</h1>
      <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed">

        <p>JaalCheck ek madadgaar jaanch hai, suraksha ki guarantee nahi. Score andaaz hai. Bade faisle, paisa bhejna, password daalna, hamesha official app/site se khud confirm karke kijiye.</p>
        <p>Is service ka galat istemal, jaise thagi ke link ko parakh-parakh kar behtar banana, mana hai. API ki seema todne par access roka ja sakta hai.</p>
        <p>Service jaisi hai waisi di jaati hai. Link check ke bawajood hue nuksaan ke liye pehla kadam hamesha 1930 aur aapka bank hai.</p>

      </div>
    </div>
  );
}
