"use client";
import { apiFetch } from "@/lib/api-client";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconArray, Legend, Tree, type Freq } from "./IconArray";
import { SCENARIOS } from "@/lib/scenarios";
import { progress } from "@/lib/progress";
import { meaning } from "@/lib/meaning";
import { GuessLine } from "./GuessLine";

interface Diag { key: string; name: string; feedback: string; correct: boolean; truth: number; error: number }
interface Resp { ok: true; diagnosis: Diag; frequencies: Freq; second?: Freq }
type Stage = "predict" | "observe" | "explain" | "done";

const IDEAS = [
  { key: "inverse", label: "The chance of a positive if you have it isn't the chance you have it if you're positive" },
  { key: "base-rate", label: "How common the condition is matters" },
  { key: "joint", label: "Divide by everyone who tested positive" },
  { key: "one-minus-fpr", label: "A small false-positive rate can still mean many false positives" },
  { key: "second", label: "A second test updates from the first result" },
];

/** "has the cancer" -> "have the cancer", "is infected" -> "are infected" (for plural subjects). */
const plural = (c: string) => c.replace(/^has /, "have ").replace(/^is /, "are ");
const pct = (x: number) => (x < 0.1 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);

export function Learn() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<Stage>("predict");
  const [guess, setGuess] = useState(50);
  const [resp, setResp] = useState<Resp | null>(null);
  const [countPos, setCountPos] = useState("");
  const [countTrue, setCountTrue] = useState("");
  const [countMsg, setCountMsg] = useState<string | null>(null);
  const [counted, setCounted] = useState(false);
  const [explain, setExplain] = useState<string | null>(null);
  const [history, setHistory] = useState<{ key: string; domain: string; diag: string; correct: boolean; guess: number; truth: number }[]>([]);
  const s = SCENARIOS[i % SCENARIOS.length];
  // keep keyboard and screen-reader users in place when a step's controls are replaced by the next step
  const feedbackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const problemRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (stage === "observe" && !counted) feedbackRef.current?.focus(); }, [stage, counted]);
  useEffect(() => { if (counted) nextRef.current?.focus(); }, [counted]);
  useEffect(() => { if (moved.current) problemRef.current?.focus(); moved.current = true; }, [i]);

  const ideaState = useMemo(() => {
    const m: Record<string, "unseen" | "shaky" | "solid"> = {};
    for (const idea of IDEAS) m[idea.key] = "unseen";
    for (const h of history) {
      if (!h.correct) {
        if (h.diag in m) m[h.diag] = "shaky";
        if (h.key === "second") m.second = "shaky";
      }
    }
    // an idea becomes solid after two later correct first-try answers in different domains
    const corrects = history.filter((h) => h.correct);
    const domains = new Set(corrects.map((h) => h.domain));
    for (const k of Object.keys(m)) {
      if (k === "second") {
        if (history.some((h) => h.key === "second" && h.correct)) m.second = "solid";
        continue;
      }
      if (domains.size >= 2 && corrects.length >= 2) m[k] = m[k] === "unseen" || m[k] === "shaky" ? "solid" : m[k];
    }
    return m;
  }, [history]);
  const streak = (() => {
    let n = 0;
    for (let k = history.length - 1; k >= 0 && history[k].correct; k--) n++;
    return n;
  })();
  const mastered = streak >= 2 && new Set(history.slice(-2).map((h) => h.domain)).size >= 2;

  async function submit() {
    const r = await apiFetch("/api/diagnose", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scenario: s.key, answer: guess / 100 }) }).then((x) => x.json());
    if (!r.ok) return;
    setResp(r);
    setHistory((h) => [...h, { key: s.key, domain: s.domain, diag: r.diagnosis.key, correct: r.diagnosis.correct, guess: guess / 100, truth: r.diagnosis.truth }]);
    setStage("observe");
  }
  function next() {
    setI(i + 1);
    setStage("predict");
    setGuess(50);
    setResp(null);
    setCountPos("");
    setCountTrue("");
    setCountMsg(null);
    setCounted(false);
    setExplain(null);
  }
  function checkCounts() {
    if (!resp) return;
    const f = s.twist ? resp.second! : resp.frequencies;
    const pos = Number(countPos), tru = Number(countTrue);
    if (pos !== f.positives) return setCountMsg(`Not quite. Count every dot that tested positive (red and orange). There are ${f.tp} red and ${f.fp} orange.`);
    if (tru !== f.tp) return setCountMsg(`${pos} positives is right. How many of those are red (really ${plural(s.condition)})?`);
    setCountMsg(null);
    setCounted(true);
  }
  const f = resp ? (s.twist ? resp.second! : resp.frequencies) : null;
  const explanations = [
    { key: "right", text: s.twist ? "The first positive raises the chance; the second positive starts from that higher chance and raises it again." : "Most positives come from the much bigger group without the condition, so true positives are only a fraction of all positives." },
    { key: "inverse", text: `The test catches ${pct(s.sens)} of people who ${plural(s.condition)}, so a positive means a ${pct(s.sens)} chance.` },
    { key: "accuracy", text: "The test is accurate, so a positive result is almost always right." },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      <div className="min-w-0 space-y-8 lg:col-span-3">
        <div className="problem">
          <p className="text-[15px] font-bold text-muted">Problem {i + 1} of {SCENARIOS.length}: {s.domain}</p>
          <h2 ref={problemRef} tabIndex={-1} className="mt-1 text-2xl font-extrabold sm:text-3xl">{s.title}</h2>
          <p className="mt-3 max-w-3xl text-lg">{s.story}</p>
          <p className="mt-2 text-sm text-muted">Numbers are illustrative, chosen for learning, not the performance of a real product.</p>
        </div>

        {stage === "predict" && (
          <div className="squared space-y-4 border border-line p-4 sm:p-6">
            <h3 className="text-xl font-extrabold">Predict</h3>
            <label htmlFor="guess" className="block text-lg">
              {s.twist ? `After two positive results, what is the chance this person ${s.condition}?` : `Someone gets a positive ${s.test}. What is the chance they ${s.condition}?`}
            </label>
            <div className="flex items-center gap-4">
              <input id="guess" type="range" min={0} max={100} step={0.5} value={guess} onChange={(e) => setGuess(Number(e.target.value))} className="h-11 w-full accent-[#1f3fa6]" />
              <input aria-label="Your estimate in percent" type="number" min={0} max={100} step={0.5} value={guess} onChange={(e) => setGuess(Math.min(100, Math.max(0, Number(e.target.value))))} className="field !w-24 text-right text-xl font-bold" />
              <span className="text-lg">%</span>
            </div>
            <p className="text-sm text-muted">Go with your gut. A wrong guess is more useful than a lucky one, because it shows which idea to work on.</p>
            <button className="btn btn-primary" onClick={submit}>Lock in my prediction</button>
          </div>
        )}

        {stage !== "predict" && resp && f && (
          <>
            <div ref={feedbackRef} tabIndex={-1} className={`border-2 px-4 py-4 sm:px-6 ${resp.diagnosis.correct ? "border-ok bg-ok-soft" : "border-pen bg-pen-soft"}`} role="status">
              <p className="text-lg font-bold">You said <span className="pen">{guess}%</span>. {resp.diagnosis.correct ? "That's it." : `What that suggests: ${resp.diagnosis.name.toLowerCase()}.`}</p>
              <p className="mt-1">{resp.diagnosis.feedback}</p>
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-extrabold">Count the people</h3>
              <p>{s.twist ? `Take only the ${resp.frequencies.positives} people who tested positive the first time, and test them again:` : `Imagine ${f.N.toLocaleString("en-US")} people like this.`}</p>
              <Tree f={f} condition={plural(s.condition)} />
              <IconArray f={f} onlyPositives={counted} cols={f.N > 200 ? 50 : 20} />
              <Legend f={f} />
              {!counted ? (
                <div className="squared grid gap-4 border border-line p-4 sm:grid-cols-3 sm:items-end">
                  <div>
                    <label className="label" htmlFor="cp">How many test positive?</label>
                    <input id="cp" inputMode="numeric" className="field tabular" value={countPos} onChange={(e) => setCountPos(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="ct">How many of them really {plural(s.condition)}?</label>
                    <input id="ct" inputMode="numeric" className="field tabular" value={countTrue} onChange={(e) => setCountTrue(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={checkCounts}>Check my counts</button>
                  {countMsg && <p role="status" className="font-bold text-coral sm:col-span-3">{countMsg}</p>}
                </div>
              ) : (
                <div className="border-t-2 border-ink pt-4" role="status">
                  <p className="text-xl font-bold">
                    <span className="num text-tp">{f.tp}</span> of the <span className="num">{f.positives}</span> positives really {plural(s.condition)}: about <span className="num text-tp">{pct(resp.diagnosis.truth)}</span>, {meaning(f, s.key !== "spam").odds}.
                  </p>
                  <p className="mt-1">{meaning(f, s.key !== "spam").verdict} {meaning(f, s.key !== "spam").next}</p>
                  <div className="mt-3"><GuessLine guess={guess / 100} truth={resp.diagnosis.truth} /></div>
                </div>
              )}
              {counted && stage === "observe" && <button ref={nextRef} className="btn btn-primary" onClick={() => setStage("explain")}>Next: explain it</button>}
            </div>
            {(stage === "explain" || stage === "done") && (
              <div className="space-y-3">
                <h3 className="text-xl font-extrabold">Explain</h3>
                <p className="text-lg">Which explanation fits what you counted?</p>
                <div className="space-y-2" role="radiogroup" aria-label="Explanations">
                  {explanations.map((e) => (
                    <button key={e.key} role="radio" aria-checked={explain === e.key} className={`block min-h-12 w-full border-2 px-4 py-3 text-left ${explain === e.key ? (e.key === "right" ? "border-ok bg-ok-soft font-bold" : "border-coral bg-paper") : "border-line hover:border-pen hover:bg-pen-soft"}`} onClick={() => { setExplain(e.key); if (e.key === "right") setStage("done"); }}>
                      {e.text}
                    </button>
                  ))}
                </div>
                {explain && explain !== "right" && <p role="status" className="font-bold text-coral">Look at the picture again: compare the red dots with the orange ones.</p>}
                {stage === "done" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-bold text-ok">Exactly. Now try it somewhere new.</p>
                    <button className="btn btn-primary" onClick={next}>Next problem</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <aside className="space-y-8">
        <div className="problem">
          <h2 className="text-lg font-extrabold">Understanding map</h2>
          <p className="mt-1 text-sm text-muted">Not a score. Ideas turn solid when you get first-try predictions right in two different settings.</p>
          <ul className="mt-3 space-y-3 text-[15px]">
            {IDEAS.map((idea) => {
              const st = ideaState[idea.key];
              return (
                <li key={idea.key} className="flex items-start gap-2">
                  <span aria-hidden="true" className={`mt-1.5 inline-block h-3.5 w-3.5 shrink-0 rounded-full border-2 ${st === "solid" ? "border-ok bg-ok" : st === "shaky" ? "border-coral bg-paper" : "border-tn bg-paper"}`} />
                  <span>{idea.label} <span className={`block text-sm font-bold ${st === "solid" ? "text-ok" : st === "shaky" ? "text-coral" : "text-muted"}`}>{st === "solid" ? "solid" : st === "shaky" ? "still shaky" : "not tested yet"}</span></span>
                </li>
              );
            })}
          </ul>
          {(() => {
            const right = history.filter((h) => h.correct);
            const settings = new Set(right.map((h) => h.domain)).size;
            if (settings !== 1 || !Object.values(ideaState).includes("shaky")) return null;
            return <p className="mt-3 text-sm font-bold">One more right first try, in a different setting, turns the red ideas solid.</p>;
          })()}
        </div>
        <div className="problem text-[15px]">
          <h2 className="text-lg font-extrabold">Your predictions</h2>
          {history.length === 0 ? <p className="mt-1 text-muted">None yet.</p> : (
            <ol className="mt-2 space-y-1">
              {history.map((h, k) => (
                <li key={k}>
                  <div className="flex justify-between gap-2"><span>{SCENARIOS.find((x) => x.key === h.key)?.domain}</span><span className={`font-bold ${h.correct ? "text-ok" : "text-coral"}`}>{h.correct ? "first try" : "learned"}</span></div>
                  <p className="text-sm text-muted">you said <span className="pen">{pct(h.guess)}</span> · really <span className="num">{pct(h.truth)}</span></p>
                </li>
              ))}
            </ol>
          )}
          {(() => {
            const p = progress(history);
            if (!p) return null;
            return (
              <p className="mt-3 border-t border-line pt-2">
                Your first gut estimate was <strong className="tabular">{p.first} {p.first === 1 ? "point" : "points"}</strong> off.{" "}
                {p.recent === 1 ? "Your latest was" : "Your latest two were"} <strong className="tabular">{p.latest} {p.latest === 1 ? "point" : "points"}</strong> off
                {p.recent === 2 ? " on average" : ""}
                {p.closer ? ", before seeing any picture." : ". Keep counting the people."}
              </p>
            );
          })()}
          {mastered && <p className="mt-3 border-2 border-ok bg-ok-soft px-3 py-2 font-bold text-ok">Two in a row, in different settings. You have the idea, and it holds somewhere new.</p>}
        </div>
      </aside>
    </div>
  );
}
