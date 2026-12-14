import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useDb, useToday } from '@/app/DbProvider';
import { Page, SectionTitle, Tag } from '@/components/ramadan/Page';
import { Sheet } from '@/components/ui/Sheet';
import { useEntries, useSettings } from '@/hooks/useData';
import { saveEntry } from '@/features/plan/actions';
import { phase, promptFor, ramadanDate } from '@/lib/ramadan';
import { niceDate } from '@/lib/format';
import { toast } from '@/app/toastStore';

function Editor({ day, initial, onSaved, autoFocus }: { day: number; initial: string; onSaved?: () => void; autoFocus?: boolean }) {
  const db = useDb();
  const [text, setText] = useState(initial);
  useEffect(() => setText(initial), [initial, day]);
  return (
    <form onSubmit={async (e) => { e.preventDefault(); await saveEntry(db, day, text); toast(text.trim() ? 'Entry saved' : 'Entry cleared'); onSaved?.(); }}>
      <label htmlFor={`entry-${day}`} className="sr-only">Your answer for day {day}</label>
      <textarea id={`entry-${day}`} data-autofocus={autoFocus || undefined} rows={5} maxLength={4000} className="input bg-bg" value={text}
        placeholder="Write a few lines. Nobody else sees this unless you share your planner." onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="btn-primary mt-3 w-full" disabled={text.trim() === initial.trim()}>Save entry</button>
    </form>
  );
}

export function JournalPage() {
  const today = useToday();
  const s = useSettings();
  const entries = useEntries() ?? [];
  const [open, setOpen] = useState<number | null>(null);
  const p = phase(s, today);
  const current = p.kind === 'during' ? p.day : p.kind === 'before' ? 1 : s.ramadanDays;
  const byDay = new Map(entries.map((e) => [e.day, e]));
  const written = entries.filter((e) => e.day <= s.ramadanDays).length;

  return (
    <Page eyebrow={`${s.ramadanDays} days of reflection`} title="Journal">
      <section className="card relative z-10 -mt-[44px] shadow-lift">
        <p className="eyebrow mb-1 text-gold">Day {current} prompt{p.kind === 'during' ? ' · today' : ''}</p>
        <h2 className="mb-4 font-display text-[22px] font-semibold leading-snug">{promptFor(current)}</h2>
        <Editor day={current} initial={byDay.get(current)?.text ?? ''} />
      </section>

      <SectionTitle>All days · {written} written</SectionTitle>
      <ul className="card divide-y divide-line py-1 sm:py-1">
        {Array.from({ length: s.ramadanDays }, (_, i) => i + 1).map((d) => {
          const e = byDay.get(d);
          const past = d < current;
          return (
            <li key={d}>
              <button type="button" onClick={() => setOpen(d)} className="flex w-full items-center gap-3 py-3 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Day {d} <span className="font-normal text-muted">· {niceDate(ramadanDate(s, d), { month: 'short', day: 'numeric' })}</span></span>
                  <span className="block text-muted">{promptFor(d)}</span>
                </span>
                {e ? <Tag tone="good">Written</Tag> : d === current ? <Tag>Today</Tag> : past ? <Tag tone="gold">Open</Tag> : null}
                <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>

      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open ? `Day ${open}` : ''}>
        {open !== null && (
          <>
            <p className="mb-4 font-display text-xl font-semibold leading-snug">{promptFor(open)}</p>
            <Editor day={open} initial={byDay.get(open)?.text ?? ''} onSaved={() => setOpen(null)} autoFocus />
          </>
        )}
      </Sheet>
    </Page>
  );
}
