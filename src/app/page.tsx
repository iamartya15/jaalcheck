
"use client";
import { Checker } from "@/components/checker";
import { Emergency, StaySafe, Trending, QuizTeaser } from "@/components/sections";
import { usePrefs } from "@/components/prefs";
import { t } from "@/lib/i18n";
import { ShieldCheck, WifiOff, MessageCircleQuestion } from "lucide-react";

export default function Home() {
  const { locale } = usePrefs();
  const d = t(locale);
  return (
    <div className="py-10 sm:py-14">
      <section className="max-w-[68ch]">
        <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--accent)" }}>
          मुफ़्त · बिना साइन-अप · हिंदी + English
        </p>
        <h1 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{d.tagline}</h1>
        <p className="mt-4 text-lg muted">{d.sub}</p>
        <ul className="mt-5 space-y-2">
          <li className="flex gap-2"><ShieldCheck className="mt-1 shrink-0" size={19} style={{ color: "var(--safe)" }} aria-hidden />{d.private}</li>
          <li className="flex gap-2"><WifiOff className="mt-1 shrink-0" size={19} style={{ color: "var(--safe)" }} aria-hidden />{d.offlineNote}</li>
          <li className="flex gap-2"><MessageCircleQuestion className="mt-1 shrink-0" size={19} style={{ color: "var(--safe)" }} aria-hidden />
            Har score ke saath wajah milti hai, sirf number nahi.</li>
        </ul>
      </section>

      <div className="mt-8"><Checker /></div>

      <section className="mt-14" aria-labelledby="how-h">
        <h2 id="how-h" className="font-display text-3xl font-semibold">{d.howTitle}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["1. Copy kijiye", "Jo link ya message aaya hai use copy kijiye. Click bilkul mat kijiye."],
            ["2. Yahan daaliye", "JaalCheck uske andar ke danger signals khojta hai, phone par hi."],
            ["3. Wajah padhiye", "Score ke saath har sanket ki saaf wajah milti hai, phir faisla aapka."],
          ].map(([h, b]) => (
            <li key={h} className="card p-5"><b>{h}</b><p className="mt-1 muted">{b}</p></li>
          ))}
        </ol>
        <p className="mt-4 text-sm muted">
          Hum nakli bharosa nahi dikhate: koi jhootha user count nahi, koi nakli security seal nahi.
          Jo check nahi ho paya, wo result me saaf likha aata hai.
        </p>
      </section>

      <Trending />
      <StaySafe />
      <QuizTeaser />
      <Emergency />

      <section className="mt-14" aria-labelledby="faq-h">
        <h2 id="faq-h" className="font-display text-3xl font-semibold">Aam sawaal</h2>
        <div className="mt-5 space-y-3">
          {[
            ["Kya ye 100% sahi batata hai?", "Nahi, koi bhi checker 100% nahi hota. Naya jaal kabhi kabhi saaf dikh sakta hai. Isiliye har result me wajah aur bharosa (confidence) dikhta hai, aur shak ho to official app se jaana hi sahi raasta hai."],
            ["Mera message kahin jaata hai kya?", "Phone wali jaanch me kuch bahar nahi jaata. Gehri server jaanch chunein to sirf link jaata hai, message ka text nahi. History sirf aapke phone me rehti hai."],
            ["Bina internet chalega?", "Haan, phone ke andar wali jaanch offline chalti hai. Domain ki umar jaisi server jaanch ke liye internet chahiye, wo result me saaf likha aayega."],
            ["Paisa chala gaya, ab kya?", "Turant 1930 par call kijiye aur bank ko bolkar card/account band karwaiye. Phir cybercrime.gov.in par report kijiye."],
          ].map(([q, a]) => (
            <details key={q} className="card p-5">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
