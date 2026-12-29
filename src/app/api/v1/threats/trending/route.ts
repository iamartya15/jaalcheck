
import { TRENDING_SCAMS } from "@/lib/content";
import { ok } from "@/lib/server/api";

/** Curated static list, labelled as such. A realtime feed needs Supabase/Firebase keys. */
export async function GET() {
  return ok({ items: TRENDING_SCAMS, feed: "curated_static", note: "Ye haath se chuni list hai, live feed nahi." });
}
