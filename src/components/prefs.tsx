
"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";

interface Prefs {
  locale: Locale; elder: boolean; dark: boolean;
  setLocale: (l: Locale) => void; toggleElder: () => void; toggleDark: () => void;
}
const Ctx = createContext<Prefs>({
  locale: "hi", elder: false, dark: false,
  setLocale: () => {}, toggleElder: () => {}, toggleDark: () => {},
});
export const usePrefs = () => useContext(Ctx);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("hi");
  const [elder, setElder] = useState(false);
  const [dark, setDark] = useState(false);

  const loaded = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jaalcheck-prefs") || "{}");
      if (saved.locale === "en" || saved.locale === "hi") setLocaleState(saved.locale);
      setElder(Boolean(saved.elder)); setDark(Boolean(saved.dark));
    } catch { /* first visit */ }
    loaded.current = true;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.elder = elder ? "on" : "off";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.lang = locale === "hi" ? "hi" : "en";
    if (!loaded.current) return;
    try { localStorage.setItem("jaalcheck-prefs", JSON.stringify({ locale, elder, dark })); } catch { /* private mode */ }
  }, [locale, elder, dark]);

  return (
    <Ctx.Provider value={{
      locale, elder, dark,
      setLocale: setLocaleState,
      toggleElder: () => setElder(v => !v),
      toggleDark: () => setDark(v => !v),
    }}>{children}</Ctx.Provider>
  );
}
