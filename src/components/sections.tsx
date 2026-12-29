
"use client";
import Link from "next/link";
import { Phone, Globe, ShieldAlert, ArrowRight } from "lucide-react";
import { STAY_SAFE, TRENDING_SCAMS } from "@/lib/content";
import { usePrefs } from "./prefs";
import { t } from "@/lib/i18n";

export function Emergency() {
  const { locale, elder } = usePrefs();
  const d = t(locale);
  return (
    <section className="card mt-10 p-6 sm:p-8" style={{ borderColor: "var(--danger)" }}
      aria-labelledby="emergency-h">
      <h2 id="emergency-h" className="font-display text-2xl font-semibold sm:text-3xl">{d.emergencyTitle}</h2>
      <p className="mt-2 max-w-[68ch] muted">
        Ghabraiye mat, tez kadam uthaiye. Pehle ghante me report karne se paisa rukne ka chance sabse zyada hota hai.
      </p>
      <ol className="mt-4 list-decimal space-y-2 pl-5">
        <li><b>1930 par turant call kijiye</b>, transaction ki detail taiyaar rakhiye.</li>
        <li>Bank ko bolkar account/card band karwaiye (number sirf card ke peeche wala).</li>
        <li>Message aur number ka screenshot le lijiye, saboot ke kaam aayega.</li>
        <li>cybercrime.gov.in par complaint darj karke acknowledgement number sambhaliye.</li>
      </ol>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href="tel:1930" className={`btn-primary ${elder ? "w-full text-lg" : ""}`}>
          <Phone size={19} aria-hidden />{d.call1930}
        </a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="btn-ghost">
          <Globe size={18} aria-hidden />{d.reportGov}
        </a>
      </div>
    </section>
  );
}

export function StaySafe() {
  const { locale } = usePrefs();
  const d = t(locale);
  return (
    <section className="mt-14" aria-labelledby="staysafe-h">
      <h2 id="staysafe-h" className="font-display text-3xl font-semibold">{d.staySafe}</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {STAY_SAFE.map(card => (
          <article key={card.id} className="card p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <ShieldAlert size={19} style={{ color: "var(--accent)" }} aria-hidden />{card.title}
            </h3>
            <p className="mt-2 muted">{card.body}</p>
            <p className="mt-3 text-sm font-semibold">Pehchan:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm muted">
              {card.spot.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
            <p className="mt-3 text-sm"><b>Kya karein:</b> {card.action}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Trending() {
  return (
    <section className="mt-14" aria-labelledby="trending-h">
      <h2 id="trending-h" className="font-display text-3xl font-semibold">Aajkal ke bade jaal</h2>
      <p className="mt-1 text-sm muted">Haath se chuni list hai, koi live feed ka daava nahi.</p>
      <div className="mt-5 divide-y hairline border-y hairline">
        {TRENDING_SCAMS.map(item => (
          <div key={item.id} className="py-4">
            <p className="font-semibold">{item.title}
              <span className="pill ml-2 text-xs" style={{ color: item.severity === "high" ? "var(--danger)" : "var(--warn)" }}>
                {item.severity === "high" ? "Zyada khatra" : "Beech ka khatra"}
              </span>
            </p>
            <p className="mt-1 muted">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function QuizTeaser() {
  return (
    <section className="card mt-14 p-6 sm:p-8">
      <h2 className="font-display text-3xl font-semibold">Spot the Phish quiz</h2>
      <p className="mt-2 max-w-[68ch] muted">
        6 asli jaise Bharatiya scam. Aap kitne pehchan paate hain? Galti yahan karna muft hai,
        asli paise ke saath mehenga padta hai.
      </p>
      <Link href="/quiz" className="btn-primary mt-5">Quiz kheliye <ArrowRight size={18} aria-hidden /></Link>
    </section>
  );
}
