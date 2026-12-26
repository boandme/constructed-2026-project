import { describe, expect, it } from "vitest";
import { afterSecondPositive, naturalFrequencies, npv, ppv } from "@/lib/bayes";
import { diagnose, separable, SIGNATURES } from "@/lib/misconceptions";
import { SCENARIOS } from "@/lib/scenarios";

const screening = SCENARIOS.find((s) => s.key === "screening")!;

describe("Bayes", () => {
  it("computes PPV for the classic screening problem (about 9%)", () => {
    expect(ppv(screening)).toBeCloseTo(0.009 / (0.009 + 0.0891), 10);
    expect(ppv(screening)).toBeGreaterThan(0.09);
    expect(ppv(screening)).toBeLessThan(0.093);
  });
  it("natural frequencies add up and match PPV", () => {
    const f = naturalFrequencies(screening);
    expect(f.sick + f.well).toBe(1000);
    expect(f.tp + f.fn).toBe(f.sick);
    expect(f.fp + f.tn).toBe(f.well);
    expect(f).toMatchObject({ sick: 10, tp: 9, fp: 89 });
    expect(f.ppvCounted).toBeCloseTo(ppv(screening), 2);
  });
  it("NPV is high when the condition is rare, and PPV rises with prevalence", () => {
    expect(npv(screening)).toBeGreaterThan(0.99);
    expect(ppv({ ...screening, prev: 0.2 })).toBeGreaterThan(ppv(screening));
  });
  it("a second independent positive updates from the first posterior", () => {
    expect(afterSecondPositive(screening)).toBeCloseTo(ppv({ ...screening, prev: ppv(screening) }), 12);
    expect(afterSecondPositive(screening)).toBeGreaterThan(0.45);
  });
});

describe("misconception diagnosis", () => {
  it("recognises each misconception's signature answer", () => {
    expect(diagnose(screening, 0.9).key).toBe("inverse");
    expect(diagnose(screening, 0.091).key).toBe("correct");
    expect(diagnose(screening, 0.01).key).toBe("base-rate");
    expect(diagnose(screening, 0.009).key).not.toBe("correct");
    expect(diagnose(screening, 0.5).key).toBe("unclassified");
  });
  it("teaching scenarios keep the signatures apart (except where they coincide by definition)", () => {
    for (const s of SCENARIOS.filter((x) => !x.twist && x.key !== "spam")) {
      const vals = SIGNATURES.filter((g) => ["correct", "inverse", "base-rate"].includes(g.key)).map((g) => g.value(s));
      expect(Math.abs(vals[0] - vals[1])).toBeGreaterThan(0.1);
    }
    expect(typeof separable(screening)).toBe("boolean");
  });
});

describe("an answer next to the true share is right", () => {
  it("spam filter: 90% is within 2.5 points of 88.5%, so it is correct, not the inverse fallacy", () => {
    const spam = SCENARIOS.find((x) => x.key === "spam")!;
    expect(diagnose(spam, 0.9).correct).toBe(true);
    expect(diagnose(spam, 0.95).correct).toBe(false);
  });
});

describe("the right-answer band", () => {
  it("in the clinic (71.4%), 80% is not right first time; 76% is", () => {
    const clinic = SCENARIOS.find((x) => x.key === "clinic")!;
    expect(diagnose(clinic, 0.8).correct).toBe(false);
    expect(diagnose(clinic, 0.76).correct).toBe(true);
  });
});

describe("a wrong idea is named only when the answer is closer to it than to the real share", () => {
  it("spam filter: 75% is an underestimate, not the inverse fallacy; 95% is still trusting the accuracy", () => {
    const spam = SCENARIOS.find((x) => x.key === "spam")!;
    expect(diagnose(spam, 0.75)).toMatchObject({ key: "unclassified", name: "Underestimating" });
    expect(diagnose(spam, 0.95).key).toBe("one-minus-fpr");
    expect(diagnose(spam, 0.3).key).toBe("base-rate");
  });
  it("other problems keep their wrong ideas", () => {
    const screening = SCENARIOS.find((x) => x.key === "screening")!;
    expect(diagnose(screening, 0.9).key).toBe("inverse");
    expect(diagnose(SCENARIOS.find((x) => x.key === "clinic")!, 0.88).key).toBe("inverse");
  });
});

describe("feedback wording", () => {
  it("says 'matches' only for the exact value and 'close to' for a near one", () => {
    const sc = SCENARIOS.find((x) => x.key === "screening")!;
    expect(diagnose(sc, 0.9).feedback).toMatch(/^Your answer matches the test's sensitivity/);
    expect(diagnose(sc, 0.85).feedback).toMatch(/^Your answer is close to the test's sensitivity/);
    expect(diagnose(sc, 0.01).feedback).toMatch(/^Your answer is the base rate/);
    expect(diagnose(sc, 0.02).feedback).toMatch(/^Your answer is close to the base rate/);
  });
});

