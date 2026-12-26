// A short results code a student copies for the teacher, and the teacher's tally of many codes. No accounts and no
// server: the code holds the student's first-try estimates and the misconception each one matched.
import { SCENARIOS } from "./scenarios";
import { SIGNATURES, diagnose } from "./misconceptions";
import { afterSecondPositive, ppv } from "./bayes";
import { CHALLENGES, answer, fmt, isRight } from "./challenge";

export type CodeRow = { key: string; diag: string; guess: number; correct: boolean };
/** a first answer to one of the What would it take? problems, in the input's own units (% or tests) */
export type ChallengeRow = { key: string; first: number };
export type Student = { name?: string; rows: CodeRow[]; challenges: ChallengeRow[] };

const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const KEYS = new Set(SCENARIOS.map((s) => s.key));
/** the second-test problem has its own wrong idea, named by the diagnose handler */
const EXTRA: Record<string, string> = { "no-update": "Not updating on the second test", unclassified: "Another wrong estimate (no matching idea)" };
const DIAGS = new Set([...SIGNATURES.map((s) => s.key), ...Object.keys(EXTRA)]);

const CH = new Map(CHALLENGES.map((c) => [c.key, c]));

export function encodeResults(name: string, rows: CodeRow[], challenges: ChallengeRow[] = []): string {
  return "PT1-" + b64(JSON.stringify({
    n: name.trim().slice(0, 40) || undefined,
    r: rows.map((r) => [r.key, r.diag, Math.round(r.guess * 1000) / 10, r.correct ? 1 : 0]),
    c: challenges.length ? challenges.map((c) => [c.key, Math.round(c.first * 100) / 100]) : undefined,
  }));
}

/** Reads one code; anything malformed or unknown is dropped. */
export function decodeResults(code: string): Student | null {
  const c = code.trim();
  if (!c.startsWith("PT1-")) return null;
  try {
    const o = JSON.parse(unb64(c.slice(4)));
    if (!o || (!Array.isArray(o.r) && !Array.isArray(o.c))) return null;
    const rows: CodeRow[] = (Array.isArray(o.r) ? o.r : [])
      .filter((r: unknown) => Array.isArray(r) && KEYS.has(String(r[0])) && DIAGS.has(String(r[1])) && typeof r[2] === "number" && r[2] >= 0 && r[2] <= 100)
      .map((r: [string, string, number, number]) => ({ key: r[0], diag: r[1], guess: r[2] / 100, correct: r[3] === 1 }));
    // the answer is checked again here, so a code can't claim a right answer it doesn't hold
    const challenges: ChallengeRow[] = (Array.isArray(o.c) ? o.c : [])
      .filter((r: unknown) => Array.isArray(r) && CH.has(String(r[0])) && typeof r[1] === "number" && r[1] >= CH.get(String(r[0]))!.min && r[1] <= CH.get(String(r[0]))!.max)
      .map((r: [string, number]) => ({ key: r[0], first: r[1] }));
    return rows.length || challenges.length ? { name: typeof o.n === "string" ? o.n.slice(0, 40) : undefined, rows, challenges } : null;
  } catch { return null; }
}

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return v.length ? (v[Math.floor((v.length - 1) / 2)] + v[Math.floor(v.length / 2)]) / 2 : null;
};

/**
 * A student who sends one code from the seven problems and another from What would it take? is one student:
 * codes with the same name are combined, and a later answer to the same problem replaces an earlier one.
 */
function combine(students: Student[]): Student[] {
  const out: Student[] = [];
  const byName = new Map<string, Student>();
  for (const s of students) {
    const k = s.name?.trim().toLowerCase();
    const prev = k ? byName.get(k) : undefined;
    if (!prev) { const copy = { ...s, rows: [...s.rows], challenges: [...s.challenges] }; out.push(copy); if (k) byName.set(k, copy); continue; }
    for (const r of s.rows) { prev.rows = prev.rows.filter((x) => x.key !== r.key); prev.rows.push(r); }
    for (const c of s.challenges) { prev.challenges = prev.challenges.filter((x) => x.key !== c.key); prev.challenges.push(c); }
  }
  return out;
}

/** Codes pasted one per line (or separated by spaces): per problem, how many tried it, got it right first, and which misconceptions showed. */
export function tally(text: string) {
  // codes pasted from email or chat often come with commas, quotes or a label ("Code: PT1-...,"): take just the code
  const all = text.match(/PT1-[A-Za-z0-9_\-+/=]+/g) ?? [];
  const codes = [...new Set(all)];
  const duplicates = all.length - codes.length;
  const read = codes.map(decodeResults).filter((s): s is Student => s !== null);
  const skipped = codes.length - read.length;
  const students = combine(read);
  const name = (k: string) => SIGNATURES.find((s) => s.key === k)?.name ?? EXTRA[k] ?? "Unrecognised answer";
  const problems = SCENARIOS.map((sc) => {
    const rows = students.flatMap((s) => s.rows.filter((r) => r.key === sc.key));
    const counts = new Map<string, number>();
    for (const r of rows) if (!r.correct) counts.set(r.diag, (counts.get(r.diag) ?? 0) + 1);
    return {
      key: sc.key, title: sc.title, n: rows.length, right: rows.filter((r) => r.correct).length,
      medianGuess: median(rows.map((r) => r.guess)),
      misconceptions: [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => ({ key: k, name: name(k), count: c })),
    };
  }).filter((p) => p.n > 0);
  // What would it take?: right on the first answer, and of the rest, how many fell short and how many asked for more than needed.
  // (A median would hide this: a class split between "too little" and "half the people" has a median that is neither.)
  const challenges = CHALLENGES.map((c) => {
    const firsts = students.flatMap((s) => s.challenges.filter((r) => r.key === c.key).map((r) => r.first));
    const a = answer(c);
    return {
      key: c.key, title: c.setting, n: firsts.length, right: firsts.filter((v) => isRight(c, v)).length,
      short: firsts.filter((v) => !isRight(c, v) && v < a).length,
      over: firsts.filter((v) => !isRight(c, v) && v > a).length,
      exact: c.unknown === "repeats" ? `${a} in a row` : fmt(c, Number(a.toFixed(2))),
    };
  }).filter((c) => c.n > 0);
  return { students: students.length, names: students.map((s) => s.name).filter(Boolean), skipped, duplicates, problems, challenges };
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
/** Their first answers to What would it take? (specificity, how common, repeats, newborn specificity). Made up, like the students. */
const SAMPLE_CHALLENGE: number[][] = [
  [95, 50, 2, 99], [99.1, 9, 3, 99.8], [99, 50, 2, 99.8], [99.1, 9.1, 3, 99.8], [91, 50, 2, 99], [99.1, 10, 3, 99.5],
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
    }), CHALLENGES.map((c, k) => ({ key: c.key, first: SAMPLE_CHALLENGE[i][k] }))),
  );
}
