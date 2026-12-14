import { X } from 'lucide-react';
import { useDb, useToday } from '@/app/DbProvider';
import { Page, SectionTitle, Stepper, Tag } from '@/components/ramadan/Page';
import { CheckButton } from '@/components/ui/Bits';
import { useChecks, useFasts, useItems, useSettings } from '@/hooks/useData';
import { toggleCheck, toggleFast } from '@/features/plan/actions';
import { eidDate, itemStreak, phase } from '@/lib/ramadan';
import { niceDate } from '@/lib/format';
import { toast } from '@/app/toastStore';

export function AfterPage() {
  const db = useDb();
  const today = useToday();
  const s = useSettings();
  const fasts = useFasts() ?? [];
  const items = useItems() ?? [];
  const checks = useChecks() ?? [];
  const p = phase(s, today);
  const qada = fasts.filter((f) => f.kind === 'qada');
  const shawwal = fasts.filter((f) => f.kind === 'shawwal');
  const left = Math.max(0, s.qadaOwed - qada.length);
  const keep = items.filter((i) => i.keep && !i.archived);
  const doneToday = new Set(checks.filter((c) => c.date === today).map((c) => c.itemId));
  const qadaToday = qada.some((f) => f.date === today);
  const shawwalToday = shawwal.some((f) => f.date === today);

  return (
    <Page eyebrow="Keep going all year" title="After Ramadan">
      <section className="card relative z-10 -mt-[44px] shadow-lift">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-sans text-lg font-bold">Fasts to make up</h2>
            <p className="text-sm text-muted">{s.qadaOwed === 0 ? 'Set how many days you count, if any.' : `${qada.length} of ${s.qadaOwed} made up · ${left} left`}</p>
          </div>
          <Stepper value={s.qadaOwed} label="Days to make up" onChange={(n) => void db.settings.put({ ...s, qadaOwed: Math.max(0, Math.min(400, n)) })} />
        </div>
        <button type="button" className={`${qadaToday ? 'btn-soft' : 'btn-primary'} mt-4 w-full`}
          onClick={async () => { const on = await toggleFast(db, 'qada', today); toast(on ? 'Make-up fast saved for today' : 'Removed for today'); }}>
          {qadaToday ? 'Made up today ✓ (tap to undo)' : 'I made up a fast today'}
        </button>
        {qada.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Make-up fasts">
            {qada.map((f) => (
              <li key={f.id} className="chip pr-1">
                {niceDate(f.date, { month: 'short', day: 'numeric' })}
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink" aria-label={`Remove ${niceDate(f.date)}`} onClick={() => void toggleFast(db, 'qada', f.date)}><X size={14} aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SectionTitle>Six days of Shawwal</SectionTitle>
      <div className="card">
        <p className="mb-3 text-sm text-muted">{p.kind === 'after' ? `Shawwal began on Eid, ${niceDate(eidDate(s), { month: 'short', day: 'numeric' })}.` : `Shawwal begins on Eid, expected ${niceDate(eidDate(s), { month: 'short', day: 'numeric' })}.`}</p>
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, i) => {
            const f = shawwal[i];
            return (
              <div key={i} className={`arch grid aspect-[0.82] place-items-center border text-center ${f ? 'border-glow/60 bg-gold-soft text-gold' : 'border-line bg-surface text-muted'}`}>
                <span className="font-bold">{i + 1}</span>
                {f && <span className="sr-only">fasted {niceDate(f.date)}</span>}
              </div>
            );
          })}
        </div>
        <p className="num mt-3 text-sm">{shawwal.length} of 6{shawwal.length >= 6 ? ' · all six done. Mabrook!' : ''}</p>
        <button type="button" className={`${shawwalToday ? 'btn-soft' : 'btn-primary'} mt-3 w-full`} disabled={!shawwalToday && shawwal.length >= 6}
          onClick={async () => { const on = await toggleFast(db, 'shawwal', today); toast(on ? 'Shawwal fast saved for today' : 'Removed for today'); }}>
          {shawwalToday ? 'Fasted today ✓ (tap to undo)' : 'I fasted today'}
        </button>
      </div>

      <SectionTitle>Habits I&apos;m keeping</SectionTitle>
      <div className="card py-2 sm:py-2">
        {keep.length === 0 && <p className="py-4 text-muted">On Today, tap Edit and tick “Keep it after Ramadan” on the habits you want to carry on.</p>}
        <ul className="divide-y divide-line">
          {keep.map((it) => {
            const n = itemStreak(it.id, checks, today);
            return (
              <li key={it.id} className="flex min-h-[56px] items-center gap-3 py-2">
                <CheckButton done={doneToday.has(it.id)} label={it.name} onClick={() => void toggleCheck(db, it.id, today)} />
                <span aria-hidden className="text-lg">{it.emoji}</span>
                <span className="min-w-0 flex-1">{it.name}</span>
                <Tag>{n} {n === 1 ? 'day' : 'days'}</Tag>
              </li>
            );
          })}
        </ul>
      </div>
    </Page>
  );
}
