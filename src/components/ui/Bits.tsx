import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/** The round check-in button. */
export function CheckButton({ done, onClick, label, size = 30 }: { done: boolean; onClick: () => void; label: string; size?: number }) {
  return (
    <button type="button" role="checkbox" aria-checked={done} aria-label={label} onClick={onClick}
      className={`grid shrink-0 place-items-center rounded-[10px] border-2 transition-colors ${done ? 'pop border-good bg-good text-bg' : 'border-muted/60 bg-surface hover:bg-soft'}`}
      style={{ width: size, height: size }}>
      {done && <Check size={Math.round(size * 0.6)} strokeWidth={3.2} aria-hidden />}
    </button>
  );
}

/** A ring that fills up, with anything in the middle. */
export function Ring({ value, size = 96, stroke = 10, color = 'rgb(var(--glow))', track = 'rgb(255 255 255 / 0.22)', children, label }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode; label: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function Empty({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center py-10 text-center">
      <p className="mb-2 text-4xl" aria-hidden>{emoji}</p>
      <p className="font-display text-2xl font-medium">{title}</p>
      {children && <div className="mt-2 max-w-sm text-muted">{children}</div>}
    </div>
  );
}
