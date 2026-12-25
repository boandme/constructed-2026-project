import type { Freq } from "@/components/IconArray";

export interface Meaning {
  /** "9 of 98" */
  count: string;
  /** "about 1 in 11" (or "about 9 in 10" when most positives are real) */
  odds: string;
  /** what a positive result means in this setting, in plain words */
  verdict: string;
  /** what to do next with a positive, in this setting */
  next: string;
}

/** Turns counted people into what a positive means, for a student reading the result out loud. */
export function meaning(f: Pick<Freq, "tp" | "positives">, isTest = true): Meaning {
  const share = f.positives > 0 ? f.tp / f.positives : 0;
  const count = `${f.tp} of ${f.positives}`;
  if (f.positives === 0)
    return { count, odds: "none", verdict: "Nobody tests positive here.", next: isTest ? "Move the sliders so someone does." : "Nothing is flagged." };
  const false0 = f.tp === f.positives;
  const odds = false0 ? "every one" : share <= 0 ? "none" : share < 0.5 ? `about 1 in ${Math.round(1 / share)}` : share >= 0.95 ? "more than 9 in 10" : `about ${Math.round(share * 10)} in 10`;
  let verdict: string, next: string;
  if (false0) {
    verdict = "Every positive here is real: there are no false alarms among these people.";
    next = isTest ? "That only happens when the test almost never flags people without the condition." : "That only happens when the filter almost never flags genuine items.";
  } else if (share < 0.2) {
    verdict = "Most positives here are false alarms.";
    next = isTest ? "A positive is a reason for a follow-up test, not a diagnosis." : "Check a flagged item before acting on it.";
  } else if (share < 0.8) {
    verdict = "A positive is a real warning sign, but far from certain.";
    next = isTest ? "Confirm it with a second, independent test before deciding anything." : "Review flagged items before acting on them.";
  } else {
    verdict = "Most positives here are real.";
    next = isTest ? "A positive is usually right, though some are still false alarms." : "Flagged items are usually right.";
  }
  return { count, odds, verdict, next };
}
