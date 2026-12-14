import { useState } from 'react';
import { useDb, useToday } from '@/app/DbProvider';
import { useSettings } from '@/hooks/useData';
import { blankItem, ITEM_IDEAS, PAGE_GOALS, seedHome } from '@/db/seed/defaults';
import { Field, Segmented } from '@/components/ui/Controls';
import { Logo } from '@/app/Logo';
import { niceDate } from '@/lib/format';

export const splitNames = (s: string) => [...new Set(s.split(/[,\n&]/).map((x) => x.trim()).filter(Boolean))].slice(0, 6);

/** First open: name, the first day of Ramadan, a daily Quran goal and a few checklist items. */
export function Onboarding() {
  const db = useDb();
  const s = useSettings();
  const today = useToday();
  const [me, setMe] = useState('');
  const [start, setStart] = useState(s.ramadanStart);
  const [goal, setGoal] = useState(String(s.pagesGoal));
  const [picked, setPicked] = useState<string[]>(ITEM_IDEAS.slice(0, 4).map((x) => x.name));
  const [busy, setBusy] = useState(false);

  async function begin() {
    setBusy(true);
    const now = Date.now();
    const items = ITEM_IDEAS.filter((x) => picked.includes(x.name)).map((x, i) => blankItem({ name: x.name, emoji: x.emoji, order: i, createdAt: now + i }));
    await seedHome(db, { ...s, people: splitNames(me), ramadanStart: /^\d{4}-\d{2}-\d{2}$/.test(start) ? start : s.ramadanStart, pagesGoal: Number(goal) || 20 }, items, today);
  }
  const toggle = (n: string) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));

  return (
    <main className="min-h-dvh px-5 py-10 sm:py-16">
      <div className="mx-auto max-w-lg">
        <div className="mb-10 flex justify-center"><Logo size={44} /></div>
        <form className="card" onSubmit={(e) => { e.preventDefault(); void begin(); }}>
          <p className="eyebrow mb-2 text-gold">Ramadan Mubarak</p>
          <h1 className="mb-2 text-[30px] leading-tight">Welcome to Hilala</h1>
          <p className="mb-7 text-muted">One minute to set up your Ramadan. You can change everything later in Settings.</p>
          <Field label="Your name" hint="Optional. Used in the greeting.">{(id) => <input id={id} className="input" value={me} maxLength={40} onChange={(e) => setMe(e.target.value)} placeholder="Nadia" />}</Field>
          <Field label="First day of Ramadan" hint={`Expected ${niceDate(s.ramadanStart, { weekday: 'long', month: 'long', day: 'numeric' })}. It depends on the moon sighting where you live.`}>
            {(id) => <input id={id} type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />}
          </Field>
          <div className="mb-4">
            <p className="label">Quran pages a day</p>
            <Segmented label="Quran pages a day" value={goal} onChange={setGoal} options={PAGE_GOALS.map((g) => ({ value: String(g), label: g === 20 ? '20 (one khatma)' : String(g) }))} />
            <p className="mt-1 text-xs text-muted">About 20 pages a day reads the whole Quran in Ramadan.</p>
          </div>
          <div className="my-2 border-t border-line pt-5">
            <p className="mb-1 font-display text-xl font-semibold">Your daily checklist</p>
            <p className="mb-3 text-sm text-muted">Pick a few. You can add your own on Today.</p>
            <div className="flex flex-wrap gap-1.5">
              {ITEM_IDEAS.map((x) => (
                <button key={x.name} type="button" aria-pressed={picked.includes(x.name)} onClick={() => toggle(x.name)}
                  className={`chip ${picked.includes(x.name) ? 'border-primary bg-soft font-semibold text-ink' : 'text-muted'}`}>
                  <span aria-hidden>{x.emoji}</span> {x.name}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>Begin my Ramadan</button>
        </form>
      </div>
    </main>
  );
}
