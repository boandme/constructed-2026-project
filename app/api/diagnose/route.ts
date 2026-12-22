import { NextResponse } from "next/server";
import { afterSecondPositive, naturalFrequencies, ppv } from "@/lib/bayes";
import { diagnose } from "@/lib/misconceptions";
import { SCENARIOS } from "@/lib/scenarios";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Request body must be JSON." }, { status: 400 });
  }
  const s = SCENARIOS.find((x) => x.key === b.scenario);
  const a = typeof b.answer === "number" && Number.isFinite(b.answer) ? Math.min(1, Math.max(0, b.answer)) : null;
  if (!s || a === null) return NextResponse.json({ ok: false, error: "Send a scenario key and an answer between 0 and 1." }, { status: 400 });
  if (s.twist === "second-test") {
    const truth = afterSecondPositive(s);
    const first = ppv(s);
    const near = (v: number) => Math.abs(a - v) <= Math.max(0.05, 0.15 * v);
    const d = near(truth)
      ? { key: "correct", name: "Correct reasoning", correct: true, feedback: "Right. After the first positive, the chance becomes the new starting point; the second positive updates it again." }
      : near(first)
        ? { key: "no-update", name: "Not updating on the second test", correct: false, feedback: "That's the chance after one positive. The second independent positive is new evidence: start from the first answer and update again." }
        : near(s.sens * s.sens)
          ? { key: "inverse", name: "Confusing sensitivity with the chance of having the condition", correct: false, feedback: "Multiplying sensitivities answers a different question: how likely two positives are IF someone has the condition." }
          : { key: "unclassified", name: a > truth ? "Overestimating" : "Underestimating", correct: false, feedback: "Use the frequency tree twice: first find the positives, then imagine testing only them again." };
    return NextResponse.json({ ok: true, diagnosis: { ...d, truth, error: a - truth }, frequencies: naturalFrequencies(s), second: naturalFrequencies({ ...s, prev: first }, naturalFrequencies(s).positives) });
  }
  return NextResponse.json({ ok: true, diagnosis: diagnose(s, a), frequencies: naturalFrequencies(s) });
}
