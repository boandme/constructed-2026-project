/** A 0 to 100% scale with the learner's estimate (pen) and the counted answer (red). */
export function GuessLine({ guess, truth }: { guess: number; truth: number }) {
  const W = 440, H = 96, L = 16, R = 20;
  const sx = (v: number) => L + v * (W - L - R);
  const gx = sx(guess), tx = sx(truth);
  const close = Math.abs(gx - tx) < 130;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-xl" role="img" aria-label={`Your estimate ${Math.round(guess * 100)}%, the counted answer ${(truth * 100).toFixed(1)}%`}>
      <line x1={L} x2={W - R} y1={50} y2={50} stroke="#20242b" strokeWidth="2" />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1={44} y2={56} stroke="#20242b" strokeWidth="2" />
          <text x={sx(t)} y={82} textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"} fontSize="17" fill="#4f5662" fontFamily="var(--font-mono)">{t * 100}%</text>
        </g>
      ))}
      {guess !== truth && <line x1={gx} x2={tx} y1={50} y2={50} stroke="#1f3fa6" strokeWidth="6" opacity="0.25" />}
      <path d={`M${gx} 40 l-7 -12 h14 z`} fill="#1f3fa6" />
      <text x={gx} y={20} textAnchor={gx > W - 100 ? "end" : gx < 100 ? "start" : "middle"} fontSize="17" fontWeight="700" fill="#1f3fa6">you said {Math.round(guess * 100)}%</text>
      <circle cx={tx} cy={50} r="8" fill="#c1272d" stroke="#fff" strokeWidth="2" />
      {!close && <text x={tx} y={20} textAnchor={tx > W - 100 ? "end" : tx < 100 ? "start" : "middle"} fontSize="17" fontWeight="700" fill="#c1272d">counted {(truth * 100).toFixed(truth < 0.1 ? 1 : 0)}%</text>}
    </svg>
  );
}
