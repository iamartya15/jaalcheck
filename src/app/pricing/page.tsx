
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Pricing", description: "JaalCheck muft hai. Pro tab aayega jab asal suvidha hogi." };
export default function PricingPage() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-semibold">Pricing, sidhi baat</h1>
      <p className="mt-3 max-w-[68ch] muted">
        Aaj JaalCheck poori tarah muft hai. Hum us cheez ke paise nahi maangte jo abhi bani hi nahi.
      </p>
      <div className="mt-8 divide-y hairline border-y hairline">
        {[
          ["Muft (aaj live)", "Link + message check, wajah ke saath score, quiz, history is phone par, WhatsApp card, offline jaanch.", "₹0"],
          ["Pro (baad me, jab bane)", "Account sync, bulk check ki badi seema, API key, parivaar ke liye watchlist. Keemat tab batayenge jab ye sach me chalega.", "Abhi nahi"],
          ["College / business", "Cyber jagrukta campaign aur bulk jaanch ke liye sampark kijiye, pehle baat hogi, phir keemat.", "Baat karke"],
        ].map(([name, desc, price]) => (
          <div key={name} className="flex flex-wrap items-baseline gap-3 py-5">
            <div className="min-w-[240px] flex-1"><b>{name}</b><p className="muted">{desc}</p></div>
            <span className="tnum text-xl font-bold">{price}</span>
          </div>
        ))}
      </div>
      <Link href="/link-check" className="btn-primary mt-8">Muft check kijiye</Link>
    </div>
  );
}
