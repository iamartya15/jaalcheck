
import type { Metadata } from "next";
export const metadata: Metadata = { title: 'Methodology', description: 'JaalCheck score kaise banta hai.' };
export default function Page() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Methodology</h1>
      <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed">

        <p><b>Phone wali jaanch:</b> link ke 20+ sanket, naam ki nakal, chhota link, ajeeb domain ending, dabav wale shabd. Message me OTP maang, KYC jaal, UPI collect, parcel/bijli scam jaise Bharatiya pattern.</p>
        <p><b>Server jaanch (aap chunein tab):</b> domain kitna purana hai (RDAP), domain asal me hai ya nahi (DNS), aur link ghumakar aakhir me kahan le jaata hai. Private andar ke address par hum kabhi nahi jaate.</p>
        <p><b>Threat list:</b> Google Safe Browsing, VirusTotal aur URLScan tab judte hain jab unki API key lagi ho. Key na ho to result me &quot;check nahi ho paya&quot; saaf dikhta hai aur bharosa kam ho jaata hai.</p>
        <p><b>Score:</b> har sanket ka wazan judta hai, 0 se 100 tak. 60+ khatra, 25+ sambhaliye. Official domain milne par score ghat-ta hai. Koi bhi score pakka saboot nahi hai, naya jaal saaf dikh sakta hai.</p>
        <p><b>Bhasha:</b> wajah abhi Hinglish me hai, English mode me bhi. Devanagari wajah aana baaki hai, hum isey chhupate nahi.</p>

      </div>
    </div>
  );
}
