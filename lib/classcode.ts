// A short results code a student copies for the teacher, and the teacher's tally of many codes. No accounts and no
// server: the code holds the student's first-try estimates and the misconception each one matched.
import { SCENARIOS } from "./scenarios";
import { SIGNATURES, diagnose } from "./misconceptions";
import { afterSecondPositive, ppv } from "./bayes";

export type CodeRow = { key: string; diag: string; guess: number; correct: boolean };
export type Student = { name?: string; rows: CodeRow[] };

const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const KEYS = new Set(SCENARIOS.map((s) => s.key));
/** the second-test problem has its own wrong idea, named by the diagnose handler */
const EXTRA: Record<string, string> = { "no-update": "Not updating on the second test", unclassified: "Another wrong estimate (no matching idea)" };
const DIAGS = new Set([...SIGNATURES.map((s) => s.key), ...Object.keys(EXTRA)]);

export function encodeResults(name: string, rows: CodeRow[]): string {
  return "PT1-" + b64(JSON.stringify({ n: name.trim().slice(0, 40) || undefined, r: rows.map((r) => [r.key, r.diag, Math.round(r.guess * 1000) / 10, r.correct ? 1 : 0]) }));
}

/** Reads one code; anything malformed or unknown is dropped. */
export function decodeResults(code: string): Student | null {
  const c = code.trim();
  if (!c.startsWith("PT1-")) return null;
  try {
    const o = JSON.parse(unb64(c.slice(4)));
    if (!o || !Array.isArray(o.r)) return null;
    const rows: CodeRow[] = o.r
      .filter((r: unknown) => Array.isArray(r) && KEYS.has(String(r[0])) && DIAGS.has(String(r[1])) && typeof r[2] === "number" && r[2] >= 0 && r[2] <= 100)
      .map((r: [string, string, number, number]) => ({ key: r[0], diag: r[1], guess: r[2] / 100, correct: r[3] === 1 }));
    return rows.length ? { name: typeof o.n === "string" ? o.n.slice(0, 40) : undefined, rows } : null;
  } catch { return null; }
}

/** Codes pasted one per line (or separated by spaces): per problem, how many tried it, got it right first, and which misconceptions showed. */
export function tally(text: string) {
  // codes pasted from email or chat often come with commas, quotes or a label ("Code: PT1-...,"): take just the code
  const all = text.match(/PT1-[A-Za-z0-9_\-+/=]+/g) ?? [];
  const codes = [...new Set(all)];
  const duplicates = all.length - codes.length;
  const students = codes.map(decodeResults).filter((s): s is Student => s !== null);
  const skipped = codes.length - students.length;
  const name = (k: string) => SIGNATURES.find((s) => s.key === k)?.name ?? EXTRA[k] ?? "Unrecognised answer";
  const problems = SCENARIOS.map((sc) => {
    const rows = students.flatMap((s) => s.rows.filter((r) => r.key === sc.key));
    const counts = new Map<string, number>();
    for (const r of rows) if (!r.correct) counts.set(r.diag, (counts.get(r.diag) ?? 0) + 1);
    const guesses = rows.map((r) => r.guess).sort((a, b) => a - b);
    return {
      key: sc.key, title: sc.title, n: rows.length, right: rows.filter((r) => r.correct).length,
      medianGuess: guesses.length ? (guesses[Math.floor((guesses.length - 1) / 2)] + guesses[Math.floor(guesses.length / 2)]) / 2 : null,
      misconceptions: [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => ({ key: k, name: name(k), count: c })),
    };
  }).filter((p) => p.n > 0);
  return { students: students.length, names: students.map((s) => s.name).filter(Boolean), skipped, duplicates, problems };
}

/**
 * Six made-up students for a teacher to try the tally before a lesson. Each estimate is the value its wrong idea
 * (or the right answer) produces for that problem, so the tally shows the pattern a real class often does:
 * the inverse fallacy on the first problem, fading on later ones, and some students not updating on the second test.
 */
const SAMPLE_PLAN: string[][] = [
  // screening, rapid, drug, newborn, spam, clinic, second
  ["inverse", "correct", "correct", "correct", "correct", "correct", "no-update"],
  ["inverse", "inverse", "correct", "correct", "correct", "correct", "correct"],
  ["one-minus-fpr", "inverse", "correct", "joint", "correct", "correct", "no-update"],
  ["correct", "correct", "correct", "correct", "correct", "correct", "correct"],
  ["base-rate", "inverse", "joint", "correct", "base-rate", "correct", "no-update"],
  ["inverse", "correct", "correct", "correct", "correct", "base-rate", "correct"],
];
export function sampleClassCodes(): string[] {
  return SAMPLE_PLAN.map((plan, i) =>
    encodeResults(`Sample student ${i + 1}`, SCENARIOS.map((sc, k) => {
      const want = plan[k];
      if (sc.twist === "second-test") {
        const guess = want === "correct" ? afterSecondPositive(sc) : ppv(sc);
        return { key: sc.key, diag: want, guess, correct: want === "correct" };
      }
      const sig = SIGNATURES.find((s) => s.key === want)!;
      const guess = sig.value(sc);
      return { key: sc.key, diag: diagnose(sc, guess).key, guess, correct: diagnose(sc, guess).correct };
    })),
  );
}
