import type { Scenario } from "./scenarios";

interface Counts { N: number; sick: number; well: number; tp: number; fp: number; positives: number }

const plural = (c: string) => c.replace(/^has /, "have ").replace(/^is /, "are ");
const pct = (x: number) => (x < 0.1 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);

/**
 * The Explain step for one problem: three explanations (one right, two common misconceptions), in an order that changes from
 * problem to problem, and a sentence for each wrong one that uses the counted numbers to show where it goes wrong.
 * The right explanation follows the counts: when real cases outnumber false alarms (a specialist clinic, a spam filter),
 * "most positives are false alarms" would itself be wrong.
 */
export function explainStep(s: Scenario, f: Counts | null, problemIndex: number) {
  const test = s.unit ? "filter" : "test";
  const unit = s.unit ?? "people";
  const explanations = [
    {
      key: "right",
      text: s.twist
        ? "The first positive raises the chance; the second positive starts from that higher chance and raises it again."
        : f && f.tp >= f.fp
          ? "The condition is common enough here that the real cases outnumber the false alarms from the bigger group without it."
          : "Most positives come from the much bigger group without the condition, so true positives are only a fraction of all positives.",
    },
    { key: "inverse", text: `The ${test} catches ${pct(s.sens)} of ${s.unit ? `${s.unit} that` : "people who"} ${plural(s.condition)}, so a positive means a ${pct(s.sens)} chance.` },
    { key: "accuracy", text: `The ${test} is accurate, so how common the condition is doesn't change what a positive means.` },
  ];
  // the right explanation must not always sit in the same place, or the step tests position instead of understanding
  const order = explanations.map((_, k) => explanations[(k + problemIndex + 1) % explanations.length]);
  const why: Record<string, string> =
    f && !s.twist
      ? {
          inverse: `${pct(s.sens)} is ${f.tp} out of the ${f.sick} ${unit} ${s.unit ? "that" : "who"} really ${plural(s.condition)}. The question starts from the other end: the ${f.positives} who test positive, and only ${f.tp} of them really ${plural(s.condition)}.`,
          accuracy: `The ${test} is equally accurate everywhere, but what a positive means depends on how common the condition is. Here ${f.fp} false alarms from the ${f.well.toLocaleString("en-US")} without it sit beside ${f.tp} real cases.`,
        }
      : {};
  return { order, why };
}
