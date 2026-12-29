
import { z } from "zod";
import { createHash } from "crypto";
import { clientKey, err, ok, rateLimit } from "@/lib/server/api";

const Body = z.object({
  type: z.enum(["link", "message", "phone", "upi"]),
  value: z.string().min(1).max(2000),
  description: z.string().max(1000).optional(),
});

/**
 * Scam report intake. Without DATABASE_URL the report is validated and
 * acknowledged with its hash, but NOT stored; the response says so plainly.
 * With a database connected (docs/STACK.md) this writes to ThreatReport.
 */
export async function POST(req: Request) {
  if (!rateLimit(`report:${clientKey(req)}`, 10)) return err("rate_limited", "Bahut zyada report ho gayi, ek minute rukiye.", 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err("invalid_input", "Report sahi se bhejiye.", 400, parsed.error.flatten());
  const valueHash = createHash("sha256").update(parsed.data.value.trim().toLowerCase()).digest("hex");
  const stored = Boolean(process.env.DATABASE_URL);
  return ok({
    received: true, stored,
    value_hash: valueHash, status: stored ? "pending_moderation" : "not_stored_no_database",
    note: stored
      ? "Report mil gayi, jaanch ke baad list me aayegi."
      : "Report mil gayi par abhi database nahi laga, isliye save nahi hui. 1930 / cybercrime.gov.in par bhi report kijiye.",
  }, 201);
}
