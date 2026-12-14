import { uid, type PlanDB } from '@/db/schema';
import type { DateStr, Entry, Gift, Item, Khatma, Note } from '@/db/types';
import { pagesFor, QURAN_PAGES } from '@/lib/ramadan';

export async function toggleCheck(db: PlanDB, itemId: string, date: DateStr): Promise<boolean> {
  const id = `${itemId}|${date}`;
  if (await db.checks.get(id)) { await db.checks.delete(id); return false; }
  await db.checks.put({ id, itemId, date, at: Date.now() });
  return true;
}

export const saveItem = (db: PlanDB, item: Item) => db.items.put({ ...item, name: item.name.trim() });
export async function deleteItem(db: PlanDB, id: string) {
  await db.transaction('rw', [db.items, db.checks], async () => {
    await db.checks.where('itemId').equals(id).delete();
    await db.items.delete(id);
  });
}

/** The khatma being read now (the newest not finished), if any. */
export async function currentKhatma(db: PlanDB): Promise<Khatma | undefined> {
  const all = await db.khatmas.toArray();
  return all.filter((k) => !k.finishedOn).sort((a, b) => b.createdAt - a.createdAt)[0];
}

/**
 * Set the pages read on a day for a khatma (never below 0, never past the end of the Quran).
 * Marks the khatma finished when it reaches 604 pages, and unfinished if a correction takes it back.
 */
export async function setPages(db: PlanDB, khatmaId: string, date: DateStr, pages: number): Promise<{ finished: boolean }> {
  return db.transaction('rw', [db.readings, db.khatmas], async () => {
    const id = `${khatmaId}|${date}`;
    const others = pagesFor((await db.readings.where('khatmaId').equals(khatmaId).toArray()).filter((r) => r.id !== id), khatmaId);
    const n = Math.max(0, Math.min(QURAN_PAGES - others, Math.round(pages)));
    if (n === 0) await db.readings.delete(id); else await db.readings.put({ id, khatmaId, date, pages: n });
    const k = await db.khatmas.get(khatmaId);
    const finished = others + n >= QURAN_PAGES;
    if (k && finished && !k.finishedOn) await db.khatmas.put({ ...k, finishedOn: date });
    if (k && !finished && k.finishedOn) await db.khatmas.put({ ...k, finishedOn: null });
    return { finished };
  });
}

export async function startKhatma(db: PlanDB, today: DateStr): Promise<string> {
  const id = uid();
  await db.khatmas.put({ id, startedOn: today, finishedOn: null, createdAt: Date.now() });
  return id;
}

export const saveNote = (db: PlanDB, note: Note) => db.notes.put({ ...note, text: note.text.trim() });
export const deleteNote = (db: PlanDB, id: string) => db.notes.delete(id);

export async function saveEntry(db: PlanDB, day: number, text: string) {
  const id = `day-${day}`;
  const t = text.trim();
  if (!t) { await db.entries.delete(id); return; }
  const e: Entry = { id, day, text: t, updatedAt: Date.now() };
  await db.entries.put(e);
}

export async function toggleTask(db: PlanDB, id: string, today: DateStr) {
  const t = await db.eidTasks.get(id);
  if (t) await db.eidTasks.put({ ...t, doneOn: t.doneOn ? null : today });
}

export const saveGift = (db: PlanDB, g: Gift) => db.gifts.put({ ...g, person: g.person.trim(), idea: g.idea.trim() });

/** Mark or unmark a make-up fast or a Shawwal fast on a day. */
export async function toggleFast(db: PlanDB, kind: 'qada' | 'shawwal', date: DateStr): Promise<boolean> {
  const id = `${kind}|${date}`;
  if (await db.fasts.get(id)) { await db.fasts.delete(id); return false; }
  await db.fasts.put({ id, kind, date });
  return true;
}
