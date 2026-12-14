import { describe, expect, it } from 'vitest';
import { createDb } from '@/db/schema';
import { blankItem, defaultSettings, seedHome } from '@/db/seed/defaults';
import { demoToday, seedDemo } from '@/db/seed/demo';
import { deleteItem, saveEntry, setPages, startKhatma, toggleCheck, toggleFast } from '@/features/plan/actions';
import { pushChanges, pullChanges, type Cloud, type OutgoingRow, type RemoteRow } from '@/sync/engine';
import { dayOf, eidDate, finishDay, fullDayStreak, itemStreak, juzLastPage, juzOfPage, khatmaProgress, pagesFor, pagesNeeded, phase, promptFor, PROMPTS, QURAN_PAGES } from './ramadan';

let n = 0;
const fresh = (sync = false) => createDb(`t-${n++}`, { sync });
const s30 = { ramadanStart: '2027-02-08', ramadanDays: 30 as const };

describe('the calendar', () => {
  it('knows before, during and after Ramadan', () => {
    expect(phase(s30, '2027-02-01')).toEqual({ kind: 'before', daysLeft: 7 });
    expect(phase(s30, '2027-02-08')).toEqual({ kind: 'during', day: 1, left: 29 });
    expect(phase(s30, '2027-03-09')).toEqual({ kind: 'during', day: 30, left: 0 });
    expect(phase(s30, '2027-03-10')).toEqual({ kind: 'after', daysSince: 0 });
  });
  it('puts Eid the day after the last day, for 29 or 30 days', () => {
    expect(eidDate(s30)).toBe('2027-03-10');
    expect(eidDate({ ...s30, ramadanDays: 29 })).toBe('2027-03-09');
    expect(dayOf({ ...s30, ramadanDays: 29 }, '2027-03-09')).toBe(0);
  });
  it('has a prompt for every day', () => {
    expect(PROMPTS).toHaveLength(30);
    expect(promptFor(1)).toBe(PROMPTS[0]);
    expect(promptFor(30)).toBe(PROMPTS[29]);
  });
});

describe('khatma', () => {
  it('maps pages to juz', () => {
    expect(juzOfPage(1)).toBe(1);
    expect(juzOfPage(21)).toBe(1);
    expect(juzOfPage(22)).toBe(2);
    expect(juzOfPage(604)).toBe(30);
    expect(juzLastPage(1)).toBe(21);
    expect(juzLastPage(30)).toBe(604);
  });
  it('counts finished juz and the one being read', () => {
    expect(khatmaProgress(0)).toMatchObject({ finishedJuz: 0, current: 1, done: false });
    expect(khatmaProgress(21)).toMatchObject({ finishedJuz: 1, current: 2 });
    expect(khatmaProgress(234)).toMatchObject({ finishedJuz: 11, current: 12 });
    expect(khatmaProgress(700)).toMatchObject({ pages: 604, finishedJuz: 30, done: true });
  });
  it('works out the pace', () => {
    expect(finishDay(s30, 604, 20, '2027-02-08')).toBe(0); // 31 days: past Ramadan
    expect(finishDay(s30, 600, 20, '2027-02-08')).toBe(30);
    expect(finishDay(s30, 370, 20, '2027-02-19')).toBe(30);
    expect(pagesNeeded(s30, 370, '2027-02-19')).toBe(20); // 19 days left including today
    expect(pagesNeeded(s30, 100, '2027-03-12')).toBe(0);
  });
  it('clamps a day\'s pages and marks the khatma finished, and unfinished after a correction', async () => {
    const db = fresh();
    const k = await startKhatma(db, '2027-02-08');
    await setPages(db, k, '2027-02-08', 600);
    expect((await setPages(db, k, '2027-02-09', 50)).finished).toBe(true);
    expect((await db.readings.get(`${k}|2027-02-09`))?.pages).toBe(4);
    expect((await db.khatmas.get(k))?.finishedOn).toBe('2027-02-09');
    await setPages(db, k, '2027-02-09', 1);
    expect((await db.khatmas.get(k))?.finishedOn).toBeNull();
    await setPages(db, k, '2027-02-09', -5);
    expect(await db.readings.get(`${k}|2027-02-09`)).toBeUndefined();
    expect(pagesFor(await db.readings.toArray(), k)).toBe(600);
    expect(QURAN_PAGES).toBe(604);
  });
});

describe('checklist and fasts', () => {
  it('counts streaks of full days and of one item', () => {
    const c = (itemId: string, date: string) => ({ itemId, date });
    const checks = [c('a', '2027-02-08'), c('b', '2027-02-08'), c('a', '2027-02-09'), c('b', '2027-02-09'), c('a', '2027-02-10')];
    expect(fullDayStreak(['a', 'b'], checks, '2027-02-10')).toBe(2); // today not full yet: doesn't break it
    expect(fullDayStreak(['a', 'b'], checks, '2027-02-11')).toBe(0);
    expect(fullDayStreak(['a', 'b'], checks, '2027-02-10', '2027-02-09')).toBe(1);
    expect(itemStreak('a', checks, '2027-02-10')).toBe(3);
    expect(fullDayStreak([], checks, '2027-02-10')).toBe(0);
  });
  it('toggles checks and fasts, and removes checks with their item', async () => {
    const db = fresh();
    await db.items.put(blankItem({ id: 'i', name: 'Adhkar' }));
    expect(await toggleCheck(db, 'i', '2027-02-08')).toBe(true);
    expect(await toggleCheck(db, 'i', '2027-02-09')).toBe(true);
    expect(await toggleCheck(db, 'i', '2027-02-09')).toBe(false);
    await deleteItem(db, 'i');
    expect(await db.checks.count()).toBe(0);
    expect(await toggleFast(db, 'qada', '2027-01-11')).toBe(true);
    expect(await toggleFast(db, 'shawwal', '2027-03-11')).toBe(true);
    expect(await toggleFast(db, 'qada', '2027-01-11')).toBe(false);
    expect(await db.fasts.count()).toBe(1);
  });
  it('saves a journal entry and clears it when emptied', async () => {
    const db = fresh();
    await saveEntry(db, 3, '  Grateful today  ');
    expect((await db.entries.get('day-3'))?.text).toBe('Grateful today');
    await saveEntry(db, 3, '   ');
    expect(await db.entries.get('day-3')).toBeUndefined();
  });
  it('sets up a first run once, with a khatma', async () => {
    const db = fresh();
    const s = { ...defaultSettings(), people: ['Nadia'] };
    await seedHome(db, s, [blankItem({ name: 'Taraweeh' })], '2027-01-05');
    await seedHome(db, s, [blankItem({ name: 'Other' })], '2027-01-05');
    expect(await db.items.count()).toBe(1);
    expect(await db.khatmas.count()).toBe(1);
    expect((await db.khatmas.toArray())[0].startedOn).toBe('2027-01-05');
    expect((await db.settings.get('home'))?.onboarded).toBe(true);
  });
});

describe('demo', () => {
  it('seeds a sample Ramadan once, on day 12', async () => {
    const db = fresh();
    const today = demoToday();
    expect(phase(s30, today)).toMatchObject({ kind: 'during', day: 12 });
    await seedDemo(db, today);
    await seedDemo(db, today);
    expect(await db.items.count()).toBe(6);
    expect(await db.entries.count()).toBe(10);
    expect(pagesFor(await db.readings.toArray(), 'khatma-1')).toBe(234);
    expect(await db.notes.count()).toBe(3);
    expect(await db.eidTasks.count()).toBe(7);
    expect(await db.gifts.count()).toBe(4);
    expect((await db.settings.get('home'))?.people).toEqual(['Nadia']);
  });
});

describe('sync', () => {
  it('sends changes to the shared planner and brings them to another device', async () => {
    const store: RemoteRow[] = [];
    const cloud: Cloud = {
      async push(rows: OutgoingRow[]) { for (const r of rows) store.push({ tbl: r.tbl, id: r.id, data: r.data, deleted: r.deleted, seq: store.length + 1 }); },
      async pull(after, limit) { return store.filter((r) => r.seq > after).slice(0, limit); },
    };
    const phone = fresh(true), laptop = fresh(true);
    await phone.items.put(blankItem({ id: 'shared', name: 'Taraweeh' }));
    await toggleCheck(phone, 'shared', '2027-02-10');
    const k = await startKhatma(phone, '2027-02-08');
    await setPages(phone, k, '2027-02-10', 20);
    await saveEntry(phone, 3, 'Calm morning');
    await pushChanges(phone, cloud);
    expect(await phone.outbox.count()).toBe(0);
    await pullChanges(laptop, cloud);
    expect((await laptop.items.get('shared'))?.name).toBe('Taraweeh');
    expect(await laptop.checks.get('shared|2027-02-10')).toBeTruthy();
    expect((await laptop.readings.get(`${k}|2027-02-10`))?.pages).toBe(20);
    expect((await laptop.entries.get('day-3'))?.text).toBe('Calm morning');
    expect(await laptop.outbox.count()).toBe(0);
    await toggleCheck(laptop, 'shared', '2027-02-10');
    await pushChanges(laptop, cloud);
    await pullChanges(phone, cloud);
    expect(await phone.checks.get('shared|2027-02-10')).toBeUndefined();
  });
});
