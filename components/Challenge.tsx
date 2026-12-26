"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CHALLENGES, answer, balance, feedback, fmt, resultAt, type Challenge } from "@/lib/challenge";
import { C } from "./IconArray";
import { encodeResults } from "@/lib/classcode";

type Result = { first: number; right: boolean };

/** One group of positives as dots, so the student can see which side is bigger. Large groups become a bar. */
function Group({ n, color, ring, label, max }: { n: number; color: string; ring?: boolean; label: string; max: number }) {
  const cols = 25, s = 14;
  if (max > 300) {
    return (
      <div>
        <p className="text-[15px] font-bold">{label}: <span className="mono">{n.toLocaleString("en-US")}</span></p>
        <div className="mt-1 h-5 border border-ink" aria-hidden="true"><div className="h-full" style={{ width: `${(n / max) * 100}%`, background: color }} /></div>
      </div>
    );
  }
  const rows = Math.max(1, Math.ceil(n / cols));
  return (
    <div>
      <p className="text-[15px] font-bold">{label}: <span className="mono">{n}</span></p>
      <svg viewBox={`0 0 ${cols * s} ${rows * s}`} className="mt-1 block w-full max-w-[350px]" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={(i % cols) * s + s / 2} cy={Math.floor(i / cols) * s + s / 2} r={s * 0.36} fill={color} stroke={ring ? "#20242b" : undefined} strokeWidth={ring ? 1 : undefined} />
        ))}
      </svg>
    </div>
  );
}

function Balance({ c, v }: { c: Challenge; v: number }) {
  const b = balance(c, v);
  const r = resultAt(c, v);
  const max = Math.max(b.real, b.alarms, 1);
  const tipped = b.real >= b.alarms;
  return (
    <figure className="panel squared p-4" aria-label={`Of ${b.N} people, ${b.real} real cases and ${b.alarms} false alarms test positive. A positive is right ${Math.round(r * 100)}% of the time.`}>
      <figcaption className="text-[15px] text-muted">The positives among {b.N.toLocaleString("en-US")} {c.key === "spec-newborn" ? "babies" : "people"}, at <span className="pen">{fmt(c, v)}</span></figcaption>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <Group n={b.real} color={C.tp} label={`Really ${c.condition}`} max={max} />
        <Group n={b.alarms} color={C.fp} label="False alarms" max={max} />
      </div>
      <p className="mt-4 border-t-2 border-ink pt-3 text-lg font-bold">
        A positive is right <span className={r >= c.target ? "text-ok" : "text-coral"}>{(r * 100).toFixed(r < 0.1 ? 1 : 0)}%</span> of the time.{" "}
        <span className="font-normal text-muted">{c.unknown === "repeats" ? `Goal: ${c.target * 100}% or more.` : tipped ? "Real cases are at least as many as false alarms." : "False alarms outnumber real cases."}</span>
      </p>
    </figure>
  );
}

export function ChallengeSet() {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  const c = CHALLENGES[i];
  const done = results[c.key];
  const [text, setText] = useState("");
  const [tryV, setTryV] = useState<number | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const v = Number(text);
  const valid = text.trim() !== "" && Number.isFinite(v) && v >= c.min && v <= c.max && (c.unknown !== "repeats" || Number.isInteger(v));
  const fb = useMemo(() => (done ? feedback(c, done.first) : null), [c, done]);

  const check = () => {
    if (!valid) return;
    setResults((r) => ({ ...r, [c.key]: { first: v, right: feedback(c, v).right } }));
    setTryV(v);
    setTimeout(() => resultRef.current?.focus(), 50);
  };
  const go = (n: number) => { setI(n); setText(""); setTryV(results[CHALLENGES[n].key]?.first ?? null); };
  const [student, setStudent] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const copyCode = async () => {
    const code = encodeResults(student, [], tried.map((x) => ({ key: x.key, first: results[x.key].first })));
    try { await navigator.clipboard.writeText(code); setCodeNote("Code copied. Paste it where your teacher collects them. Use the same name as on your other code and the two are counted as one student."); } catch { setCodeNote(code); }
  };
  const tried = CHALLENGES.filter((x) => results[x.key]);
  const printSlip = () => {
    document.body.dataset.print = "slip";
    const done = () => { delete document.body.dataset.print; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <ol className="flex flex-wrap gap-2 lg:col-span-12" aria-label="Problems">
        {CHALLENGES.map((x, n) => {
          const r = results[x.key];
          return (
            <li key={x.key}>
              <button type="button" onClick={() => go(n)} aria-current={n === i ? "step" : undefined}
                className={`min-h-[44px] border-2 px-3 py-1 text-left text-[15px] font-bold ${n === i ? "border-ink bg-pen-soft" : "border-line bg-paper hover:border-pen"}`}>
                {n + 1}. {x.setting}
                <span className={`block text-sm font-normal ${r ? (r.right ? "text-ok" : "text-muted") : "text-muted"}`}>{r ? (r.right ? "right first try" : `first try ${fmt(x, r.first)}`) : "not tried"}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <section className="problem lg:col-span-5" aria-labelledby="ch-h">
        <p className="text-sm font-bold text-muted">Problem {i + 1} of {CHALLENGES.length} · {c.setting}</p>
        <h2 id="ch-h" className="mt-1 text-2xl font-extrabold">{c.ask}</h2>
        <p className="mt-3 text-[17px]">{c.story}</p>
        {!done ? (
          <div className="mt-6">
            <label className="label" htmlFor="ch-in">{c.unknown === "repeats" ? "Positive tests in a row" : c.unknown === "spec" ? "Share it must clear, in %" : "How common, in %"}</label>
            <div className="flex flex-wrap items-end gap-3">
              <input id="ch-in" type="number" inputMode="decimal" min={c.min} max={c.max} step={c.step} value={text} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && check()} className="field !w-32 text-right text-xl font-bold" aria-describedby="ch-hint" />
              <button className="btn btn-primary" disabled={!valid} onClick={check}>Check my answer</button>
            </div>
            <p id="ch-hint" className="mt-2 text-sm text-muted">
              {text.trim() !== "" && !valid ? `Enter ${c.unknown === "repeats" ? "a whole number" : "a number"} from ${c.min} to ${c.max}.` : "Work it out on paper with 1,000 people first. Your first answer is the one that counts."}
            </p>
          </div>
        ) : (
          <div ref={resultRef} tabIndex={-1} className="mt-6 outline-none" aria-live="polite">
            <p className={`text-lg font-bold ${done.right ? "text-ok" : "text-coral"}`}>
              You said <span className="pen">{fmt(c, done.first)}</span>. {done.right ? "That is right." : `It takes ${fmt(c, Number(answer(c).toFixed(c.unknown === "repeats" ? 0 : c.step < 0.1 ? 2 : 1)))}.`}
            </p>
            <ul className="mt-3 space-y-2 text-[17px]">
              {fb!.lines.map((l) => <li key={l}>{l}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              {i < CHALLENGES.length - 1 ? <button className="btn btn-primary" onClick={() => go(i + 1)}>Next problem</button> : <Link className="btn btn-primary" href="/sandbox">Open the sandbox</Link>}
              <button className="btn btn-ghost" onClick={() => { setResults((r) => { const n = { ...r }; delete n[c.key]; return n; }); setText(""); setTryV(null); }}>Try this one again</button>
            </div>
          </div>
        )}
      </section>

      <section className="lg:col-span-7" aria-labelledby="bal-h">
        <h2 id="bal-h" className="text-lg font-extrabold">Real cases against false alarms</h2>
        {done && tryV !== null ? (
          <>
            <Balance c={c} v={tryV} />
            <label className="label mt-4" htmlFor="ch-try">Try other values: <span className="pen">{fmt(c, tryV)}</span></label>
            <input id="ch-try" type="range" className="w-full accent-pen" min={c.min} max={c.max} step={c.step} value={tryV} onChange={(e) => setTryV(Number(e.target.value))} />
            <p className="text-sm text-muted">Move it until the two groups match{c.unknown === "repeats" ? ", or the false alarms are a small share of the positives" : ""}.</p>
          </>
        ) : (
          <div className="panel squared mt-2 p-4 text-[15px] text-muted">
            <p>After your answer, the positives appear here as people: the ones who really {c.condition} in red, false alarms in amber.</p>
            <p className="mt-2">A positive is right half the time exactly when the two groups are the same size.</p>
          </div>
        )}
      </section>

      {tried.length > 0 && (
        <section className="problem no-print lg:col-span-5" aria-labelledby="slip-h">
          <h2 id="slip-h" className="text-lg font-extrabold">For the teacher</h2>
          <label className="label mt-2" htmlFor="ch-name">Your name, for the printout and the code</label>
          <input id="ch-name" className="mt-1 min-h-11 w-full border-2 border-line px-3 py-2 focus:border-pen" value={student} onChange={(e) => setStudent(e.target.value)} autoComplete="name" />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={printSlip}>Print my answers</button>
            <button type="button" className="btn btn-ghost" onClick={copyCode}>Copy my results code</button>
          </div>
          <p className="mt-2 text-sm text-muted">The printout is one page: each first answer against the exact one. The code holds only your name and first answers. Nothing is saved or sent.</p>
          {codeNote && <p role="status" className="mt-2 break-all text-sm">{codeNote}</p>}
        </section>
      )}
      <section className="results-slip" aria-hidden="true">
        <h2 className="text-xl font-extrabold">PosiTrue: answers to What would it take?</h2>
        <p className="mt-1">Name: {student.trim() || "________________________"} &nbsp;·&nbsp; {new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>
        <p className="mt-1">{tried.length} of {CHALLENGES.length} problems tried, {tried.filter((x) => results[x.key].right).length} right on the first answer.</p>
        <table className="mt-3 w-full border-collapse text-left">
          <thead><tr className="border-b-2 border-ink"><th className="py-1 pr-3">Problem</th><th className="py-1 pr-3">First answer</th><th className="py-1 pr-3">Exact</th><th className="py-1 pr-3">A positive is right, at the first answer</th><th className="py-1">Right first answer</th></tr></thead>
          <tbody>
            {tried.map((x) => (
              <tr key={x.key} className="border-b border-line"><td className="py-1 pr-3">{x.setting}</td><td className="py-1 pr-3">{fmt(x, results[x.key].first)}</td><td className="py-1 pr-3">{fmt(x, Number(answer(x).toFixed(x.unknown === "repeats" ? 0 : 2)))}</td><td className="py-1 pr-3">{Math.round(resultAt(x, results[x.key].first) * 100)}%</td><td className="py-1">{results[x.key].right ? "yes" : "no"}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm">The idea behind every answer: a positive is right half the time exactly when real cases equal false alarms. A learning record, not a grade.</p>
      </section>
    </div>
  );
}
