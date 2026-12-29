
import { z } from "zod";
import { analyzeMessageHeuristics, extractLinks } from "@/lib/engine/message";
import { analyzeLinkHeuristics } from "@/lib/engine/link";
import { enrichLink, mergeEnrichment } from "@/lib/server/enrich";
import { clientKey, err, ok, rateLimit } from "@/lib/server/api";

const Body = z.object({
  text: z.string().min(1).max(10000),
  locale: z.enum(["hi", "en"]).default("hi"),
  server_check: z.boolean().default(false),
});

export async function POST(req: Request) {
  if (!rateLimit(`msg:${clientKey(req)}`)) return err("rate_limited", "Bahut zyada check ho gaye, ek minute rukiye.", 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err("invalid_input", "Message sahi se bhejiye.", 400, parsed.error.flatten());
  let result = analyzeMessageHeuristics(parsed.data.text);
  result = { ...result, checks_not_performed: [...result.checks_not_performed,
    "AI context jaanch (opt-in service nahi lagi, message kahin bheja nahi gaya)"] };
  if (parsed.data.server_check) {
    // Enrich the riskiest extracted link only, to stay fast and private.
    const links = extractLinks(parsed.data.text);
    if (links.length) {
      const riskiest = links.map(u => ({ u, r: analyzeLinkHeuristics(u) }))
        .sort((a, b) => b.r.risk_score - a.r.risk_score)[0];
      const enr = await enrichLink(riskiest.u);
      const merged = mergeEnrichment(riskiest.r, enr);
      result = { ...result,
        checks_performed: [...result.checks_performed, ...enr.performed.map(p => `Link: ${p}`)],
        checks_not_performed: [...result.checks_not_performed, ...enr.notPerformed.map(p => `Link: ${p}`)],
        extracted_links: result.extracted_links?.map(l =>
          l.url === riskiest.u ? { ...l, risk_score: merged.risk_score, verdict: merged.verdict } : l),
      };
    }
  } else {
    result = { ...result, checks_not_performed: [...result.checks_not_performed,
      "Link ki server jaanch (aapne band rakhi, message phone par hi raha)"] };
  }
  return ok(result);
}
