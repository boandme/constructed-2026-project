import { describe, it, expect } from "vitest";
import { encodeResults, decodeResults, tally, sampleClassCodes } from "@/lib/classcode";

describe("class results codes", () => {
  it("round-trip a student's first-try results", () => {
    const code = encodeResults(" Sam ", [{ key: "screening", diag: "inverse", guess: 0.9, correct: false }, { key: "rapid", diag: "correct", guess: 0.45, correct: true }]);
    expect(code.startsWith("PT1-")).toBe(true);
    expect(decodeResults(code)).toEqual({ name: "Sam", rows: [{ key: "screening", diag: "inverse", guess: 0.9, correct: false }, { key: "rapid", diag: "correct", guess: 0.45, correct: true }] });
  });
  it("drop unknown problems, unknown misconceptions and garbage", () => {
    const code = "PT1-" + btoa(JSON.stringify({ r: [["screening", "inverse", 90, 0], ["nope", "inverse", 50, 0], ["rapid", "hacked", 50, 0], ["drug", "joint", 500, 0]] }));
    expect(decodeResults(code)!.rows).toHaveLength(1);
    expect(decodeResults("hello")).toBeNull();
    expect(decodeResults("PT1-!!!")).toBeNull();
  });
  it("tally a class: right first try, median estimate and the commonest misconception per problem", () => {
    const a = encodeResults("A", [{ key: "screening", diag: "inverse", guess: 0.9, correct: false }]);
    const b = encodeResults("B", [{ key: "screening", diag: "inverse", guess: 0.85, correct: false }]);
    const c = encodeResults("C", [{ key: "screening", diag: "correct", guess: 0.1, correct: true }]);
    const t = tally([a, b, c, "PT1-broken"].join("\n"));
    expect(t.students).toBe(3);
    expect(t.skipped).toBe(1);
    const s = t.problems.find((p) => p.key === "screening")!;
    expect(s).toMatchObject({ n: 3, right: 1, medianGuess: 0.85 });
    expect(s.misconceptions[0]).toMatchObject({ key: "inverse", count: 2 });
    expect(s.misconceptions[0].name).toMatch(/sensitivity/);
  });
});

describe("tally duplicates", () => {
  it("counts a code pasted twice once and lists names", () => {
    const a = encodeResults("Ana", [{ key: "screening", diag: "inverse", guess: 0.9, correct: false }]);
    const t = tally(`${a}\n${a}`);
    expect(t.students).toBe(1);
    expect(t.duplicates).toBe(1);
    expect(t.names).toEqual(["Ana"]);
  });
});

describe("second-test codes", () => {
  it("keeps the no-update idea from the second-test problem", () => {
    const a = encodeResults("A", [{ key: "second", diag: "no-update", guess: 0.09, correct: false }]);
    const p = tally(a).problems.find((x) => x.key === "second")!;
    expect(p.misconceptions[0]).toMatchObject({ key: "no-update", name: "Not updating on the second test", count: 1 });
  });
});

describe("sample class", () => {
  it("six made-up students, every problem, each estimate matching the idea it stands for", () => {
    const codes = sampleClassCodes();
    expect(codes).toHaveLength(6);
    const t = tally(codes.join("\n"));
    expect(t.students).toBe(6);
    expect(t.skipped).toBe(0);
    expect(t.problems).toHaveLength(7);
    const screening = t.problems.find((p) => p.key === "screening")!;
    expect(screening.right).toBe(1);
    expect(screening.misconceptions[0]).toMatchObject({ key: "inverse", count: 3 });
    const second = t.problems.find((p) => p.key === "second")!;
    expect(second.right).toBe(3);
    expect(second.misconceptions[0]).toMatchObject({ key: "no-update", count: 3 });
    expect(t.problems.find((p) => p.key === "spam")!.misconceptions[0]).toMatchObject({ key: "base-rate", count: 1 });
    expect(t.names[0]).toBe("Sample student 1");
  });
});

describe("codes pasted from email or chat", () => {
  it("reads codes with a label, quotes, commas or a full stop around them", () => {
    const a = encodeResults("A", [{ key: "screening", diag: "inverse", guess: 0.9, correct: false }]);
    const b = encodeResults("B", [{ key: "screening", diag: "correct", guess: 0.1, correct: true }]);
    const t = tally(`Code: ${a}, "${b}".`);
    expect(t.students).toBe(2);
    expect(t.skipped).toBe(0);
  });
});
