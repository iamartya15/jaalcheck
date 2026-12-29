
import { z } from "zod";
import { analyzeLinkHeuristics } from "@/lib/engine/link";
import { enrichLink, mergeEnrichment } from "@/lib/server/enrich";
import { clientKey, err, ok, rateLimit } from "@/lib/server/api";

const Body = z.object({ url: z.string().min(1).max(2048), server_check: z.boolean().default(true) });

export async function POST(req: Request) {
  if (!rateLimit(`link:${clientKey(req)}`)) return err("rate_limited", "Bahut zyada check ho gaye, ek minute rukiye.", 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err("invalid_input", "Link sahi se bhejiye.", 400, parsed.error.flatten());
  const base = analyzeLinkHeuristics(parsed.data.url);
  if (!parsed.data.server_check) {
    return ok({ ...base, checks_not_performed: [...base.checks_not_performed, "Server jaanch (aapne band rakhi)"] });
  }
  const enr = await enrichLink(parsed.data.url);
  return ok(mergeEnrichment(base, enr));
}
