import { describe, expect, it } from "vitest";
import { gapPts, progress } from "@/lib/progress";

describe("progress of gut estimates", () => {
  const a = (guess: number, truth: number, correct = false) => ({ domain: "x", guess, truth, correct });
  it("needs two attempts", () => {
    expect(progress([a(0.9, 0.09)])).toBeNull();
  });
  it("compares the first gap with the mean of the last two", () => {
    const p = progress([a(0.9, 0.092), a(0.5, 0.45), a(0.4, 0.45, true)])!;
    expect(gapPts(a(0.9, 0.092))).toBe(81);
    expect(p).toEqual({ first: 81, latest: 5, recent: 2, attempts: 3, closer: true });
    expect(progress([a(0.9, 0.092), a(0.45, 0.45, true)])!.latest).toBe(0);
  });
});

import { resultsSlip } from "@/lib/progress";
describe("results slip for the teacher", () => {
  it("lists each problem and sorts the ideas by state", () => {
    const slip = resultsSlip(
      [
        { setting: "Cancer screening", domain: "medicine", guess: 0.9, truth: 0.092, correct: false },
        { setting: "Infectious disease", domain: "infection", guess: 0.44, truth: 0.45, correct: true },
      ],
      [
        { label: "A", state: "shaky" },
        { label: "B", state: "solid" },
        { label: "C", state: "unseen" },
      ],
    );
    expect(slip.rows.map((r) => [r.setting, r.gap, r.firstTry])).toEqual([["Cancer screening", 81, false], ["Infectious disease", 1, true]]);
    expect(slip.firstTry).toBe(1);
    expect(slip).toMatchObject({ solid: ["B"], shaky: ["A"], untested: ["C"] });
    expect(slip.progress).toMatchObject({ first: 81, latest: 1, closer: true });
  });
  it("has no progress line after a single problem", () => {
    expect(resultsSlip([{ setting: "X", domain: "d", guess: 0.5, truth: 0.5, correct: true }], []).progress).toBeNull();
  });
});
