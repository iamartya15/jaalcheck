
import { z } from "zod";
import { analyzeLinkHeuristics } from "@/lib/engine/link";
import { analyzeMessageHeuristics } from "@/lib/engine/message";
import { clientKey, err, ok, rateLimit } from "@/lib/server/api";

const Body = z.object({
  items: z.array(z.object({
    type: z.enum(["link", "message"]),
    value: z.string().min(1).max(10000),
  })).min(1).max(20),
});

export async function POST(req: Request) {
  if (!rateLimit(`bulk:${clientKey(req)}`, 10)) return err("rate_limited", "Bulk check ki seema ho gayi, ek minute rukiye.", 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err("invalid_input", "Ek baar me zyada se zyada 20 cheezein bhejiye.", 400, parsed.error.flatten());
  const results = parsed.data.items.map(item => {
    const r = item.type === "link" ? analyzeLinkHeuristics(item.value) : analyzeMessageHeuristics(item.value);
    return { ...r, checks_not_performed: [...r.checks_not_performed, "Server jaanch (bulk me band hai, tez rakha gaya hai)"] };
  });
  return ok({ results });
}
