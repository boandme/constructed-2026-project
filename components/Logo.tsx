export function Logo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <rect width="32" height="32" rx="8" fill="#7c3aed" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={7 + (i % 4) * 6} cy={7 + Math.floor(i / 4) * 6} r="2.2" fill={i === 5 ? "#fca5a5" : i === 10 || i === 3 ? "#fbbf24" : "#fff"} />)}
    </svg>
  );
}
