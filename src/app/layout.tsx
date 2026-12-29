
import type { Metadata, Viewport } from "next";
import { Inter, Fraunces, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { PrefsProvider } from "@/components/prefs";
import { Header, Footer } from "@/components/header";
import { ServiceWorkerRegister } from "@/components/sw-register";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "JaalCheck, link asli hai ya jaal hai?", template: "%s | JaalCheck" },
  description: "WhatsApp, SMS ya email ka shak wala link ya message pehle check kijiye. UPI, KYC, OTP aur parcel scam ki pehchan, saaf Hinglish me, bina sign-up.",
  keywords: ["phishing link checker India", "scam message checker", "fake KYC link check",
    "UPI scam checker", "link asli hai ya jaal"],
  openGraph: { title: "JaalCheck, link asli hai ya jaal hai?", type: "website", locale: "hi_IN",
    description: "Shak wala link ya message pehle check kijiye, phir click kijiye." },
  twitter: { card: "summary_large_image", title: "JaalCheck", description: "Link asli hai ya jaal hai? Pehle check kijiye." },
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#FAFAF8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "SoftwareApplication",
    name: "JaalCheck", applicationCategory: "SecurityApplication", operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    description: "Phishing link and scam message checker for India, in plain Hinglish.",
  };
  return (
    <html lang="hi" data-theme="light" data-elder="off"
      className={`${inter.variable} ${fraunces.variable} ${devanagari.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <PrefsProvider>
          <Header />
          <main className="mx-auto max-w-5xl px-4">{children}</main>
          <Footer />
        </PrefsProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
