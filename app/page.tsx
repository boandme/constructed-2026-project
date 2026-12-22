import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">Statistics · Health literacy · Biology</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            A test catches 90% of cancers. You test positive. <span className="text-brand">What&apos;s the chance you have cancer?</span>
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Most people say about 90%. In a screening programme where 1% have the cancer, the answer is about 9%. PosiTrue doesn&apos;t just mark you
            wrong: it works out <em>which</em> mistake you made, has you count real people to see why, and checks the idea sticks somewhere new.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/learn" className="btn btn-primary !px-5 !py-3 text-base">Start the lesson</Link>
            <Link href="/sandbox" className="btn btn-ghost !px-5 !py-3 text-base">Open the sandbox</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-5 md:grid-cols-2">
          <figure className="card p-6">
            <p className="text-5xl font-semibold text-coral tabular">10%</p>
            <figcaption className="mt-2 text-muted">of physicians&apos; answers for the positive predictive value of four diagnostic tests were correct when the information was given as probabilities…</figcaption>
          </figure>
          <figure className="card p-6">
            <p className="text-5xl font-semibold text-sage tabular">46%</p>
            <figcaption className="mt-2 text-muted">…and 46% when the same information was given as natural frequencies (counts of people).</figcaption>
          </figure>
        </div>
        <p className="mt-3 text-xs text-muted">Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. <i>Acad Med</i> 1998 (48 physicians).</p>
      </section>
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
          {[
            ["Predict", "Commit to a gut estimate first. Wrong guesses are the most useful, because they show which idea to work on."],
            ["Diagnose", "Your number is matched to known misconceptions, such as mixing up sensitivity with the chance of disease, or ignoring how rare the condition is."],
            ["Count", "The same numbers as 1,000 people. You count the positives yourself, then see what share are real."],
            ["Explain & transfer", "Pick the explanation that fits, then face a new setting. The understanding map shows ideas, not points."],
          ].map(([t, d]) => <div key={t}><h2 className="text-lg font-semibold">{t}</h2><p className="mt-2 text-muted">{d}</p></div>)}
        </div>
      </section>
    </>
  );
}
