
"use client";
import Link from "next/link";
import { ShieldCheck, Type, Moon, Sun, Languages } from "lucide-react";
import { usePrefs } from "./prefs";
import { t } from "@/lib/i18n";

export function Header() {
  const { locale, elder, dark, setLocale, toggleElder, toggleDark } = usePrefs();
  const d = t(locale);
  const nav = [
    { href: "/link-check", label: d.navCheck },
    { href: "/quiz", label: d.navQuiz },
    { href: "/learn", label: d.navLearn },
    { href: "/history", label: d.navHistory },
  ];
  return (
    <header className="sticky top-0 z-40 border-b hairline" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg" aria-label="JaalCheck home">
          <ShieldCheck size={26} style={{ color: "var(--accent)" }} aria-hidden />
          JaalCheck
        </Link>
        <nav className="order-3 flex w-full gap-4 text-[.95rem] sm:order-2 sm:w-auto" aria-label="Main">
          {nav.map(n => <Link key={n.href} href={n.href} className="py-1 hover:underline">{n.label}</Link>)}
        </nav>
        <div className="order-2 ml-auto flex items-center gap-2 sm:order-3">
          <button type="button" className="pill" onClick={() => setLocale(locale === "hi" ? "en" : "hi")}
            aria-label="Language badliye / Change language">
            <Languages size={16} className="mr-1 inline" aria-hidden />{d.language}
          </button>
          <button type="button" className="pill" onClick={toggleElder} aria-pressed={elder}
            aria-label="Elder mode, bade akshar">
            <Type size={16} className="mr-1 inline" aria-hidden />{d.elder}
          </button>
          <button type="button" className="pill" onClick={toggleDark} aria-pressed={dark} aria-label="Dark mode">
            {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t hairline mt-16">
      <div className="mx-auto max-w-5xl px-4 py-10 text-sm muted">
        <p className="font-semibold" style={{ color: "var(--ink)" }}>JaalCheck</p>
        <p className="mt-1 max-w-[68ch]">
          Link ya message check karne ka shaant, bharosemand tareeka. Ye jaanch andaaz hai,
          100% guarantee nahi. Paisa chala gaya ho to turant 1930 par call kijiye.
        </p>
        <nav className="mt-4 flex flex-wrap gap-4" aria-label="Footer">
          <Link href="/methodology" className="hover:underline">Methodology</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
          <Link href="/terms" className="hover:underline">Terms</Link>
          <Link href="/about" className="hover:underline">About</Link>
          <Link href="/api-docs" className="hover:underline">API</Link>
          <Link href="/pricing" className="hover:underline">Pricing</Link>
        </nav>
      </div>
    </footer>
  );
}
