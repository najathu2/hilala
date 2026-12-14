import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Pencil } from 'lucide-react';
import { useDb, usePath, useToday } from '@/app/DbProvider';
import { Page, SectionTitle, Stepper, Tag } from '@/components/ramadan/Page';
import { HeroArch } from '@/components/ramadan/Sky';
import { CheckButton, Ring } from '@/components/ui/Bits';
import { pickCurrent, useChecks, useEntries, useItems, useKhatmas, useReadings, useSettings } from '@/hooks/useData';
import { setPages, startKhatma, toggleCheck } from '@/features/plan/actions';
import { eidDate, fullDayStreak, phase, promptFor } from '@/lib/ramadan';
import { niceDate } from '@/lib/format';
import { toast } from '@/app/toastStore';
import { ChecklistSheet } from './ChecklistSheet';

export function TodayPage() {
  const db = useDb();
  const today = useToday();
  const path = usePath();
  const s = useSettings();
  const items = useItems() ?? [];
  const checks = useChecks() ?? [];
  const khatmas = useKhatmas() ?? [];
  const readings = useReadings() ?? [];
  const entries = useEntries() ?? [];
  const [editing, setEditing] = useState(false);

  const p = phase(s, today);
  const active = items.filter((i) => !i.archived);
  const doneToday = new Set(checks.filter((c) => c.date === today).map((c) => c.itemId));
  const doneCount = active.filter((i) => doneToday.has(i.id)).length;
  const streak = fullDayStreak(active.map((i) => i.id), checks, today, p.kind === 'during' ? s.ramadanStart : undefined);
  const k = pickCurrent(khatmas);
  const todayPages = k ? (readings.find((r) => r.id === `${k.id}|${today}`)?.pages ?? 0) : 0;
  const day = p.kind === 'during' ? p.day : p.kind === 'before' ? 1 : s.ramadanDays;
  const entry = entries.find((e) => e.day === day);
  const name = s.people[0];

  const ringValue = p.kind === 'during' ? p.day / s.ramadanDays : p.kind === 'after' ? 1 : 0;
  const ringLabel = p.kind === 'during' ? `Day ${p.day} of ${s.ramadanDays}` : p.kind === 'before' ? `${p.daysLeft} days until Ramadan` : 'Ramadan is over';

  const updatePages = async (n: number) => {
    let id = k?.id;
    if (!id || k?.finishedOn) id = await startKhatma(db, today);
    const { finished } = await setPages(db, id, today, n);
    if (finished && !k?.finishedOn) toast('Khatma complete. Mabrook!');
  };

  return (
    <Page eyebrow={niceDate(today, { weekday: 'long', month: 'long', day: 'numeric' })} title={name ? `Salam, ${name}` : 'Today'}>
      <HeroArch>
        <div className="flex items-center gap-4 sm:gap-6">
          <Ring value={ringValue} size={92} label={ringLabel}>
            <span className="num font-display text-[26px] font-semibold leading-none">{p.kind === 'during' ? p.day : p.kind === 'before' ? p.daysLeft : '✓'}</span>
          </Ring>
          <div className="min-w-0">
            {p.kind === 'during' && <>
              <p className="font-display text-2xl font-semibold leading-tight">Day {p.day} of {s.ramadanDays}</p>
              <p className="text-white/90">{p.left === 0 ? 'Last day of Ramadan' : `${p.left} ${p.left === 1 ? 'day' : 'days'} until Eid`}</p>
            </>}
            {p.kind === 'before' && <>
              <p className="font-display text-2xl font-semibold leading-tight">{p.daysLeft === 1 ? 'Ramadan starts tomorrow' : `${p.daysLeft} days to Ramadan`}</p>
              <p className="text-white/90">Expected {niceDate(s.ramadanStart, { weekday: 'short', month: 'short', day: 'numeric' })}. Change it in Settings after the moon sighting.</p>
            </>}
            {p.kind === 'after' && <>
              <p className="font-display text-2xl font-semibold leading-tight">{p.daysSince < 3 ? 'Eid Mubarak!' : 'Ramadan is over'}</p>
              <p className="text-white/90">Eid was {niceDate(eidDate(s), { month: 'short', day: 'numeric' })}. Keep going in <Link to={path('after')} className="font-semibold underline underline-offset-4">After Ramadan</Link>.</p>
            </>}
            {active.length > 0 && <p className="mt-1 text-white/90">{streak > 0 ? `${streak}-day streak of full days` : `${doneCount} of ${active.length} done today`}</p>}
          </div>
        </div>
      </HeroArch>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <div>
          <SectionTitle action={<button type="button" className="btn-ghost min-h-[40px] px-3 text-sm" onClick={() => setEditing(true)}><Pencil size={15} aria-hidden /> Edit</button>}>
            My checklist
          </SectionTitle>
          <div className="card py-2 sm:py-2">
            {active.length === 0 && <p className="py-4 text-muted">Nothing here yet. Tap Edit to add what you want to do each day.</p>}
            <ul className="divide-y divide-line">
              {active.map((it) => {
                const done = doneToday.has(it.id);
                return (
                  <li key={it.id} className="flex min-h-[56px] items-center gap-3 py-2">
                    <CheckButton done={done} label={it.name} onClick={() => void toggleCheck(db, it.id, today)} />
                    <span aria-hidden className="text-lg">{it.emoji}</span>
                    <span className={`min-w-0 flex-1 ${done ? 'text-muted line-through' : ''}`}>{it.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div>
          <SectionTitle>Quran today</SectionTitle>
          <div className="card flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">Pages read</p>
              <p className="text-sm text-muted">Goal: {s.pagesGoal} a day{todayPages >= s.pagesGoal && todayPages > 0 ? ' · done ✓' : ''}</p>
            </div>
            <Stepper value={todayPages} label="Pages read today" onChange={(n) => void updatePages(n)} />
          </div>
          <Link to={path('quran')} className="mt-2 flex min-h-tap items-center justify-end gap-1 text-sm font-semibold text-primary">Khatma and notes <ChevronRight size={16} aria-hidden /></Link>

          <SectionTitle>{p.kind === 'during' ? 'Today\'s reflection' : 'Reflection'}</SectionTitle>
          <Link to={path('journal')} className="block rounded-card border border-line bg-gold-soft p-5 hover:brightness-[0.98]">
            <p className="eyebrow mb-1 text-gold">Day {day} prompt</p>
            <p className="font-display text-xl font-semibold leading-snug">{promptFor(day)}</p>
            <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-gold">{entry ? <><Tag tone="good">Written</Tag> Read or edit</> : 'Write your answer'} <ChevronRight size={16} aria-hidden /></p>
          </Link>
        </div>
      </div>

      <ChecklistSheet open={editing} onClose={() => setEditing(false)} items={items} />
    </Page>
  );
}
