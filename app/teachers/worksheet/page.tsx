import type { Metadata } from "next";
import { worksheetProblems } from "@/lib/worksheet";
import { PrintButton } from "@/components/PrintButton";

export const metadata: Metadata = { title: "Class worksheet · PosiTrue" };

const pct = (x: number) => (x < 0.1 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);
const short = (c: string) => c.replace(/^has /, "have ").replace(/^is /, "are ");

/** A frequency tree with only the top box filled in, for pencil work. */
function BlankTree({ N, condition, unit = "people" }: { N: number; condition: string; unit?: string }) {
  const box = (x: number, y: number, label: string, n?: number) => (
    <g>
      <rect x={x - 84} y={y - 30} width="168" height="60" fill="#fff" stroke="#20242b" strokeWidth="2" />
      {n !== undefined && <text x={x} y={y - 2} textAnchor="middle" fontSize="24" fontWeight="700" fill="#20242b" fontFamily="var(--font-mono)">{n.toLocaleString("en-US")}</text>}
      <text x={x} y={y + 20} textAnchor="middle" fontSize="17" fill="#4f5662">{label}</text>
    </g>
  );
  const line = (x1: number, y1: number, x2: number, y2: number) => <path d={`M${x1} ${y1 + 30}L${x2} ${y2 - 30}`} stroke="#20242b" strokeWidth="1.5" />;
  return (
    <svg viewBox="0 0 900 300" className="h-auto w-full" role="img" aria-label={`Blank frequency tree starting from ${N} ${unit}`}>
      {line(450, 40, 230, 145)}{line(450, 40, 670, 145)}
      {line(230, 145, 110, 255)}{line(230, 145, 340, 255)}{line(670, 145, 560, 255)}{line(670, 145, 790, 255)}
      {box(450, 40, unit, N)}
      {box(230, 145, condition)}
      {box(670, 145, "don't")}
      {box(110, 255, "test positive")}
      {box(340, 255, "test negative")}
      {box(560, 255, "test positive")}
      {box(790, 255, "test negative")}
    </svg>
  );
}

export default function Worksheet() {
  const probs = worksheetProblems();
  return (
    <article className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Class worksheet</h1>
          <p className="mt-2 max-w-2xl">Seven problems on letter paper, one blank frequency tree each, and an answer key on the last page. The numbers match the online lesson, so students can check their work there.</p>
        </div>
        <PrintButton label="Print the worksheet" />
      </div>

      <div className="border-b-2 border-ink pb-3">
        <p className="text-2xl font-extrabold">What does a positive test really mean?</p>
        <div className="mt-4 grid gap-4 text-[15px] sm:grid-cols-3">
          {["Name", "Class", "Date"].map((l) => <p key={l} className="border-b border-ink pb-1">{l}</p>)}
        </div>
        <p className="mt-4">For each problem: first write your gut estimate. Then fill in the tree, count everyone who tests positive, and work out what share of them really have the condition.</p>
      </div>

      {probs.map((p, k) => (
        <section key={p.scenario.key} className={`avoid-break mt-8 print:mt-4 ${k > 0 && k % 2 === 0 ? "print-break" : ""}`} aria-labelledby={`p-${k}`}>
          <h2 id={`p-${k}`} className="text-xl font-extrabold">Problem {k + 1}. {p.scenario.title}</h2>
          <p className="mt-1">{p.scenario.story}</p>
          <p className="mt-2 font-bold">{p.question}</p>
          <p className="mt-3">My gut estimate, before the tree: <span className="inline-block w-24 border-b border-ink">&nbsp;</span> %</p>
          <div className="mx-auto mt-3 print:mt-1 print:max-w-[72%]"><BlankTree N={p.N} condition={short(p.scenario.condition)} unit={p.scenario.unit} /></div>
          <p className="mt-2">Positives: <span className="inline-block w-20 border-b border-ink">&nbsp;</span> Of those, really {short(p.scenario.condition)}: <span className="inline-block w-20 border-b border-ink">&nbsp;</span> Chance: <span className="inline-block w-20 border-b border-ink">&nbsp;</span> %</p>
        </section>
      ))}

      <section className="print-break mt-12 border-t-2 border-ink pt-4" aria-labelledby="key-h">
        <h2 id="key-h" className="text-2xl font-extrabold">Answer key</h2>
        <p className="mt-1 text-[15px] text-muted">The common wrong answer is the test&apos;s sensitivity: it answers &ldquo;how likely is a positive if you have it&rdquo;, the reverse question.</p>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Answer key table">
          <table className="w-full min-w-[640px] text-[15px]">
            <thead className="text-left">
              <tr className="border-b-2 border-ink"><th scope="col" className="py-2 pr-3">Problem</th><th scope="col" className="px-3 py-2">People</th><th scope="col" className="px-3 py-2">Has it, positive</th><th scope="col" className="px-3 py-2">Doesn&apos;t, positive</th><th scope="col" className="px-3 py-2">Answer</th><th scope="col" className="px-3 py-2">Common wrong answer</th></tr>
            </thead>
            <tbody className="num">
              {probs.map((p, k) => (
                <tr key={p.scenario.key} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 text-left font-sans">{k + 1}. {p.scenario.domain}</th>
                  <td className="px-3 py-2">{p.N.toLocaleString("en-US")}</td>
                  <td className="px-3 py-2 text-tp">{p.f.tp}</td>
                  <td className="px-3 py-2 text-fp-text">{p.f.fp}</td>
                  <td className="px-3 py-2 font-bold">{p.f.tp} / {p.f.positives} = {pct(p.answer)}</td>
                  <td className="px-3 py-2">{p.scenario.twist ? `${pct(p.scenario.sens * p.scenario.sens)} (sensitivity squared)` : Math.abs(p.scenario.sens - p.answer) < 0.05 ? `${pct(p.scenario.sens)}: close this time, because the condition is common` : `${pct(p.scenario.sens)} (sensitivity)`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">Counts are rounded to whole people, so answers can differ from the exact formula by a fraction of a point. Numbers are illustrative, chosen for learning.</p>
      </section>
    </article>
  );
}
