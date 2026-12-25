"use client";
import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { tally } from "@/lib/classcode";

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Paste the students' results codes; see which misconception each problem drew. Nothing leaves this browser. */
export default function ClassTally() {
  const [text, setText] = useState("");
  const t = useMemo(() => tally(text), [text]);
  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Class results</h1>
      <p className="mt-3 max-w-2xl text-lg">After the lesson, each student presses &ldquo;Copy my results code&rdquo; and sends it to you. Paste the codes here, one per line, to see which wrong idea each problem drew across the class. The codes hold only first estimates and the misconception each matched; nothing is sent anywhere.</p>
      <label htmlFor="codes" className="mt-6 block font-bold">Results codes</label>
      <textarea id="codes" className="mt-1 h-40 w-full border-2 border-line p-3 font-mono text-sm focus:border-pen" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="PT1-…" />
      <p className="mt-2 text-[15px] text-muted" aria-live="polite">{t.students} student{t.students === 1 ? "" : "s"}{t.skipped ? `; ${t.skipped} code${t.skipped === 1 ? "" : "s"} could not be read` : ""}{t.duplicates ? `; ${t.duplicates} repeated code${t.duplicates === 1 ? "" : "s"} counted once` : ""}.{t.names.length > 0 && <> From: {t.names.join(", ")}.</>}</p>
      {t.problems.length > 0 && (
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Class results by problem">
          <table className="w-full text-left">
            <caption className="sr-only">For each problem: students who tried it, right on the first try, median first estimate, then the wrong ideas that showed</caption>
            <thead><tr className="border-b-2 border-ink"><th className="py-2 pr-3">Problem</th><th className="py-2 pr-3">Tried</th><th className="py-2 pr-3">Right first try</th><th className="py-2">Median estimate</th></tr></thead>
            <tbody>
              {t.problems.map((p) => (
                <Fragment key={p.key}>
                  <tr className="align-top">
                    <th scope="row" className="pt-3 pr-3 text-left font-bold">{p.title}</th>
                    <td className="num pt-3 pr-3">{p.n}</td>
                    <td className="num pt-3 pr-3">{p.right} ({pct(p.right / p.n)})</td>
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
      <p className="mt-6"><Link className="link" href="/teachers">Back to the teacher notes</Link></p>
    </article>
  );
}
