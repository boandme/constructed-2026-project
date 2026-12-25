import { describe, expect, it } from "vitest";
import { worksheetProblems } from "@/lib/worksheet";
import { meaning } from "@/lib/meaning";
import { afterSecondPositive, ppv } from "@/lib/bayes";

describe("worksheet", () => {
  const probs = worksheetProblems();
  it("has one problem per scenario with consistent whole-number trees", () => {
    expect(probs.length).toBe(7);
    for (const p of probs) {
      const f = p.f;
      expect(f.sick + f.well).toBe(p.N);
      expect(f.tp + f.fn).toBe(f.sick);
      expect(f.fp + f.tn).toBe(f.well);
      expect(f.tp).toBeGreaterThan(0);
    }
  });
  it("counted answers stay within 2 points of the exact chance", () => {
    for (const p of probs) {
      const exact = p.scenario.twist ? afterSecondPositive(p.scenario) : ppv(p.scenario);
      expect(Math.abs(p.answer - exact)).toBeLessThan(0.02);
    }
  });
  it("uses 10,000 people for the rare newborn condition", () => {
    expect(probs.find((p) => p.scenario.key === "newborn")!.N).toBe(10000);
  });
});

describe("meaning", () => {
  it("reads the screening result as mostly false alarms, about 1 in 11", () => {
    const m = meaning({ tp: 9, positives: 98 });
    expect(m.count).toBe("9 of 98");
    expect(m.odds).toBe("about 1 in 11");
    expect(m.verdict).toMatch(/false alarms/);
  });
  it("switches wording as positives become more trustworthy", () => {
    expect(meaning({ tp: 40, positives: 80 }).verdict).toMatch(/warning sign/);
    expect(meaning({ tp: 90, positives: 100 }).odds).toBe("about 9 in 10");
    expect(meaning({ tp: 90, positives: 100 }).verdict).toMatch(/real/);
  });
});

describe("question wording", () => {
  it("uses a plural verb with they, and emails for the spam filter", () => {
    const qs = worksheetProblems().map((p) => p.question);
    for (const q of qs) expect(q).not.toMatch(/they (has|is)\b/);
    const spam = worksheetProblems().find((p) => p.scenario.key === "spam")!;
    expect(spam.question).toContain("1,000 emails");
    expect(spam.question).toContain("What is the chance it is spam?");
    expect(worksheetProblems().find((p) => p.scenario.key === "screening")!.question).toContain("they have the cancer?");
  });
});

describe("meaning at the edges", () => {
  it("no false alarms is said plainly, not 'about 10 in 10, though some are false alarms'", () => {
    const m = meaning({ tp: 5, positives: 5 });
    expect(m.odds).toBe("every one");
    expect(m.verdict).toMatch(/Every positive here is real/);
    expect(m.next).not.toMatch(/some are still false alarms/);
  });
  it("97 of 100 reads as more than 9 in 10", () => {
    expect(meaning({ tp: 97, positives: 100 }).odds).toBe("more than 9 in 10");
  });
  it("nobody positive is handled", () => {
    expect(meaning({ tp: 0, positives: 0 }).verdict).toBe("Nobody tests positive here.");
  });
});
