import { describe, expect, it } from "vitest";
import { explainStep } from "@/lib/explain";
import { SCENARIOS } from "@/lib/scenarios";
import { naturalFrequencies as frequencies } from "@/lib/bayes";

describe("explain step", () => {
  it("does not keep the right explanation in the same place", () => {
    const places = SCENARIOS.map((s, i) => explainStep(s, frequencies(s), i).order.findIndex((e) => e.key === "right"));
    expect(new Set(places).size).toBe(3);
    expect(places[0]).not.toBe(0);
  });
  it("the right explanation matches the counts: false alarms dominate in screening, real cases in the clinic", () => {
    const sc = SCENARIOS.find((s) => s.key === "screening")!;
    const cl = SCENARIOS.find((s) => s.key === "clinic")!;
    const right = (s: typeof sc) => explainStep(s, frequencies(s), 0).order.find((e) => e.key === "right")!.text;
    expect(right(sc)).toMatch(/Most positives come from the much bigger group/);
    expect(right(cl)).toMatch(/real cases outnumber the false alarms/);
  });
  it("feedback on a wrong pick uses the counted numbers", () => {
    const sc = SCENARIOS.find((s) => s.key === "screening")!;
    const { why } = explainStep(sc, frequencies(sc), 0);
    expect(why.inverse).toContain("9 out of the 10 people who really have the cancer");
    expect(why.inverse).toContain("the 98 who test positive");
    expect(why.accuracy).toContain("89 false alarms from the 990");
  });
  it("talks about emails, not people, for the spam filter", () => {
    const sp = SCENARIOS.find((s) => s.key === "spam")!;
    const { order, why } = explainStep(sp, frequencies(sp), 4);
    expect(order.find((e) => e.key === "inverse")!.text).toContain("of emails that are spam");
    expect(why.inverse).toContain("emails that really are spam");
  });
});
