import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useDb, useToday } from '@/app/DbProvider';
import { Page, SectionTitle, Tag } from '@/components/ramadan/Page';
import { Bar, Field, Segmented } from '@/components/ui/Controls';
import { CheckButton } from '@/components/ui/Bits';
import { Sheet } from '@/components/ui/Sheet';
import { useGifts, useSettings, useTasks } from '@/hooks/useData';
import { saveGift, toggleTask } from '@/features/plan/actions';
import { blankTask, EID_IDEAS } from '@/db/seed/defaults';
import { uid } from '@/db/schema';
import type { EidTask, Gift, GiftStatus } from '@/db/types';
import { eidDate, phase } from '@/lib/ramadan';
import { daysBetween, niceDate } from '@/lib/format';
import { toast } from '@/app/toastStore';

const STATUS: { value: GiftStatus; label: string; tone: 'soft' | 'gold' | 'good' }[] = [
  { value: 'idea', label: 'Idea', tone: 'soft' }, { value: 'buy', label: 'To buy', tone: 'gold' }, { value: 'bought', label: 'Bought', tone: 'good' },
];

export function EidPage() {
  const db = useDb();
  const today = useToday();
  const s = useSettings();
  const tasks = useTasks() ?? [];
  const gifts = useGifts() ?? [];
  const [task, setTask] = useState<EidTask | null>(null);
  const [gift, setGift] = useState<Gift | null>(null);
  const eid = eidDate(s);
  const until = daysBetween(today, eid);
  const p = phase(s, today);
  const done = tasks.filter((t) => t.doneOn).length;
  const taskIds = new Set(tasks.map((t) => t.title.toLowerCase()));

  return (
    <Page eyebrow={until > 0 ? `${until} ${until === 1 ? 'day' : 'days'} to go · ${niceDate(eid, { month: 'short', day: 'numeric' })} (expected)` : until === 0 ? 'Today!' : 'Eid Mubarak'} title="Eid">
      <section className="card relative z-10 -mt-[44px] shadow-lift">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-sans text-lg font-bold">Eid prep</h2>
          <Tag>{done} of {tasks.length} done</Tag>
        </div>
        <Bar value={done} max={Math.max(1, tasks.length)} label="Eid prep progress" fill="bg-primary" track="bg-soft" className="mt-3 !h-2.5" />
        {gifts.length > 0 && <p className="mt-2 text-sm text-muted">Gifts: {gifts.filter((g) => g.status === 'bought').length} of {gifts.length} bought</p>}
      </section>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <div>
          <SectionTitle action={<button type="button" className="btn-ghost min-h-[40px] px-3 text-sm" onClick={() => setTask(blankTask({ order: (tasks.at(-1)?.order ?? 0) + 1 }))}><Plus size={15} aria-hidden /> Add</button>}>Checklist</SectionTitle>
          <div className="card py-2 sm:py-2">
            {tasks.length === 0 && <p className="py-4 text-muted">Add what needs doing before Eid.</p>}
            <ul className="divide-y divide-line">
              {tasks.map((t) => (
                <li key={t.id} className="flex min-h-[56px] items-center gap-3 py-2">
                  <CheckButton done={!!t.doneOn} label={t.title} onClick={() => void toggleTask(db, t.id, today)} />
                  <span className={`min-w-0 flex-1 ${t.doneOn ? 'text-muted line-through' : ''}`}>{t.title}</span>
                  {t.byDay > 0 && !t.doneOn && <Tag tone={p.kind === 'during' && p.day >= t.byDay ? 'gold' : 'soft'}>By day {t.byDay}</Tag>}
                  <button type="button" className="btn-ghost -my-1 px-2" aria-label={`Edit ${t.title}`} onClick={() => setTask(t)}><Pencil size={16} aria-hidden /></button>
                </li>
              ))}
            </ul>
          </div>
          {EID_IDEAS.some((x) => !taskIds.has(x.toLowerCase())) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {EID_IDEAS.filter((x) => !taskIds.has(x.toLowerCase())).slice(0, 4).map((x) => (
                <button key={x} type="button" className="chip text-muted hover:text-ink" onClick={() => void db.eidTasks.put(blankTask({ title: x, order: Date.now() }))}><Plus size={14} aria-hidden /> {x}</button>
              ))}
            </div>
          )}
        </div>

        <div>
          <SectionTitle action={<button type="button" className="btn-ghost min-h-[40px] px-3 text-sm" onClick={() => setGift({ id: uid(), person: '', idea: '', status: 'idea', createdAt: Date.now() })}><Plus size={15} aria-hidden /> Add</button>}>Gifts</SectionTitle>
          <div className="card py-2 sm:py-2">
            {gifts.length === 0 && <p className="py-4 text-muted">Who are you giving to this Eid? Add them here.</p>}
            <ul className="divide-y divide-line">
              {gifts.map((g) => {
                const st = STATUS.find((x) => x.value === g.status)!;
                return (
                  <li key={g.id}>
                    <button type="button" className="flex min-h-[56px] w-full items-center gap-3 py-2 text-left" onClick={() => setGift(g)}>
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{g.person}</span>{g.idea && <span className="block text-muted">{g.idea}</span>}</span>
                      <Tag tone={st.tone}>{st.label}</Tag>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <TaskSheet task={task} onClose={() => setTask(null)} isNew={!!task && !tasks.some((t) => t.id === task.id)} days={s.ramadanDays} />
      <GiftSheet gift={gift} onClose={() => setGift(null)} isNew={!!gift && !gifts.some((x) => x.id === gift.id)} />
    </Page>
  );
}

function TaskSheet({ task, onClose, isNew, days }: { task: EidTask | null; onClose: () => void; isNew: boolean; days: number }) {
  const db = useDb();
  const [d, setD] = useState<EidTask | null>(null);
  if (task && d?.id !== task.id) setD(task);
  const t = task ? d : null;
  return (
    <Sheet open={!!task} onClose={onClose} title={isNew ? 'Add to Eid checklist' : 'Edit'}
      onSubmit={async () => { if (!t?.title.trim()) return; await db.eidTasks.put({ ...t, title: t.title.trim() }); onClose(); }}
      footer={<div className="flex items-center gap-2">
        {!isNew && <button type="button" className="btn-danger px-4" onClick={async () => { await db.eidTasks.delete(t!.id); toast('Removed'); onClose(); }}>Delete</button>}
        <span className="flex-1" /><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!t?.title.trim()}>Save</button></div>}>
      {t && <>
        <Field label="What">{(id) => <input id={id} data-autofocus className="input" maxLength={80} value={t.title} placeholder="e.g. Buy new clothes" onChange={(e) => setD({ ...t, title: e.target.value })} />}</Field>
        <Field label="By day of Ramadan" hint="Optional. A gentle reminder, not a deadline.">{(id) => (
          <select id={id} className="input" value={t.byDay} onChange={(e) => setD({ ...t, byDay: Number(e.target.value) })}>
            <option value={0}>No day</option>
            {Array.from({ length: days }, (_, i) => <option key={i} value={i + 1}>Day {i + 1}</option>)}
          </select>
        )}</Field>
      </>}
    </Sheet>
  );
}

function GiftSheet({ gift, onClose, isNew }: { gift: Gift | null; onClose: () => void; isNew: boolean }) {
  const db = useDb();
  const [d, setD] = useState<Gift | null>(null);
  if (gift && d?.id !== gift.id) setD(gift);
  const g = gift ? d : null;
  return (
    <Sheet open={!!gift} onClose={onClose} title={isNew ? 'Add a gift' : 'Edit gift'}
      onSubmit={async () => { if (!g?.person.trim()) return; await saveGift(db, g); onClose(); }}
      footer={<div className="flex items-center gap-2">
        {!isNew && <button type="button" className="btn-danger px-4" onClick={async () => { await db.gifts.delete(g!.id); toast('Removed'); onClose(); }}>Delete</button>}
        <span className="flex-1" /><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!g?.person.trim()}>Save</button></div>}>
      {g && <>
        <Field label="For">{(id) => <input id={id} data-autofocus className="input" maxLength={60} value={g.person} placeholder="e.g. Mom" onChange={(e) => setD({ ...g, person: e.target.value })} />}</Field>
        <Field label="Gift">{(id) => <input id={id} className="input" maxLength={80} value={g.idea} placeholder="e.g. A silk scarf" onChange={(e) => setD({ ...g, idea: e.target.value })} />}</Field>
        <p className="label">Status</p>
        <Segmented label="Status" value={g.status} onChange={(v) => setD({ ...g, status: v })} options={STATUS.map((x) => ({ value: x.value, label: x.label }))} />
      </>}
    </Sheet>
  );
}
