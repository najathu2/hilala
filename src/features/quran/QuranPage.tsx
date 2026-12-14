import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useDb, useToday } from '@/app/DbProvider';
import { Page, SectionTitle, Tag } from '@/components/ramadan/Page';
import { Bar, Field } from '@/components/ui/Controls';
import { Sheet } from '@/components/ui/Sheet';
import { pickCurrent, useKhatmas, useNotes, useReadings, useSettings } from '@/hooks/useData';
import { deleteNote, saveNote, setPages, startKhatma } from '@/features/plan/actions';
import { uid } from '@/db/schema';
import type { Note } from '@/db/types';
import { finishDay, khatmaProgress, pagesFor, pagesNeeded, phase, QURAN_PAGES } from '@/lib/ramadan';
import { niceDate } from '@/lib/format';
import { toast } from '@/app/toastStore';

export function QuranPage() {
  const db = useDb();
  const today = useToday();
  const s = useSettings();
  const khatmas = useKhatmas() ?? [];
  const readings = useReadings() ?? [];
  const notes = useNotes() ?? [];
  const [note, setNote] = useState<Note | null>(null);
  const [logging, setLogging] = useState(false);

  const k = pickCurrent(khatmas);
  const number = k ? khatmas.indexOf(k) + 1 : 1;
  const prog = khatmaProgress(k ? pagesFor(readings, k.id) : 0);
  const left = QURAN_PAGES - prog.pages;
  const p = phase(s, today);
  const endDay = finishDay(s, left, s.pagesGoal, today);
  const need = pagesNeeded(s, left, today);
  const myNotes = notes.filter((n) => n.khatmaId === k?.id);
  const finished = khatmas.filter((x) => x.finishedOn);

  const openNote = (juz: number) => k && setNote({ id: uid(), khatmaId: k.id, juz, text: '', date: today, createdAt: Date.now() });

  let pace = '';
  if (prog.done) pace = `Finished on ${niceDate(k!.finishedOn, { month: 'short', day: 'numeric' })}. Mabrook!`;
  else if (p.kind === 'after') pace = `${left} pages to go. Keep a little every day.`;
  else if (endDay) pace = `At ${s.pagesGoal} pages a day you finish on day ${endDay} of Ramadan.`;
  else pace = `To finish by the last day of Ramadan: about ${need} pages a day.`;

  return (
    <Page eyebrow="Khatma & notes" title="Quran journal">
      <section className="card relative z-10 -mt-[44px] shadow-lift">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-sans text-lg font-bold">Khatma {number}</h2>
          <Tag>{prog.done ? 'Complete' : `Juz ${prog.current} of 30`}</Tag>
        </div>
        <Bar value={prog.pages} max={QURAN_PAGES} label="Khatma progress" fill="bg-primary" track="bg-soft" className="mt-3 !h-2.5" />
        <p className="num mt-2 text-sm text-muted">{prog.pages} of {QURAN_PAGES} pages · {prog.finishedJuz} juz finished</p>
        <p className="mt-1">{pace}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {!prog.done && <button type="button" className="btn-soft px-4" onClick={() => setLogging(true)}><Plus size={16} aria-hidden /> Log pages for a day</button>}
          {(prog.done || !k) && <button type="button" className="btn-primary px-4" onClick={async () => { await startKhatma(db, today); toast('New khatma started'); }}>Start a new khatma</button>}
        </div>
      </section>

      <SectionTitle>Juz map</SectionTitle>
      <p className="-mt-1 mb-3 text-sm text-muted">Tap a juz to write a note about it.</p>
      <div className="grid grid-cols-6 gap-x-2 gap-y-2.5 sm:grid-cols-10">
        {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
          const done = j <= prog.finishedJuz;
          const now = !prog.done && j === prog.current;
          const has = myNotes.some((n) => n.juz === j);
          return (
            <button key={j} type="button" onClick={() => openNote(j)}
              aria-label={`Juz ${j}${done ? ', finished' : now ? ', reading now' : ''}${has ? ', has notes' : ''}`}
              className={`arch relative grid aspect-[0.82] place-items-center border text-[15px] font-bold ${done ? 'border-glow/60 bg-gold-soft text-gold' : now ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-muted'}`}>
              <span className="num">{j}</span>
              {has && <span className={`absolute bottom-1.5 h-1.5 w-1.5 rounded-full ${now ? 'bg-on-primary' : 'bg-gold'}`} aria-hidden />}
            </button>
          );
        })}
      </div>

      <SectionTitle action={k && <button type="button" className="btn-ghost min-h-[40px] px-3 text-sm" onClick={() => openNote(prog.current)}><Plus size={15} aria-hidden /> Add a note</button>}>My notes</SectionTitle>
      <div className="card py-2 sm:py-2">
        {myNotes.length === 0 && <p className="py-4 text-muted">No notes yet. Write down a verse that stayed with you, a question, or something to look up.</p>}
        <ul className="divide-y divide-line">
          {myNotes.map((n) => (
            <li key={n.id} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Juz {n.juz}</p>
                <p className="whitespace-pre-line text-muted">{n.text}</p>
              </div>
              <Tag tone="gold">{niceDate(n.date, { month: 'short', day: 'numeric' })}</Tag>
              <button type="button" className="btn-ghost -my-1 px-2" aria-label={`Edit note on juz ${n.juz}`} onClick={() => setNote(n)}><Pencil size={16} aria-hidden /></button>
            </li>
          ))}
        </ul>
      </div>

      {finished.length > 0 && (
        <>
          <SectionTitle>Finished</SectionTitle>
          <ul className="card space-y-1 py-3">
            {finished.map((x) => <li key={x.id}>Khatma {khatmas.indexOf(x) + 1} · {niceDate(x.startedOn, { month: 'short', day: 'numeric' })} to {niceDate(x.finishedOn, { month: 'short', day: 'numeric', year: 'numeric' })}</li>)}
          </ul>
        </>
      )}

      <NoteSheet note={note} onClose={() => setNote(null)} isNew={!!note && !notes.some((n) => n.id === note.id)} />
      {k && <LogSheet open={logging} onClose={() => setLogging(false)} khatmaId={k.id} />}
    </Page>
  );
}

function NoteSheet({ note, onClose, isNew }: { note: Note | null; onClose: () => void; isNew: boolean }) {
  const db = useDb();
  const [draft, setDraft] = useState<Note | null>(null);
  const d = draft?.id === note?.id ? draft : note;
  if (note && draft?.id !== note.id) setDraft(note);
  return (
    <Sheet open={!!note} onClose={onClose} title={isNew ? 'New note' : 'Edit note'}
      onSubmit={async () => { if (!d?.text.trim()) return; await saveNote(db, d); toast('Note saved'); onClose(); }}
      footer={
        <div className="flex items-center gap-2">
          {!isNew && <button type="button" className="btn-danger px-4" onClick={async () => { await deleteNote(db, d!.id); toast('Note deleted'); onClose(); }}>Delete</button>}
          <span className="flex-1" />
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={!d?.text.trim()}>Save</button>
        </div>
      }>
      {d && (
        <>
          <Field label="Juz">{(id) => (
            <select id={id} className="input" value={d.juz} onChange={(e) => setDraft({ ...d, juz: Number(e.target.value) })}>
              {Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>Juz {i + 1}</option>)}
            </select>
          )}</Field>
          <Field label="Note">{(id) => <textarea id={id} data-autofocus rows={5} className="input" maxLength={2000} value={d.text} placeholder="A verse that stayed with you, a question, something to look up…" onChange={(e) => setDraft({ ...d, text: e.target.value })} />}</Field>
        </>
      )}
    </Sheet>
  );
}

function LogSheet({ open, onClose, khatmaId }: { open: boolean; onClose: () => void; khatmaId: string }) {
  const db = useDb();
  const today = useToday();
  const readings = useReadings() ?? [];
  const [date, setDate] = useState(today);
  const [pages, setPagesText] = useState('');
  const existing = readings.find((r) => r.id === `${khatmaId}|${date}`)?.pages ?? 0;
  return (
    <Sheet open={open} onClose={onClose} title="Log pages for a day"
      onSubmit={async () => { const n = Number(pages); if (!Number.isFinite(n) || n < 0) return; await setPages(db, khatmaId, date, n); toast('Saved'); setPagesText(''); onClose(); }}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn-primary" disabled={pages === ''}>Save</button></div>}>
      <p className="mb-4 text-muted">Missed a day? Set the pages you read that day. This replaces what was logged for it.</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Day">{(id) => <input id={id} type="date" className="input" value={date} max={today} onChange={(e) => setDate(e.target.value || today)} />}</Field>
        <Field label="Pages read" hint={existing ? `Logged now: ${existing}` : undefined}>{(id) => <input id={id} className="input num" inputMode="numeric" value={pages} placeholder={String(existing)} onChange={(e) => setPagesText(e.target.value.replace(/\D/g, '').slice(0, 3))} />}</Field>
      </div>
    </Sheet>
  );
}
