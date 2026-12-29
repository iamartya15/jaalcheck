
import type { Metadata } from "next";
export const metadata: Metadata = { title: 'Privacy', description: 'JaalCheck kya data rakhta hai aur kya nahi.' };
export default function Page() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Privacy</h1>
      <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed">

        <p><b>Sidhi baat:</b> phone wali jaanch me aapka link ya message kahin nahi jaata. Gehri server jaanch aap chunein to sirf link server ko jaata hai, message ka text nahi.</p>
        <p>History sirf aapke phone/browser me rehti hai. Report link me sirf score aur wajah hoti hai, message ki jhalak tabhi jaati hai jab aap khud tick karein.</p>
        <p>Scam report me asal value ka hash banta hai. Database na laga ho to report save hi nahi hoti, aur jawab me ye saaf likha aata hai.</p>
        <p>Hum aapka data bechte nahi, vigyapan ke liye istemal nahi karte. History kabhi bhi History page se ek tap me mita sakte hain.</p>
        <p>Account wala feature aane par DPDP ke hisaab se data mitane ka raasta account settings me hoga. Tab tak account hai hi nahi, isliye server par aapka personal data bhi nahi hai.</p>

      </div>
    </div>
  );
}
