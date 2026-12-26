import type { Metadata } from "next";
import { ChallengeSet } from "@/components/Challenge";

export const metadata: Metadata = { title: "What would it take? · PosiTrue" };
export default function ChallengePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">What would it take?</h1>
      <p className="mt-2 max-w-3xl text-[17px] text-muted">
        The lesson asks what a positive means. These four problems ask it backwards: how good would the test have to be, how common the
        condition, or how many repeat tests, before a positive is worth trusting. A formula remembered from one problem won&apos;t answer
        them; counting people will.
      </p>
      <div className="mt-8"><ChallengeSet /></div>
    </div>
  );
}
