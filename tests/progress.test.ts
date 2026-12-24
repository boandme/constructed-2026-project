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
