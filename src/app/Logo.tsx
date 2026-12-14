/** A gold crescent and a small lantern on a midnight-blue square, and the name. */
export function Logo({ size = 34, withName = true }: { size?: number; withName?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#1E2E5A" />
        <path d="M36 12a20 20 0 1 0 14 34A17 17 0 1 1 36 12z" fill="#E2B65A" />
        <line x1="44" y1="0" x2="44" y2="22" stroke="#E2B65A" strokeWidth="1.6" />
        <path d="M40 22h8l-1.5 3h-5z" fill="#E2B65A" />
        <path d="M38.5 25.5q5.5-3 11 0v10q-5.5 5-11 0z" fill="#E2B65A" />
        <rect x="42" y="27.5" width="4" height="8" rx="2" fill="#FFF6DD" />
      </svg>
      {withName ? <span className="font-display text-[26px] font-semibold leading-none tracking-tight text-ink">Hilala</span> : <span className="sr-only">Hilala</span>}
    </span>
  );
}
