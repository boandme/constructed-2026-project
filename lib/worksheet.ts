import { naturalFrequencies, ppv } from "./bayes";
import { SCENARIOS, type Scenario } from "./scenarios";

export interface Problem {
  scenario: Scenario;
  /** people in the tree: 1,000, or 10,000 when the condition is too rare to show in 1,000 */
  N: number;
  f: ReturnType<typeof naturalFrequencies>;
  /** the answer from the counted people */
  answer: number;
  question: string;
}

/** Every lesson scenario as a pencil-and-paper problem, with whole-number counts for the tree. */
export function worksheetProblems(): Problem[] {
  return SCENARIOS.map((s) => {
    if (s.twist === "second-test") {
      const first = naturalFrequencies(s);
      const f = naturalFrequencies({ ...s, prev: ppv(s) }, first.positives);
      return { scenario: s, N: first.positives, f, answer: f.ppvCounted, question: `Start the tree with the ${first.positives} people who tested positive the first time, and test them again. Of those who test positive twice, what share ${s.condition.replace(/^has /, "have ").replace(/^is /, "are ")}?` };
    }
    const N = s.prev < 0.005 ? 10000 : 1000;
    const f = naturalFrequencies(s, N);
    return { scenario: s, N, f, answer: f.ppvCounted, question: `Imagine ${N.toLocaleString("en-US")} ${s.unit ?? "people"}. Fill in the tree. ${s.question ?? `Someone gets a positive ${s.test}: what is the chance they ${s.condition.replace(/^has /, "have ").replace(/^is /, "are ")}?`}` };
  });
}
