import Link from "next/link";
import { naturalFrequencies } from "@/lib/bayes";
import { SCENARIOS } from "@/lib/scenarios";
import { meaning } from "@/lib/meaning";
import { IconArray, Legend } from "@/components/IconArray";

export default function Home() {
  const s = SCENARIOS[0];
  const f = naturalFrequencies(s);
  const m = meaning(f);
  return (
    <>
      <section className="squared border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-12 lg:gap-12 lg:py-12">
          <div className="lg:col-span-6">
            <h1 className="text-[2.125rem] font-extrabold sm:text-5xl">A test catches 90% of cancers. You test positive. What is the chance you have cancer?</h1>
            <p className="mt-4 max-w-xl text-lg">
              Most people say about 90%. In a screening programme where 1% have the cancer, it is about 9%. PosiTrue is a lesson for high school and
              college statistics and biology classes. It works out which mistake a student made, has them count the people to see why, then checks the
              idea holds in a new setting and when the question is turned around: how good would the test have to be?
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/learn" className="btn btn-primary">Start the lesson</Link>
              <Link href="/challenge" className="link">Try it backwards</Link>
              <Link href="/teachers/worksheet" className="link">Print a class worksheet</Link>
            </div>
          </div>
          <figure className="panel p-4 lg:col-span-6">
            <figcaption className="text-lg font-bold">The screening programme as 1,000 people</figcaption>
            <p className="mt-1 text-[15px] text-muted">{s.story}</p>
            <div className="mt-3"><IconArray f={f} cols={50} onlyPositives /></div>
            <div className="mt-3"><Legend f={f} /></div>
            <p className="mt-4 border-t-2 border-ink pt-3 text-xl font-bold">
              <span className="num text-tp">{m.count}</span> people who test positive really have the cancer: {m.odds}.
            </p>
            <p className="mt-1 text-[15px]">{m.verdict} {m.next}</p>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold">Counting people beats percentages</h2>
            <p className="mt-3">
              48 physicians were asked for the chance that a positive result is real, for four diagnostic tests. With the information as probabilities,
              10% of their answers were right. With the same information as natural frequencies, counts of people, 46% were right.
            </p>
            <p className="mt-3 text-[15px] text-muted">Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. <i>Acad Med</i> 1998.</p>
          </div>
          <figure className="lg:col-span-7" aria-label="Correct answers: 10% with probabilities, 46% with natural frequencies">
            {[["Given as probabilities", 10, "bg-tn"], ["Given as counts of people", 46, "bg-pen"]].map(([l, v, c]) => (
              <div key={l as string} className="mb-4">
                <div className="flex items-baseline justify-between"><span className="font-bold">{l}</span><span className="num text-2xl font-bold">{v}%</span></div>
                <div className="mt-1 h-6 border border-ink bg-paper"><div className={`h-full ${c}`} style={{ width: `${v}%` }} /></div>
              </div>
            ))}
            <figcaption className="text-[15px] text-muted">Share of physicians&apos; answers that were correct.</figcaption>
          </figure>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold">How a problem runs</h2>
            <p className="mt-3">Seven problems in all, across six settings. Students need only a browser; their answers stay on the page and are not saved.</p>
            <p className="mt-3"><Link className="link" href="/teachers">Notes for teachers</Link></p>
          </div>
          <dl className="divide-y divide-line border-y border-line lg:col-span-7">
            {[
              ["Predict", "Commit to a gut estimate before seeing any picture. A wrong guess is useful: it shows which idea to work on."],
              ["Diagnose", "The estimate is matched to known mistakes, such as reading the test's sensitivity as the chance of disease, or ignoring how rare the condition is."],
              ["Count", "The same numbers become 1,000 people in a tree and a grid of dots. The student counts the positives and the real cases."],
              ["Explain and transfer", "Pick the explanation that fits the counts, then meet a new setting. The understanding map shows ideas, not points."],
              ["Turn it around", "Four problems run backwards: how good a test, how common a condition or how many repeat tests it would take. Feedback is built from the student's own answer."],
            ].map(([t, d]) => (
              <div key={t} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6"><dt className="font-bold">{t}</dt><dd className="sm:col-span-2">{d}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
