
"use client";
import { useState } from "react";
import { QUIZ } from "@/lib/content";
import { Share2, RotateCcw } from "lucide-react";

export default function QuizPage() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const done = i >= QUIZ.length;
  const score = answers.filter((a, k) => a === QUIZ[k].answer).length;

  if (done) {
    const line = score === 6 ? "Poora score. Ab ye apne parivaar ko sikhaiye, asal nishana wahi hain."
      : score >= 4 ? "Mazboot pehchan hai. Thag tabhi jeet-ta hai jab hum jaldi karte hain."
      : "Achha hua galti yahan hui, asli paise ke saath nahi. Stay Safe guide padhkar phir try kijiye.";
    return (
      <div className="py-12">
        <h1 className="font-display text-4xl font-semibold">Aapka score: <span className="tnum">{score} / {QUIZ.length}</span></h1>
        <p className="mt-3 max-w-[68ch] muted">{line}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn-primary" target="_blank" rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`Maine JaalCheck ke Spot-the-Phish quiz me ${score}/${QUIZ.length} score kiya. Aap kitne scam pehchan sakte hain?`)}`}>
            <Share2 size={18} aria-hidden />WhatsApp par bhejjiye
          </a>
          <button type="button" className="btn-ghost" onClick={() => { setI(0); setAnswers([]); setPicked(null); }}>
            <RotateCcw size={18} aria-hidden />Phir kheliye
          </button>
        </div>
      </div>
    );
  }

  const item = QUIZ[i];
  return (
    <div className="py-10">
      <p className="text-sm font-semibold muted">Sawaal {i + 1} / {QUIZ.length}</p>
      <div className="mt-2 h-2 rounded-full" style={{ background: "var(--border)" }} aria-hidden>
        <div className="h-2 rounded-full" style={{ width: `${(i / QUIZ.length) * 100}%`, background: "var(--accent)", transition: "width .3s" }} />
      </div>
      <h1 className="font-display mt-6 text-3xl font-semibold">Spot the Phish</h1>
      <div className="card mt-5 whitespace-pre-line p-5">{item.scenario}</div>
      <p className="mt-5 font-semibold">{item.question}</p>
      <div className="mt-3 space-y-2">
        {item.options.map((opt, k) => {
          const state = picked === null ? "" : k === item.answer ? "correct" : k === picked ? "wrong" : "";
          return (
            <button key={k} type="button" disabled={picked !== null}
              onClick={() => setPicked(k)}
              className="card block w-full p-4 text-left"
              style={state === "correct" ? { borderColor: "var(--safe)", background: "var(--safe-bg)" }
                : state === "wrong" ? { borderColor: "var(--danger)", background: "var(--danger-bg)" } : undefined}>
              {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="rise mt-5" aria-live="polite">
          <p className="card p-5"><b>{picked === item.answer ? "Sahi jawab." : "Ye wala jaal tha."}</b> {item.why}</p>
          <button type="button" className="btn-primary mt-4"
            onClick={() => { setAnswers([...answers, picked]); setPicked(null); setI(i + 1); }}>
            {i === QUIZ.length - 1 ? "Score dekhiye" : "Agla sawaal"}
          </button>
        </div>
      )}
    </div>
  );
}
