/** A frequency tree: one population splitting into the groups the lesson counts. */
export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <path d="M16 6 L8 16 M16 6 L24 16 M8 16 L4 26 M8 16 L12 26 M24 16 L20 26 M24 16 L28 26" stroke="#20242b" strokeWidth="2" fill="none" />
      <circle cx="16" cy="5" r="3.2" fill="#20242b" />
      <circle cx="8" cy="16" r="2.8" fill="#20242b" />
      <circle cx="24" cy="16" r="2.8" fill="#20242b" />
      <circle cx="4" cy="27" r="2.8" fill="#c1272d" />
      <circle cx="12" cy="27" r="2.8" fill="#f2a7a9" />
      <circle cx="20" cy="27" r="2.8" fill="#e0a020" />
      <circle cx="28" cy="27" r="2.8" fill="#cfd3d8" />
    </svg>
  );
}
