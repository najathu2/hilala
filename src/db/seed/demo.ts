import type { PlanDB } from '../schema';
import type { Check, EidTask, Entry, Fast, Gift, Item, Note, Reading, Settings } from '../types';
import { addDays } from '@/lib/format';
import { EXPECTED_START } from './defaults';
import { PROMPTS } from '@/lib/ramadan';

/** The demo is shown as if it were day 12 of Ramadan. */
export const demoToday = () => addDays(EXPECTED_START, 11);

const ANSWERS = [
  'A calmer heart, and more time with the Quran than with my phone.',
  'Scrolling late at night. I want my evenings back.',
  'My grandmother, who is unwell, and my brother who is far from home.',
  'Easier than I expected. A good suhoor made all the difference.',
  'Sitting by the window after fajr, before anyone else was awake.',
  'My family, a warm home, and a friend who checked on me.',
  'The reminder that hardship comes with ease. I needed it today.',
  'Too much time on my phone. Tomorrow I\'ll read after taraweeh.',
  '',
  'My old roommate. I sent her a message tonight.',
  'A neighbour brought dates to everyone in the building.',
];

export async function seedDemo(db: PlanDB, today: string): Promise<void> {
  if (await db.settings.get('home')) return;
  const start = EXPECTED_START;
  const now = Date.now();
  const s: Settings = { id: 'home', people: ['Nadia'], ramadanStart: start, ramadanDays: 30, pagesGoal: 20, qadaOwed: 5, onboarded: true };
  const names: [string, string, boolean][] = [
    ['Morning adhkar', '🌅', true], ['Give sadaqa', '🤲', true], ['Taraweeh', '🕌', false], ['Dua before iftar', '🍽️', false],
    ['Text an old friend', '📞', false], ['Less time on my phone', '📵', true],
  ];
  const items: Item[] = names.map(([name, emoji, keep], i) => ({ id: `item-${i}`, name, emoji, keep, archived: false, order: i, createdAt: now + i }));
  const checks: Check[] = [];
  for (let d = 0; d < 11; d++) {
    const date = addDays(start, d);
    items.forEach((it, i) => {
      // a realistic month: most things done, a few missed early on
      if (d < 2 && i === 5) return;
      if (d === 6 && i === 4) return;
      checks.push({ id: `${it.id}|${date}`, itemId: it.id, date, at: now });
    });
  }
  for (const i of [0, 1]) checks.push({ id: `${items[i].id}|${today}`, itemId: items[i].id, date: today, at: now });

  const kh = { id: 'khatma-1', startedOn: start, finishedOn: null, createdAt: now };
  const perDay = [20, 22, 18, 20, 25, 20, 12, 20, 24, 20, 19];
  const readings: Reading[] = perDay.map((p, d) => ({ id: `${kh.id}|${addDays(start, d)}`, khatmaId: kh.id, date: addDays(start, d), pages: p }));
  readings.push({ id: `${kh.id}|${today}`, khatmaId: kh.id, date: today, pages: 14 });
  const notes: Note[] = [
    { id: 'note-1', khatmaId: kh.id, juz: 11, text: 'A reminder to be grateful for small things.', date: addDays(start, 10), createdAt: now - 3 },
    { id: 'note-2', khatmaId: kh.id, juz: 9, text: 'Read this one slowly with a translation. Want to come back to it.', date: addDays(start, 8), createdAt: now - 2 },
    { id: 'note-3', khatmaId: kh.id, juz: 4, text: 'Beautiful passage about patience. Shared it with my sister.', date: addDays(start, 3), createdAt: now - 1 },
  ];
  const entries: Entry[] = ANSWERS.map((text, i) => ({ id: `day-${i + 1}`, day: i + 1, text, updatedAt: now })).filter((e) => e.text);
  const tasks: EidTask[] = [
    ['Book a ticket to visit family', 0, true], ['Pick an Eid outfit', 0, true], ['Order sweets for the neighbours', 20, true],
    ['Clean and decorate the living room', 28, false], ['Prepare Eid cards', 27, false], ['Send Eid messages', 30, false], ['Wrap the gifts', 29, true],
  ].map(([title, byDay, done], i) => ({ id: `task-${i}`, title: String(title), byDay: Number(byDay), doneOn: done ? addDays(start, 5 + i) : null, order: i, createdAt: now + i }));
  const gifts: Gift[] = [
    { id: 'gift-1', person: 'Mom', idea: 'Silk scarf', status: 'bought', createdAt: now },
    { id: 'gift-2', person: 'Nieces', idea: 'Story books ×2', status: 'buy', createdAt: now + 1 },
    { id: 'gift-3', person: 'Dad', idea: 'Prayer beads', status: 'idea', createdAt: now + 2 },
    { id: 'gift-4', person: 'Neighbours', idea: 'Cookie boxes ×6', status: 'bought', createdAt: now + 3 },
  ];
  const fasts: Fast[] = ['2027-01-11', '2027-01-18', '2027-01-25'].map((date) => ({ id: `qada|${date}`, kind: 'qada', date }));

  await db.transaction('rw', [db.settings, db.items, db.checks, db.khatmas, db.readings, db.notes, db.entries, db.eidTasks, db.gifts, db.fasts], async () => {
    await db.items.bulkPut(items);
    await db.checks.bulkPut(checks);
    await db.khatmas.put(kh);
    await db.readings.bulkPut(readings);
    await db.notes.bulkPut(notes);
    await db.entries.bulkPut(entries);
    await db.eidTasks.bulkPut(tasks);
    await db.gifts.bulkPut(gifts);
    await db.fasts.bulkPut(fasts);
    await db.settings.put(s);
  });
}

export const DEMO_PROMPT_COUNT = PROMPTS.length;
