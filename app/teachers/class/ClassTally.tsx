"use client";
import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { sampleClassCodes, tally } from "@/lib/classcode";

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Paste the students' results codes; see which misconception each problem drew. Nothing leaves this browser. */
export default function ClassTally() {
  const [text, setText] = useState("");
  const t = useMemo(() => tally(text), [text]);
  const sample = useMemo(() => sampleClassCodes().join("\n"), []);
  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Class results</h1>
      <p className="mt-3 max-w-2xl text-lg">After the lesson, each student presses &ldquo;Copy my results code&rdquo; and sends it to you. Paste the codes here, one per line, to see which wrong idea each problem drew across the class. Codes from What would it take? go in the same box, and two codes with the same name count as one student. The codes hold only first answers and the misconception each matched; nothing is sent anywhere.</p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <label htmlFor="codes" className="block font-bold">Results codes</label>
        {text.trim() === "" ? (
          <button type="button" className="btn btn-ghost" onClick={() => setText(sample)}>Try it with a sample class</button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => setText("")}>Clear the codes</button>
        )}
      </div>
      {text === sample && <p className="mt-2 text-[15px]" role="status">These are six made-up students, so you can see what the tally shows before a lesson. Clear them before pasting your class&rsquo;s codes.</p>}
      <textarea id="codes" className="mt-1 h-40 w-full break-all border-2 border-line p-3 font-mono text-sm focus:border-pen" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="PT1-…" />
      <p className="mt-2 text-[15px] text-muted" aria-live="polite">{t.students} student{t.students === 1 ? "" : "s"}{t.skipped ? `; ${t.skipped} code${t.skipped === 1 ? "" : "s"} could not be read` : ""}{t.duplicates ? `; ${t.duplicates} repeated code${t.duplicates === 1 ? "" : "s"} counted once` : ""}.{t.names.length > 0 && <> From: {t.names.join(", ")}.</>}</p>
      {t.problems.length > 0 && (
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Class results by problem">
          <table className="w-full text-left">
            <caption className="sr-only">For each problem: students who tried it, right on the first try, median first estimate, then the wrong ideas that showed</caption>
            <thead><tr className="border-b-2 border-ink"><th className="py-2 pr-3">Problem</th><th className="py-2 pr-3">Tried</th><th className="py-2 pr-3">Right first try</th><th className="py-2">Median<span className="hidden sm:inline"> estimate</span></th></tr></thead>
            <tbody>
              {t.problems.map((p) => (
                <Fragment key={p.key}>
                  <tr className="align-top">
                    <th scope="row" className="pt-3 pr-3 text-left font-bold">{p.title}</th>
                    <td className="num pt-3 pr-3">{p.n}</td>
                    <td className="num pt-3 pr-3">
                      <span className="flex items-center gap-2">
                        <span className="relative hidden h-3 w-20 shrink-0 bg-hair sm:inline-block" aria-hidden="true"><span className="absolute inset-y-0 left-0 bg-ok" style={{ width: pct(p.right / p.n) }} /></span>
                        <span className="whitespace-nowrap">{p.right} ({pct(p.right / p.n)})</span>
                      </span>
                    </td>
                    <td className="num pt-3">{p.medianGuess === null ? "–" : pct(p.medianGuess)}</td>
                  </tr>
                  <tr className="border-b border-line">
                    <td colSpan={4} className="pb-3 pt-1 text-[15px]"><span className="font-bold">Wrong ideas: </span>{p.misconceptions.length ? p.misconceptions.map((m) => `${m.name} (${m.count})`).join("; ") : "none"}</td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[15px] text-muted">The commonest wrong idea is the one to discuss first; the teacher notes say what each one means and how to address it.</p>
        </div>
      )}
      {t.challenges.length > 0 && (
        <section className="mt-10" aria-labelledby="ch-h">
          <h2 id="ch-h" className="text-2xl font-extrabold">What would it take?</h2>
          <p className="mt-2 max-w-2xl text-[17px]">The same idea asked backwards. A class that got the forward problems right but falls short here has learned the steps, not yet the balance of real cases against false alarms.</p>
          <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="What would it take? results by problem">
            <table className="w-full text-left">
              <caption className="sr-only">For each backwards problem: students who answered, right on the first answer, first answers short of what it takes, first answers asking for more than needed, and the exact answer</caption>
              <thead><tr className="border-b-2 border-ink"><th className="py-2 pr-2 sm:pr-3">Problem</th><th className="py-2 pr-2 sm:pr-3">Tried</th><th className="py-2 pr-2 sm:pr-3">Right<span className="hidden sm:inline"> first answer</span></th><th className="py-2 pr-2 sm:pr-3"><span className="sm:hidden">Short</span><span className="hidden sm:inline">Fell short</span></th><th className="py-2 pr-2 sm:pr-3"><span className="sm:hidden">Over</span><span className="hidden sm:inline">More than needed</span></th><th className="py-2">Exact</th></tr></thead>
              <tbody>
                {t.challenges.map((c) => (
                  <tr key={c.key} className="border-b border-line align-top">
                    <th scope="row" className="py-3 pr-2 sm:pr-3 text-left font-bold">{c.title}</th>
                    <td className="num py-3 pr-2 sm:pr-3">{c.n}</td>
                    <td className="num py-3 pr-2 sm:pr-3">
                      <span className="flex items-center gap-2">
                        <span className="relative hidden h-3 w-20 shrink-0 bg-hair sm:inline-block" aria-hidden="true"><span className="absolute inset-y-0 left-0 bg-ok" style={{ width: pct(c.right / c.n) }} /></span>
                        <span className="whitespace-nowrap">{c.right} ({pct(c.right / c.n)})</span>
                      </span>
                    </td>
                    <td className="num py-3 pr-2 sm:pr-3">{c.short}</td>
                    <td className="num py-3 pr-2 sm:pr-3">{c.over}</td>
                    <td className="num py-3">{c.exact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[15px] text-muted">&ldquo;Fell short&rdquo; (Short) means a first answer (a test, a share of people with the condition, or a number of repeats) that leaves a positive right less often than the problem asks, because false alarms still outweigh real cases. It is the base-rate mistake in its backwards form. &ldquo;More than needed&rdquo; (Over) is safe but not exact; on Choosing where to test, an answer near 50% shows the idea that half the people must have the condition for half the positives to be real.</p>
        </section>
      )}
      <p className="mt-6"><Link className="link" href="/teachers">Back to the teacher notes</Link></p>
    </article>
  );
}
