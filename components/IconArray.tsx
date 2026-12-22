"use client";

export interface Freq { N: number; sick: number; well: number; tp: number; fn: number; fp: number; tn: number; positives: number }

const C = { tp: "#dc2626", fn: "#fca5a5", fp: "#f59e0b", tn: "#d1d5db" };

/** 1,000 people as dots. Sorted so groups are easy to count. */
export function IconArray({ f, onlyPositives = false, cols = 50 }: { f: Freq; onlyPositives?: boolean; cols?: number }) {
  const kinds: (keyof typeof C)[] = [];
  for (let i = 0; i < f.tp; i++) kinds.push("tp");
  for (let i = 0; i < f.fn; i++) kinds.push("fn");
  for (let i = 0; i < f.fp; i++) kinds.push("fp");
  for (let i = 0; i < f.tn; i++) kinds.push("tn");
  const rows = Math.ceil(kinds.length / cols);
  const s = 16;
  return (
    <svg viewBox={`0 0 ${cols * s} ${rows * s}`} className="h-auto w-full" role="img"
      aria-label={`${f.N} people: ${f.tp} have the condition and test positive, ${f.fn} have it and test negative, ${f.fp} don't have it but test positive, ${f.tn} don't have it and test negative.`}>
      {kinds.map((k, i) => {
        const dim = onlyPositives && (k === "fn" || k === "tn");
        return <circle key={i} cx={(i % cols) * s + s / 2} cy={Math.floor(i / cols) * s + s / 2} r={s * 0.36} fill={C[k]} opacity={dim ? 0.12 : 1} />;
      })}
    </svg>
  );
}

export function Legend({ f }: { f: Freq }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: C.tp }} />has it, tests positive: <strong className="tabular">{f.tp}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: C.fp }} />doesn&apos;t have it, tests positive: <strong className="tabular">{f.fp}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: C.fn }} />has it, tests negative: <strong className="tabular">{f.fn}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: C.tn }} />doesn&apos;t have it, tests negative: <strong className="tabular">{f.tn}</strong></li>
    </ul>
  );
}

export function Tree({ f, condition }: { f: Freq; condition: string }) {
  const box = (x: number, y: number, n: number, label: string, color: string) => (
    <g>
      <rect x={x - 70} y={y - 26} width="140" height="52" rx="10" fill="#fff" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y - 3} textAnchor="middle" fontSize="20" fontWeight="700" fill="#111827" className="tabular">{n}</text>
      <text x={x} y={y + 16} textAnchor="middle" fontSize="11.5" fill="#4b5563">{label}</text>
    </g>
  );
  const line = (x1: number, y1: number, x2: number, y2: number) => <path d={`M${x1} ${y1 + 26}L${x2} ${y2 - 26}`} stroke="#9ca3af" strokeWidth="2" />;
  return (
    <svg viewBox="0 0 900 290" className="h-auto w-full" role="img" aria-label={`Frequency tree: of ${f.N} people, ${f.sick} ${condition} and ${f.well} don't. ${f.tp} plus ${f.fp} test positive.`}>
      {line(450, 40, 230, 140)}{line(450, 40, 670, 140)}
      {line(230, 140, 120, 240)}{line(230, 140, 340, 240)}{line(670, 140, 560, 240)}{line(670, 140, 780, 240)}
      {box(450, 40, f.N, "people", "#6b7280")}
      {box(230, 140, f.sick, condition, "#dc2626")}
      {box(670, 140, f.well, "don't", "#6b7280")}
      {box(120, 240, f.tp, "test positive", "#dc2626")}
      {box(340, 240, f.fn, "test negative", "#fca5a5")}
      {box(560, 240, f.fp, "test positive", "#f59e0b")}
      {box(780, 240, f.tn, "test negative", "#d1d5db")}
    </svg>
  );
}
