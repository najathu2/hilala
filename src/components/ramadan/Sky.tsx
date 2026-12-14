import type { ReactNode } from 'react';

/** Stars at fixed spots, so the sky looks the same on every render. */
const STARS: [number, number, number, number][] = [
  [18, 30, 1, 0.7], [44, 78, 1.3, 0.9], [70, 22, 0.8, 0.6], [96, 58, 1, 0.8], [128, 14, 1.3, 0.5], [150, 86, 0.8, 0.7], [176, 40, 1, 0.9],
  [204, 70, 1.3, 0.6], [228, 18, 0.8, 0.8], [252, 52, 1, 0.5], [270, 92, 1.3, 0.9], [298, 30, 0.8, 0.7], [322, 66, 1, 0.6], [348, 20, 1.3, 0.8],
  [372, 48, 0.8, 0.9], [384, 84, 1, 0.5], [60, 104, 0.8, 0.6], [140, 112, 1, 0.5], [236, 108, 0.8, 0.7], [312, 104, 1, 0.6],
];

function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x - 7} ${y})`}>
      <g className="sway">
        <line x1="7" y1="0" x2="7" y2="5" stroke="rgb(var(--glow))" />
        <path d="M3 5h8l-1.5 3h-5z" fill="rgb(var(--glow))" />
        <path d="M2 8q5-3 10 0v11q-5 5-10 0z" fill="rgb(var(--glow))" />
        <rect x="5" y="10" width="4" height="8" rx="2" fill="#FFF6DD" />
        <path d="M4 21h6l-1 3h-4z" fill="rgb(var(--glow))" />
      </g>
    </g>
  );
}

/** A string of lanterns and little flags across the top of the sky. */
function Garland() {
  const pts = Array.from({ length: 11 }, (_, i) => 20 + i * 37).map((x) => [x, 6 + 22 * (1 - ((x - 195) / 195) ** 2)] as const);
  return (
    <svg className="h-[60px] w-[390px] shrink-0" viewBox="0 0 390 60" aria-hidden>
      <path d="M0 4 Q195 52 390 4" fill="none" stroke="rgb(var(--glow))" strokeWidth="1.2" opacity="0.9" />
      {pts.map(([x, y], i) => (i % 2 === 0
        ? <Lantern key={x} x={x} y={y} />
        : <path key={x} d={`M${x - 6} ${y - 1} L${x + 6} ${y - 1} L${x} ${y + 11}z`} fill="#FFF6DD" opacity="0.85" />))}
    </svg>
  );
}

/** Domes and minarets, drawn in the page colour so the sky ends in a skyline. */
function Skyline() {
  const dome = (cx: number, w: number, base: number, h: number) => (
    <g key={cx}>
      <rect x={cx - w / 2} y={base - 1.5} width={w} height={80 - base + 1.5} />
      <path d={`M${cx - w / 2} ${base} Q${cx - w / 2} ${base - h} ${cx} ${base - h - 6} Q${cx + w / 2} ${base - h} ${cx + w / 2} ${base}z`} />
      <rect x={cx - 1} y={base - h - 14} width="2" height="9" /><circle cx={cx} cy={base - h - 16} r="2.4" />
    </g>
  );
  const minaret = (x: number, top: number) => (
    <g key={`m${x}`}>
      <rect x={x - 5} y={top} width="10" height={80 - top} /><rect x={x - 7} y={top + 14} width="14" height="4" />
      <path d={`M${x - 5} ${top} L${x} ${top - 14} L${x + 5} ${top}z`} />
    </g>
  );
  return (
    <svg className="h-16 w-[390px] shrink-0" viewBox="0 0 390 80" preserveAspectRatio="none" aria-hidden>
      <g fill="rgb(var(--bg))">
        <rect x="0" y="64" width="390" height="16" />
        {dome(70, 54, 52, 18)}{minaret(30, 24)}{dome(140, 36, 58, 12)}{dome(230, 80, 46, 26)}
        {minaret(176, 14)}{minaret(284, 14)}{dome(330, 46, 56, 14)}{minaret(372, 30)}
      </g>
    </svg>
  );
}

function Stars() {
  return (
    <svg className="h-[120px] w-[390px] shrink-0" viewBox="0 0 390 120" aria-hidden>
      {STARS.map(([x, y, r, o]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity={o} />)}
    </svg>
  );
}

/** Repeats a 390px-wide drawing across the sky, so it never stretches on wide screens. */
function Tiles({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 flex justify-center overflow-hidden ${className}`} aria-hidden>
      {children}{children}{children}{children}{children}
    </div>
  );
}

export function Crescent({ size = 58, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" className={className} aria-hidden>
      <path d="M22 4a13 13 0 1 0 8 23A11 11 0 1 1 22 4z" fill="rgb(var(--glow))" />
    </svg>
  );
}

/**
 * The night sky at the top of every page: lanterns, stars, the crescent and a skyline.
 * `right` holds the page's buttons; `children` sits below the title (it can overlap the skyline).
 */
export function SkyHeader({ eyebrow, title, right }: { eyebrow?: ReactNode; title: string; right?: ReactNode }) {
  return (
    <header className="no-print relative -mx-4 -mt-5 overflow-hidden px-5 pb-[96px] pt-[max(4.25rem,calc(env(safe-area-inset-top)+3.5rem))] text-white sm:-mx-8 sm:px-8 lg:-mt-12 lg:rounded-b-[28px] lg:pt-20"
      style={{ background: 'linear-gradient(180deg, rgb(var(--night)) 0%, rgb(var(--dusk)) 100%)' }}>
      <Tiles className="top-0"><Stars /></Tiles>
      <Tiles className="top-0"><Garland /></Tiles>
      <Crescent className="pointer-events-none absolute right-[72px] top-[58px] opacity-95 sm:right-[120px]" />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="text-[15px] text-white/90">{eyebrow}</p>}
          <h1 className="text-[32px] font-semibold leading-tight sm:text-5xl">{title}</h1>
        </div>
        {right && <div className="flex shrink-0 items-center gap-1">{right}</div>}
      </div>
      <Tiles className="-bottom-px bg-transparent"><Skyline /></Tiles>
    </header>
  );
}

/** The arched night-blue card under the sky. */
export function HeroArch({ children }: { children: ReactNode }) {
  return (
    <section className="relative z-10 -mt-[44px] overflow-hidden rounded-[70px_70px_22px_22px] px-5 pb-5 pt-8 text-white shadow-lift sm:rounded-[90px_90px_26px_26px] sm:px-8"
      style={{ backgroundColor: 'rgb(var(--dusk))', backgroundImage: 'var(--pattern-sky)' }}>
      {children}
    </section>
  );
}
