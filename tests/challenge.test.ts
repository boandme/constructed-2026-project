import { describe, expect, it } from "vitest";
import { CHALLENGES, afterRepeats, answer, balance, feedback, isRight, resultAt } from "@/lib/challenge";

const ch = (k: string) => CHALLENGES.find((c) => c.key === k)!;

describe("what would it take", () => {
  it("screening: the test must clear about 99.1% for a positive to be right half the time", () => {
    const c = ch("spec-screening");
    expect(answer(c)).toBeCloseTo(99.09, 2);
    expect(resultAt(c, answer(c))).toBeCloseTo(0.5, 6);
    expect(resultAt(c, 95)).toBeLessThan(0.2);
  });
  it("prevalence: the same test needs the condition about 9.1% common", () => {
    const c = ch("prev-clinic");
    expect(answer(c)).toBeCloseTo(9.09, 2);
    expect(resultAt(c, answer(c))).toBeCloseTo(0.5, 6);
  });
  it("repeats: three positives in a row reach 90%", () => {
    const c = ch("repeats");
    expect(answer(c)).toBe(3);
    expect(afterRepeats(c.base, 1)).toBeCloseTo(0.0917, 3);
    expect(afterRepeats(c.base, 2)).toBeCloseTo(0.5025, 3);
    expect(afterRepeats(c.base, 3)).toBeCloseTo(0.9099, 3);
  });
  it("newborn: a rarer condition needs a better test, about 99.8%", () => {
    expect(answer(ch("spec-newborn"))).toBeCloseTo(99.8, 2);
  });
  it("each answer sits at its target and the result rises with the unknown", () => {
    for (const c of CHALLENGES) {
      const a = answer(c);
      expect(resultAt(c, a)).toBeGreaterThanOrEqual(c.target - 1e-9);
      if (c.unknown !== "repeats") expect(resultAt(c, a - 5 * c.step)).toBeLessThan(resultAt(c, a));
      expect(isRight(c, a)).toBe(true);
      expect(c.min).toBeLessThanOrEqual(a);
      expect(c.max).toBeGreaterThanOrEqual(a);
    }
  });
  it("at the answer, the counted real cases and false alarms match", () => {
    const b = balance(ch("spec-screening"), 99.1);
    expect(b.real).toBe(9);
    expect(b.alarms).toBe(9);
    const r = balance(ch("repeats"), 3);
    expect(r.real).toBe(73);
    expect(r.alarms).toBe(7);
  });
  it("feedback is built from the student's own value", () => {
    const f = feedback(ch("spec-screening"), 95);
    expect(f.right).toBe(false);
    expect(f.lines[0]).toMatch(/9 real cases test positive, and 50 false alarms/);
    expect(f.lines.join(" ")).toMatch(/sounds close to perfect/);
    expect(feedback(ch("prev-clinic"), 50).lines.join(" ")).toMatch(/Half the people don't need to have it/);
    expect(feedback(ch("repeats"), 2).lines[0]).toMatch(/right 50% of the time/);
    expect(feedback(ch("repeats"), 3).right).toBe(true);
  });
});
