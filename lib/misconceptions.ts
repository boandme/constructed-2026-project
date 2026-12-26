import { ppv, type Params } from "./bayes";

export interface Signature {
  key: string;
  name: string;
  value: (p: Params) => number;
  /** shown to the learner when this misconception is detected */
  feedback: string;
}

export const SIGNATURES: Signature[] = [
  {
    key: "correct",
    name: "Correct reasoning",
    value: ppv,
    feedback: "That's right. Of everyone who tests positive, this is the share who actually have the condition.",
  },
  {
    key: "inverse",
    name: "Confusing sensitivity with the chance of having the condition",
    value: (p) => p.sens,
    feedback:
      "Your answer matches the test's sensitivity: the chance of testing positive IF you have the condition. The question asks the reverse: the chance of having the condition IF you test positive. They are different groups of people.",
  },
  {
    key: "one-minus-fpr",
    name: "Trusting the test's accuracy alone",
    value: (p) => 1 - (1 - p.spec),
    feedback:
      "You seem to have reasoned \"the test is rarely wrong, so a positive is almost certainly real\". But when the condition is rare, even a small false-positive rate produces many false positives, because so many people don't have it.",
  },
  {
    key: "joint",
    name: "Forgetting to divide by all positives",
    value: (p) => p.prev * p.sens,
    feedback:
      "Your answer is the share of EVERYONE who have the condition and test positive. The question is about the people who tested positive, so you need to divide by all positives, true and false.",
  },
  {
    key: "base-rate",
    name: "Answering with the base rate",
    value: (p) => p.prev,
    feedback:
      "Your answer is the base rate: how common the condition is before testing. A positive result should change that. Count how many of the positives are true positives.",
  },
];

export interface Diagnosis {
  key: string;
  name: string;
  feedback: string;
  correct: boolean;
  truth: number;
  error: number;
}

/**
 * Match an answer (0..1) to the nearest signature within a tolerance band; otherwise "unclassified".
 * Tolerance: within 4 percentage points, or 20% of the signature value (10% for the right answer), whichever is wider.
 * An answer within 2.5 points of the true share is always correct, even where a wrong signature lands next to it
 * (in the spam problem the real share is 88.5% and the sensitivity 90%: answering 90% is right, not a fallacy).
 */
export const ALWAYS_RIGHT = 0.025;
export function diagnose(p: Params, answer: number): Diagnosis {
  const truth = ppv(p);
  if (Math.abs(answer - truth) <= ALWAYS_RIGHT) {
    const s = SIGNATURES[0];
    return { key: s.key, name: s.name, feedback: s.feedback, correct: true, truth, error: answer - truth };
  }
  let best: { s: Signature; d: number } | null = null;
  for (const s of SIGNATURES) {
    const v = s.value(p);
    // the right answer gets a tighter band than the wrong ideas: in the clinic (71%) 20% would call 57-86% right
    const tol = Math.max(0.04, (s.key === "correct" ? 0.1 : 0.2) * v);
    // a wrong idea is named only when the answer is closer to it than to the real share: in the spam problem
    // (88.5%) the sensitivity is 90%, so a 75% answer is an underestimate, not the inverse fallacy
    if (s.key !== "correct" && Math.abs(answer - v) >= Math.abs(answer - truth)) continue;
    const d = Math.abs(answer - v);
    if (d <= tol && (!best || d < best.d)) best = { s, d };
  }
  if (best) {
    // "matches" only when it does: 85% is close to a 90% sensitivity, not the sensitivity itself
    const near = best.d >= 0.005;
    const feedback = near
      ? best.s.feedback
          .replace("Your answer matches the test's sensitivity:", "Your answer is close to the test's sensitivity,")
          .replace("Your answer is the share of EVERYONE", "Your answer is close to the share of EVERYONE")
          .replace("Your answer is the base rate:", "Your answer is close to the base rate,")
      : best.s.feedback;
    return { key: best.s.key, name: best.s.name, feedback, correct: best.s.key === "correct", truth, error: answer - truth };
  }
  return {
    key: "unclassified",
    name: answer > truth ? "Overestimating" : "Underestimating",
    feedback:
      answer > truth
        ? "Your estimate is higher than the real share. Count the false positives: they come from the large group without the condition."
        : "Your estimate is lower than the real share. Check how many true positives there are compared with false positives.",
    correct: false,
    truth,
    error: answer - truth,
  };
}

/** Are the signatures far enough apart in this scenario to tell misconceptions apart? */
export function separable(p: Params, minGap = 0.1): boolean {
  const vals = SIGNATURES.map((s) => s.value(p));
  for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) {
    if (Math.abs(vals[i] - vals[j]) < minGap) return false;
  }
  return true;
}
