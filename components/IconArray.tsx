"use client";

export interface Freq { N: number; sick: number; well: number; tp: number; fn: number; fp: number; tn: number; positives: number }

export const C = { tp: "#c1272d", fn: "#f2a7a9", fp: "#e0a020", tn: "#cfd3d8" };

/** 1,000 people as dots. Sorted so groups are easy to count. People who have the condition but test negative get a red ring, so they stay apart from the grey dots for readers who see pink and grey as alike. */
function Dots({ kinds, cols, onlyPositives, className, label }: { kinds: (keyof typeof C)[]; cols: number; onlyPositives: boolean; className: string; label: string }) {
  const rows = Math.ceil(kinds.length / cols);
  const s = 16;
  return (
    <svg viewBox={`0 0 ${cols * s} ${rows * s}`} className={className} role="img" aria-label={label}>
      {kinds.map((k, i) => {
        const dim = onlyPositives && (k === "fn" || k === "tn");
        return <circle key={i} cx={(i % cols) * s + s / 2} cy={Math.floor(i / cols) * s + s / 2} r={k === "fn" ? s * 0.32 : s * 0.36} fill={C[k]} stroke={k === "fn" ? C.tp : undefined} strokeWidth={k === "fn" ? 2 : undefined} opacity={dim ? 0.3 : 1} />;
      })}
    </svg>
  );
}

/** People as dots, sorted so groups are easy to count. On a phone the grid is narrower, so each dot stays big enough to count. */
export function IconArray({ f, onlyPositives = false, cols = 50 }: { f: Freq; onlyPositives?: boolean; cols?: number }) {
  const kinds: (keyof typeof C)[] = [];
  for (let i = 0; i < f.tp; i++) kinds.push("tp");
  for (let i = 0; i < f.fn; i++) kinds.push("fn");
  for (let i = 0; i < f.fp; i++) kinds.push("fp");
  for (let i = 0; i < f.tn; i++) kinds.push("tn");
  const label = `${f.N} people: ${f.tp} have the condition and test positive, ${f.fn} have it and test negative, ${f.fp} don't have it but test positive, ${f.tn} don't have it and test negative.`;
  const narrow = Math.min(cols, 25);
  return (
    <>
      <Dots kinds={kinds} cols={narrow} onlyPositives={onlyPositives} className="h-auto w-full sm:hidden" label={label} />
      <Dots kinds={kinds} cols={cols} onlyPositives={onlyPositives} className="hidden h-auto w-full sm:block" label={label} />
    </>
  );
}

export function Legend({ f }: { f: Freq }) {
  return (
    <ul className="grid gap-x-6 gap-y-1 text-[15px] sm:grid-cols-2">
      <li className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: C.tp }} />has it, tests positive: <strong className="tabular">{f.tp}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: C.fp }} />doesn&apos;t have it, tests positive: <strong className="tabular">{f.fp}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: C.fn, boxShadow: `inset 0 0 0 2px ${C.tp}` }} />has it, tests negative: <strong className="tabular">{f.fn}</strong></li>
      <li className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: C.tn }} />doesn&apos;t have it, tests negative: <strong className="tabular">{f.tn}</strong></li>
    </ul>
  );
}

export function Tree({ f, condition, unit = "people" }: { f: Freq; condition: string; unit?: string }) {
  const box = (x: number, y: number, n: number, label: string, color: string) => (
    <g>
      <rect x={x - 84} y={y - 30} width="168" height="60" fill="#fff" stroke={color} strokeWidth="3" />
      <text x={x} y={y - 2} textAnchor="middle" fontSize="24" fontWeight="700" fill="#20242b" fontFamily="var(--font-mono)">{n}</text>
      <text x={x} y={y + 20} textAnchor="middle" fontSize="15" fill="#4f5662">{label}</text>
    </g>
  );
  const line = (x1: number, y1: number, x2: number, y2: number) => <path d={`M${x1} ${y1 + 30}L${x2} ${y2 - 30}`} stroke="#20242b" strokeWidth="1.5" />;
  return (
    <>
    <table className="w-full text-[15px] sm:hidden">
      <caption className="pb-2 text-left">Of <span className="num font-bold">{f.N}</span> {unit}, <span className="num font-bold">{f.sick}</span> {condition}.</caption>
      <thead><tr><th scope="col" className="sr-only">Group</th><th scope="col" className="px-2 py-1 text-right">Test positive</th><th scope="col" className="px-2 py-1 text-right">Test negative</th></tr></thead>
      <tbody className="num">
        <tr className="border-t border-line"><th scope="row" className="py-2 text-left font-sans">{condition} <span className="num">({f.sick})</span></th><td className="px-2 text-right font-bold text-tp">{f.tp}</td><td className="px-2 text-right">{f.fn}</td></tr>
        <tr className="border-t border-line"><th scope="row" className="py-2 text-left font-sans">don&apos;t <span className="num">({f.well})</span></th><td className="px-2 text-right font-bold text-fp-text">{f.fp}</td><td className="px-2 text-right">{f.tn}</td></tr>
      </tbody>
    </table>
    <svg viewBox="0 0 900 300" className="hidden h-auto w-full sm:block" role="img" aria-label={`Frequency tree: of ${f.N} ${unit}, ${f.sick} ${condition} and ${f.well} don't. ${f.tp} plus ${f.fp} test positive.`}>
      {line(450, 40, 230, 145)}{line(450, 40, 670, 145)}
      {line(230, 145, 110, 255)}{line(230, 145, 340, 255)}{line(670, 145, 560, 255)}{line(670, 145, 790, 255)}
      {box(450, 40, f.N, unit, "#20242b")}
      {box(230, 145, f.sick, condition, C.tp)}
      {box(670, 145, f.well, "don't", "#20242b")}
      {box(110, 255, f.tp, "test positive", C.tp)}
      {box(340, 255, f.fn, "test negative", C.fn)}
      {box(560, 255, f.fp, "test positive", C.fp)}
      {box(790, 255, f.tn, "test negative", "#9aa1aa")}
    </svg>
    </>
  );
}
