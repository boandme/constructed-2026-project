"use client";
import { useState } from "react";
import { naturalFrequencies, ppv } from "@/lib/bayes";
import { IconArray, Legend } from "./IconArray";
import { meaning } from "@/lib/meaning";
import Link from "next/link";

export function Sandbox() {
  const [prev, setPrev] = useState(1);
  const [sens, setSens] = useState(90);
  const [spec, setSpec] = useState(91);
  const p = { prev: prev / 100, sens: sens / 100, spec: spec / 100 };
  const f = naturalFrequencies(p);
  const v = ppv(p);
  const m = meaning(f);
  // PPV vs prevalence curve
  const W = 600, H = 280, M = { l: 48, r: 16, t: 12, b: 40 };
  const xs = Array.from({ length: 101 }, (_, i) => Math.pow(10, -3 + (i / 100) * 3)); // 0.1% .. 100%
  const sx = (x: number) => M.l + ((Math.log10(x) + 3) / 3) * (W - M.l - M.r);
  const sy = (y: number) => H - M.b - y * (H - M.t - M.b);
  const path = xs.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(ppv({ ...p, prev: Math.min(0.999, x) })).toFixed(1)}`).join("");
  // where the same test's positives are right half the time: real cases equal false alarms
  const half = (1 - p.spec) / (p.sens + 1 - p.spec);
  const halfPct = half * 100;
  const halfOk = half > 0.001 && half < 0.999;
  const slider = (id: string, label: string, val: number, set: (n: number) => void, min: number, max: number, step: number) => (
    <div>
      <label className="label !flex justify-between gap-2" htmlFor={id}><span>{label}</span><span className="pen">{val}%</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={(e) => set(Number(e.target.value))} className="h-11 w-full accent-[#1f3fa6]" />
    </div>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="squared flex flex-col gap-4 self-start border border-line p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Same test, two places">
          <button type="button" className="btn btn-ghost !min-h-11 !px-3 text-[15px]" onClick={() => { setPrev(1); setSens(90); setSpec(91); }}>Screening, 1%</button>
          <button type="button" className="btn btn-ghost !min-h-11 !px-3 text-[15px]" onClick={() => { setPrev(20); setSens(90); setSpec(91); }}>Specialist clinic, 20%</button>
        </div>
        {slider("prev", "How common (prevalence)", prev, setPrev, 0.1, 50, 0.1)}
        {slider("sens", "Sensitivity (catches)", sens, setSens, 50, 100, 1)}
        {slider("spec", "Specificity (clears)", spec, setSpec, 50, 100, 0.5)}
        <div className="border-ink bg-paper max-lg:order-first max-lg:border-b-2 max-lg:pb-3 lg:border-t-2 lg:pt-3" role="status">
          <p className="font-bold">Chance a positive is real</p>
          <p className="num text-5xl font-bold text-tp">{(v * 100).toFixed(v < 0.1 ? 1 : 0)}%</p>
          <p className="mt-1">Per 1,000 people, <span className="num font-bold">{m.count}</span> positives are real: {m.odds}.</p>
          <p className="mt-2 text-[15px]">{m.verdict} {m.next}</p>
        </div>
      </div>
      <div className="min-w-0 space-y-8 lg:col-span-2">
        <div>
          <IconArray f={f} />
          <div className="mt-3"><Legend f={f} /></div>
        </div>
        <div className="problem">
          <h2 className="text-lg font-extrabold">Same test, different places</h2>
          <p className="text-[15px] text-muted">The chance a positive is real, against how common the condition is. The red dot is your setting.</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img" aria-label="Positive predictive value rises with prevalence">
            {[0, 0.25, 0.5, 0.75, 1].map((y) => <g key={y}><line x1={M.l} x2={W - M.r} y1={sy(y)} y2={sy(y)} stroke="#e5e7eb" /><text x={M.l - 6} y={sy(y) + 4} textAnchor="end" fontSize="13" fill="#4f5662" fontFamily="var(--font-mono)">{y * 100}%</text></g>)}
            {[0.001, 0.01, 0.1, 1].map((x) => <text key={x} x={sx(x)} y={H - M.b + 16} textAnchor="middle" fontSize="13" fill="#4f5662" fontFamily="var(--font-mono)">{x * 100}%</text>)}
            <path d={path} fill="none" stroke="#1f3fa6" strokeWidth="3" />
            {halfOk && (
              <g>
                <line x1={M.l} x2={sx(half)} y1={sy(0.5)} y2={sy(0.5)} stroke="#20242b" strokeDasharray="5 4" />
                <line x1={sx(half)} x2={sx(half)} y1={sy(0.5)} y2={sy(0)} stroke="#20242b" strokeDasharray="5 4" />
                <circle cx={sx(half)} cy={sy(0.5)} r="5" fill="#20242b" />
                <text x={sx(half) + (half > 0.3 ? -10 : 10)} y={sy(0.5) + (half > 0.3 ? -10 : 20)} textAnchor={half > 0.3 ? "end" : "start"} fontSize="14" fontWeight={700} fill="#20242b" stroke="#fff" strokeWidth={4} paintOrder="stroke">half of positives real at {halfPct < 1 ? halfPct.toFixed(2) : halfPct.toFixed(1)}%</text>
              </g>
            )}
            <circle cx={sx(p.prev)} cy={sy(v)} r="7" fill="#c1272d" stroke="#fff" strokeWidth="2" />
            <text x={sx(p.prev) + (p.prev > 0.3 ? -12 : 12)} y={sy(v) - 10} textAnchor={p.prev > 0.3 ? "end" : "start"} fontSize="14" fontWeight={700} fill="#c1272d" stroke="#fff" strokeWidth={4} paintOrder="stroke">your setting: {(v * 100).toFixed(v < 0.1 ? 1 : 0)}%</text>
            <text x={(W + M.l) / 2} y={H - 4} textAnchor="middle" fontSize="13" fill="#4f5662">how common the condition is (log scale)</text>
          </svg>
          {halfOk && <p className="mt-2 text-[15px]">With this test, a positive is right half the time once about <span className="pen">{halfPct < 1 ? halfPct.toFixed(2) : halfPct.toFixed(1)}%</span> of the people tested have the condition: there, real cases equal false alarms. {p.prev < half ? "Your setting is below that, so most positives are false alarms." : "Your setting is above that, so most positives are real."} <Link className="link" href="/challenge">Work it out yourself in What would it take?</Link></p>}
        </div>
      </div>
    </div>
  );
}
