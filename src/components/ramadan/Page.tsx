import type { ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { SkyHeader } from './Sky';
import { SkyActions } from '@/app/AppShell';

export function Page({ eyebrow, title, children }: { eyebrow?: ReactNode; title: string; children: ReactNode }) {
  return (
    <div>
      <SkyHeader eyebrow={eyebrow} title={title} right={<SkyActions />} />
      {children}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="section-title min-w-0 flex-1">{children}</h2>
      {action && <div className="mt-4 shrink-0">{action}</div>}
    </div>
  );
}

export function Stepper({ value, onChange, label, step = 1 }: { value: number; onChange: (n: number) => void; label: string; step?: number }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-primary hover:bg-soft disabled:opacity-40"
        onClick={() => onChange(value - step)} disabled={value <= 0} aria-label={`${label}: ${step} less`}><Minus size={20} aria-hidden /></button>
      <output className="num min-w-[2.6ch] text-center font-display text-[28px] font-semibold" aria-live="polite">{value}</output>
      <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-primary hover:bg-soft"
        onClick={() => onChange(value + step)} aria-label={`${label}: ${step} more`}><Plus size={20} aria-hidden /></button>
    </div>
  );
}

/** A soft pill. */
export function Tag({ children, tone = 'soft' }: { children: ReactNode; tone?: 'soft' | 'gold' | 'good' }) {
  const c = tone === 'gold' ? 'bg-gold-soft text-gold' : tone === 'good' ? 'bg-good-soft text-good' : 'bg-soft text-primary';
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${c}`}>{children}</span>;
}
