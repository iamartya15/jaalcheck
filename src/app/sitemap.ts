
import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", "/link-check", "/message-check", "/quiz", "/learn", "/api-docs",
    "/pricing", "/privacy", "/terms", "/about", "/methodology"]
    .map(p => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
}
