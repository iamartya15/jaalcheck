
import { z } from "zod";
import { QUIZ } from "@/lib/content";
import { err, ok } from "@/lib/server/api";

const Body = z.object({ answers: z.array(z.number().int().min(0).max(5)).length(QUIZ.length) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err("invalid_input", "Saare jawab bhejiye.", 400, parsed.error.flatten());
  const results = QUIZ.map((q, i) => ({ correct: parsed.data.answers[i] === q.answer, why: q.why }));
  return ok({ score: results.filter(r => r.correct).length, total: QUIZ.length, results });
}
