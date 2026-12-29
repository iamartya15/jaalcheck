
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JaalCheck, link asli hai ya jaal hai?",
    short_name: "JaalCheck",
    description: "Shak wala link ya message pehle check kijiye, phir click kijiye.",
    start_url: "/", display: "standalone",
    background_color: "#FAFAF8", theme_color: "#B45309",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
