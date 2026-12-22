"use client";
import { useState } from "react";
import { naturalFrequencies, ppv } from "@/lib/bayes";
import { IconArray, Legend } from "./IconArray";

export function Sandbox() {
  const [prev, setPrev] = useState(1);
  const [sens, setSens] = useState(90);
  const [spec, setSpec] = useState(91);
  const p = { prev: prev / 100, sens: sens / 100, spec: spec / 100 };
  const f = naturalFrequencies(p);
  const v = ppv(p);
  // PPV vs prevalence curve
  const W = 600, H = 260, M = { l: 44, r: 12, t: 12, b: 36 };
  const xs = Array.from({ length: 101 }, (_, i) => Math.pow(10, -3 + (i / 100) * 3)); // 0.1% .. 100%
  const sx = (x: number) => M.l + ((Math.log10(x) + 3) / 3) * (W - M.l - M.r);
  const sy = (y: number) => H - M.b - y * (H - M.t - M.b);
  const path = xs.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(ppv({ ...p, prev: Math.min(0.999, x) })).toFixed(1)}`).join("");
  const slider = (id: string, label: string, val: number, set: (n: number) => void, min: number, max: number, step: number) => (
    <div>
      <label className="label" htmlFor={id}>{label} <span className="normal-case tabular">{val}%</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#7c3aed]" />
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card space-y-4 p-5">
        {slider("prev", "How common (prevalence)", prev, setPrev, 0.1, 50, 0.1)}
        {slider("sens", "Sensitivity (catches)", sens, setSens, 50, 100, 1)}
        {slider("spec", "Specificity (clears)", spec, setSpec, 50, 100, 0.5)}
        <div className="rounded-xl bg-brand-soft p-4">
          <p className="text-sm text-muted">Chance a positive is real</p>
          <p className="text-4xl font-semibold tabular text-brand">{(v * 100).toFixed(v < 0.1 ? 1 : 0)}%</p>
          <p className="mt-1 text-sm tabular">{f.tp} true positives out of {f.positives} positives, per 1,000 people</p>
        </div>
      </div>
      <div className="space-y-5 lg:col-span-2">
        <div className="card p-5">
          <IconArray f={f} />
          <div className="mt-3"><Legend f={f} /></div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Same test, different places: the chance a positive is real vs how common the condition is</h2>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img" aria-label="Positive predictive value rises with prevalence">
            {[0, 0.25, 0.5, 0.75, 1].map((y) => <g key={y}><line x1={M.l} x2={W - M.r} y1={sy(y)} y2={sy(y)} stroke="#e5e7eb" /><text x={M.l - 6} y={sy(y) + 4} textAnchor="end" fontSize="11" fill="#4b5563">{y * 100}%</text></g>)}
            {[0.001, 0.01, 0.1, 1].map((x) => <text key={x} x={sx(x)} y={H - M.b + 16} textAnchor="middle" fontSize="11" fill="#4b5563">{x * 100}%</text>)}
            <path d={path} fill="none" stroke="#7c3aed" strokeWidth="2.6" />
            <circle cx={sx(p.prev)} cy={sy(v)} r="6" fill="#c2410c" />
            <text x={(W + M.l) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="#4b5563">prevalence (log scale)</text>
          </svg>
        </div>
      </div>
    </div>
  );
}
