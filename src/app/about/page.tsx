
import type { Metadata } from "next";
export const metadata: Metadata = { title: 'About', description: 'JaalCheck kyun banaya gaya.' };
export default function Page() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">About</h1>
      <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed">

        <p>JaalCheck isliye bana kyunki Bharat me thagi link aur message se hoti hai, aur uska nishana aksar wo log hain jo technology me naye hain, maa-baap, dada-dadi.</p>
        <p>Isliye bhasha Hinglish hai, akshar bade ho sakte hain, aur har score ke saath wajah milti hai. Darana maksad nahi hai, shaant karke sahi kadam batana hai.</p>
        <p>Hum nakli bharosa nahi dikhate: na jhoothe user count, na nakli security seal, na 100% ka daava. Jo check nahi hua, wo saaf likha aata hai.</p>

      </div>
    </div>
  );
}
