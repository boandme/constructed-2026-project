import type { Metadata } from "next";
import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";

export const metadata: Metadata = { title: "For teachers · PosiTrue" };
export default function Teachers() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold sm:text-4xl">How PosiTrue builds understanding</h1>
      <p className="mt-4 border-2 border-pen bg-pen-soft p-4">
        Running it with a class? <Link className="link" href="/teachers/worksheet">Print the worksheet</Link>: all seven problems with a blank frequency tree each, and an answer key on the last page. After the lesson, collect the students&apos; results codes and <Link className="link" href="/teachers/class">see the class results</Link>: which wrong idea each problem drew.
      </p>
      <h2 className="mt-8 text-xl font-extrabold">The learning design</h2>
      <p className="mt-2">
        Each problem runs predict → observe → explain. Students commit to an estimate before seeing any representation, so their reasoning is exposed.
        Then they count the people in a natural-frequency tree and a 1,000-person icon array themselves, rather than being shown the answer. Finally they
        choose the explanation that fits the counts. The three choices change order from problem to problem, the right one follows the counts
        (in the specialist clinic, real cases outnumber false alarms, so &ldquo;most positives are false alarms&rdquo; would be wrong), and a wrong
        pick gets a reply built from the counted numbers, such as &ldquo;90% is 9 out of the 10 people who really have the cancer&rdquo;. Natural frequencies are used because they make the base rate visible: Hoffrage &amp; Gigerenzer
        (1998) found physicians&apos; correct PPV estimates rose from 10% to 46% when the same information was given as natural frequencies.
      </p>
      <h2 className="mt-8 text-xl font-extrabold">Misconception diagnosis</h2>
      <p className="mt-2">Each prediction is compared with the answer each misconception would produce:</p>
      <ul className="mt-2 list-disc space-y-1.5 pl-6">
        <li><strong>Inverse fallacy:</strong> answer ≈ sensitivity (P(positive | condition) mistaken for P(condition | positive)).</li>
        <li><strong>Trusting accuracy alone:</strong> answer ≈ specificity (&ldquo;it&apos;s rarely wrong, so a positive is real&rdquo;).</li>
        <li><strong>Forgetting to divide:</strong> answer ≈ prevalence × sensitivity (true positives as a share of everyone).</li>
        <li><strong>Base rate only:</strong> answer ≈ prevalence (no updating).</li>
        <li><strong>Second test:</strong> answer ≈ the one-test value (not updating) or ≈ sensitivity² (wrong question).</li>
      </ul>
      <p className="mt-2">
        A match needs to be within 4 percentage points, or 20% of the signature value (10% for the right answer), whichever is wider. An answer within 2.5 points of the real share always counts as right: in the spam problem the sensitivity (90%) sits next to the real answer (88.5%), and a student who says 90% has it right. A wrong idea is named only when the answer is closer to it than to the real share, so a 75% answer there is an underestimate, not the inverse fallacy. Unmatched answers get direction-specific feedback. The scenarios
        are chosen so that the signatures are well separated, and the test suite checks this.
      </p>
      <h2 className="mt-8 text-xl font-extrabold">Transfer, not repetition</h2>
      <p className="mt-2">
        Problems move across settings ({SCENARIOS.map((s) => s.domain.toLowerCase()).filter((v, i, a) => a.indexOf(v) === i).join(", ")}) and include
        the same test in a high-prevalence clinic and a second independent test. An idea is marked solid only after correct first-try predictions in
        two different settings. Points are never shown. Instead, the sidebar lists each gut estimate next to the true value and compares
        the first gap (in percentage points) with the latest ones, so a student can see their intuition change before any picture appears.
      </p>
      <h2 className="mt-8 text-xl font-extrabold">What each result says</h2>
      <p className="mt-2">
        After counting, the result is read out in plain words: the counted share as &ldquo;about 1 in 11&rdquo;, then what that means for a positive in
        this setting. Under 20% real: most positives are false alarms, and a positive is a reason for a follow-up test. From 20% to 80%: a real warning
        sign, far from certain, so confirm with a second independent test. Over 80%: usually right. A scale marks the student&apos;s estimate against the
        counted answer. These bands are teaching language, not clinical thresholds.
      </p>
      <h2 className="mt-8 text-xl font-extrabold">Classroom use</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-6">
        <li>Run the first problem as a whole-class prediction poll, then let students count in pairs.</li>
        <li>Use the sandbox to ask: &ldquo;What would make a positive result trustworthy?&rdquo; (higher prevalence, higher specificity, a second test).</li>
        <li>Connect to biology (screening programmes), computing (spam filters) and civics (drug testing policy).</li>
      </ul>
      <h2 className="mt-8 text-xl font-extrabold">References</h2>
      <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-sm">
        <li>Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. <i>Acad Med</i> 1998. PMID 9609869.</li>
        <li>Hoffrage U, Lindsey S, Hertwig R, Gigerenzer G. Communicating statistical information. <i>Science</i> 2000. PMID 11188724.</li>
      </ol>
    </article>
  );
}
