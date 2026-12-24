import type { Metadata } from "next";
import { SCENARIOS } from "@/lib/scenarios";

export const metadata: Metadata = { title: "For teachers · PosiTrue" };
export default function Teachers() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 leading-relaxed">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">For teachers</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">How PosiTrue builds understanding</h1>
      <h2 className="mt-8 text-xl font-semibold">The learning design</h2>
      <p className="mt-2">
        Each problem runs predict → observe → explain. Students commit to an estimate before seeing any representation, so their reasoning is exposed.
        Then they count the people in a natural-frequency tree and a 1,000-person icon array themselves, rather than being shown the answer. Finally they
        choose the explanation that fits the counts. Natural frequencies are used because they make the base rate visible: Hoffrage &amp; Gigerenzer
        (1998) found physicians&apos; correct PPV estimates rose from 10% to 46% when the same information was given as natural frequencies.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Misconception diagnosis</h2>
      <p className="mt-2">Each prediction is compared with the answer each misconception would produce:</p>
      <ul className="mt-2 list-disc space-y-1.5 pl-6">
        <li><strong>Inverse fallacy:</strong> answer ≈ sensitivity (P(positive | condition) mistaken for P(condition | positive)).</li>
        <li><strong>Trusting accuracy alone:</strong> answer ≈ specificity (&ldquo;it&apos;s rarely wrong, so a positive is real&rdquo;).</li>
        <li><strong>Forgetting to divide:</strong> answer ≈ prevalence × sensitivity (true positives as a share of everyone).</li>
        <li><strong>Base rate only:</strong> answer ≈ prevalence (no updating).</li>
        <li><strong>Second test:</strong> answer ≈ the one-test value (not updating) or ≈ sensitivity² (wrong question).</li>
      </ul>
      <p className="mt-2">
        A match needs to be within 4 percentage points, or 20% of the signature value. Unmatched answers get direction-specific feedback. The scenarios
        are chosen so that the signatures are well separated, and the test suite checks this.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Transfer, not repetition</h2>
      <p className="mt-2">
        Problems move across settings ({SCENARIOS.map((s) => s.domain.toLowerCase()).filter((v, i, a) => a.indexOf(v) === i).join(", ")}) and include
        the same test in a high-prevalence clinic and a second independent test. An idea is marked solid only after correct first-try predictions in
        two different settings. Points are never shown. Instead, the sidebar lists each gut estimate next to the true value and compares
        the first gap (in percentage points) with the latest ones, so a student can see their intuition change before any picture appears.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Classroom use</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-6">
        <li>Run the first problem as a whole-class prediction poll, then let students count in pairs.</li>
        <li>Use the sandbox to ask: &ldquo;What would make a positive result trustworthy?&rdquo; (higher prevalence, higher specificity, a second test).</li>
        <li>Connect to biology (screening programmes), computing (spam filters) and civics (drug testing policy).</li>
      </ul>
      <h2 className="mt-8 text-xl font-semibold">References</h2>
      <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-sm">
        <li>Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. <i>Acad Med</i> 1998. PMID 9609869.</li>
        <li>Hoffrage U, Lindsey S, Hertwig R, Gigerenzer G. Communicating statistical information. <i>Science</i> 2000. PMID 11188724.</li>
      </ol>
    </article>
  );
}
