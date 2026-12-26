import { ppv, type Params } from "./bayes";

/**
 * "What would it take?" problems: the question runs backwards. Instead of finding what a positive means,
 * the student says how good a test (or how common a condition, or how many repeat tests) it would take
 * for a positive to mean something. The key idea is the balance: a positive is right half the time
 * exactly when the real cases among the positives equal the false alarms.
 */
export type Unknown = "spec" | "prev" | "repeats";

export interface Challenge {
  key: string;
  setting: string;
  story: string;
  ask: string;
  unknown: Unknown;
  /** the fixed numbers (the unknown one is ignored) */
  base: Params;
  /** the share of positives that must be real */
  target: number;
  /** people counted in the diagram */
  N: number;
  /** input range and step, in percent (or tests, for repeats) */
  min: number;
  max: number;
  step: number;
  /** how close counts as right on the first try, in the input's units */
  tol: number;
  condition: string;
}

export const CHALLENGES: Challenge[] = [
  {
    key: "spec-screening", setting: "Cancer screening", condition: "have the cancer",
    story: "Back in the screening programme: 1% of people screened have the cancer, and the test detects 90% of cancers.",
    ask: "How many of the people without cancer would the test have to clear, so that a positive is right at least half the time?",
    unknown: "spec", base: { prev: 0.01, sens: 0.9, spec: 0.91 }, target: 0.5, N: 1000, min: 80, max: 100, step: 0.1, tol: 0.3,
  },
  {
    key: "prev-clinic", setting: "Choosing where to test", condition: "have the cancer",
    story: "Keep the same test: it detects 90% of cancers and clears 91% of people without cancer.",
    ask: "How common would the cancer have to be among the people tested, so that a positive is right at least half the time?",
    unknown: "prev", base: { prev: 0.01, sens: 0.9, spec: 0.91 }, target: 0.5, N: 1000, min: 0, max: 60, step: 0.5, tol: 1.5,
  },
  {
    key: "repeats", setting: "Repeat testing", condition: "have the cancer",
    story: "In the screening programme (1% have the cancer; the test detects 90% and clears 91%), everyone who tests positive is tested again with an independent repeat of the same test.",
    ask: "How many positive tests in a row would it take before a person is at least 90% likely to have the cancer?",
    unknown: "repeats", base: { prev: 0.01, sens: 0.9, spec: 0.91 }, target: 0.9, N: 10000, min: 1, max: 6, step: 1, tol: 0,
  },
  {
    key: "spec-newborn", setting: "Newborn screening", condition: "have the condition",
    story: "A rare condition affects 1 in 500 newborns (0.2%), and the screen detects 99% of affected babies.",
    ask: "How many unaffected babies would the screen have to clear, so that a positive is right at least half the time?",
    unknown: "spec", base: { prev: 0.002, sens: 0.99, spec: 0.99 }, target: 0.5, N: 10000, min: 95, max: 100, step: 0.05, tol: 0.1,
  },
];

/** The test as the student set it: the fixed numbers with their value put in place of the unknown. */
export function withValue(c: Challenge, v: number): Params {
  if (c.unknown === "spec") return { ...c.base, spec: v / 100 };
  if (c.unknown === "prev") return { ...c.base, prev: v / 100 };
  return c.base;
}

/** The share of positives that are real after k positive results in a row (independent tests). */
export function afterRepeats(p: Params, k: number): number {
  let prev = p.prev;
  for (let i = 0; i < k; i++) prev = ppv({ ...p, prev });
  return prev;
}

/** The chance a positive is real at the student's value. */
export function resultAt(c: Challenge, v: number): number {
  return c.unknown === "repeats" ? afterRepeats(c.base, Math.max(0, Math.round(v))) : ppv(withValue(c, v));
}

/**
 * The exact answer. For a target share t, real positives must be at least t/(1−t) times the false alarms:
 *   prev·sens·(1−t) = t·(1−prev)·(1−spec).
 * spec: 1 − prev·sens·(1−t) / (t·(1−prev));  prev: t·(1−spec) / (sens·(1−t) + t·(1−spec)).
 */
export function answer(c: Challenge): number {
  const { prev, sens, spec } = c.base;
  const t = c.target;
  if (c.unknown === "spec") return 100 * (1 - (prev * sens * (1 - t)) / (t * (1 - prev)));
  if (c.unknown === "prev") return (100 * t * (1 - spec)) / (sens * (1 - t) + t * (1 - spec));
  let k = 1;
  while (afterRepeats(c.base, k) < t && k < 20) k++;
  return k;
}

export function isRight(c: Challenge, v: number): boolean {
  return Math.abs(v - answer(c)) <= c.tol + 1e-9;
}

/** Whole-person counts of real cases and false alarms among the positives, at the student's value. */
export function balance(c: Challenge, v: number) {
  const p = withValue(c, v);
  const sick = Math.round(c.N * p.prev);
  const well = c.N - sick;
  if (c.unknown === "repeats") {
    // follow the same N people through k tests; expected counts, rounded
    const k = Math.max(0, Math.round(v));
    const real = Math.round(sick * p.sens ** k);
    const alarms = Math.round(well * (1 - p.spec) ** k);
    return { N: c.N, sick, well, real, alarms };
  }
  return { N: c.N, sick, well, real: Math.round(sick * p.sens), alarms: Math.round(well * (1 - p.spec)) };
}

const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
export const fmt = (c: Challenge, v: number) =>
  c.unknown === "repeats" ? `${v} positive test${v === 1 ? "" : "s"}` : `${Number(v.toFixed(2))}%`;

/** Feedback built from the student's own value: what their test does to 1,000 (or 10,000) people, and which idea it shows. */
export function feedback(c: Challenge, v: number): { right: boolean; lines: string[] } {
  const b = balance(c, v);
  const r = resultAt(c, v);
  const right = isRight(c, v);
  const a = answer(c);
  const lines: string[] = [];
  const unit = c.key === "spec-newborn" ? "babies" : "people";
  if (c.unknown === "repeats") {
    const k = Math.max(0, Math.round(v));
    lines.push(`After ${k} positive test${k === 1 ? "" : "s"} in a row, of ${b.N.toLocaleString("en-US")} ${unit}, about ${b.real} who ${c.condition} are still positive, against ${b.alarms} false alarm${b.alarms === 1 ? "" : "s"}: a positive is right ${pct(r)} of the time.`);
    if (!right && k < a) lines.push(`Each repeat clears 91% of the remaining false alarms and keeps 90% of the real cases, so every positive test cuts false alarms about 10 times against the real cases. They start out about 10 times as many after the first test, are about even after the second, and a third is needed to reach 90%.`);
    if (!right && k > a) lines.push(`That works, but fewer would do. Count the false alarms after each repeat: they fall by about 10 times each time, while the real cases barely drop.`);
    if (right) lines.push(`Right. ${a} in a row: the first positive is right ${pct(afterRepeats(c.base, 1))} of the time, the second ${pct(afterRepeats(c.base, 2))}, the third ${pct(afterRepeats(c.base, 3))}.`);
    return { right, lines };
  }
  lines.push(`With ${fmt(c, v)}${c.unknown === "spec" ? " cleared" : " having it"}, of ${b.N.toLocaleString("en-US")} ${unit}: ${b.real} real case${b.real === 1 ? "" : "s"} test positive, and ${b.alarms} false alarm${b.alarms === 1 ? "" : "s"}. A positive is right ${pct(r)} of the time.`);
  if (c.unknown === "spec") {
    const need = Math.floor(b.real * (1 - c.target) / c.target);
    if (!right && v < a) {
      lines.push(`${fmt(c, v)} sounds close to perfect, but the ${Number((100 - v).toFixed(2))}% it misses is ${b.alarms} of ${b.well.toLocaleString("en-US")} healthy ${unit}, far more than the ${b.real} real cases.`);
    }
    if (!right && v > a) lines.push(`That works, but the test doesn't need to be that good. False alarms only have to be no more than real cases.`);
    lines.push(`For a positive to be right half the time, false alarms can be at most the ${b.real} real cases: ${need} of ${b.well.toLocaleString("en-US")}, so the test must clear ${Number(a.toFixed(2))}% of them.`);
  } else {
    if (!right && Math.abs(v - 50) < 5) lines.push(`Half the people don't need to have it for half the positives to be real. What has to match is the number of real cases and the number of false alarms.`);
    else if (!right && v < a) lines.push(`False alarms still outnumber real cases. Each 1% of people who have it adds about 9 real positives per 1,000, and takes away less than 1 false alarm.`);
    else if (!right) lines.push(`That works, but it doesn't need to be that common.`);
    lines.push(`The two groups match when the condition is about ${Number(a.toFixed(1))}% common: then about ${Math.round(c.N * a / 100 * c.base.sens)} real cases and ${Math.round(c.N * (1 - a / 100) * (1 - c.base.spec))} false alarms test positive per 1,000.`);
  }
  return { right, lines };
}
