import type { Check, DateStr, Reading, Settings } from '@/db/types';
import { addDays, daysBetween } from './format';

/** Pages in the standard (Madani) mushaf. */
export const QURAN_PAGES = 604;
/** First page of each juz in the standard mushaf (juz 1 starts on page 1). */
const JUZ_START = [1, 22, 42, 62, 82, 102, 122, 142, 162, 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];

/** Where today sits: before Ramadan, on day N, or after it. */
export type Phase = { kind: 'before'; daysLeft: number } | { kind: 'during'; day: number; left: number } | { kind: 'after'; daysSince: number };

export const eidDate = (s: Pick<Settings, 'ramadanStart' | 'ramadanDays'>): DateStr => addDays(s.ramadanStart, s.ramadanDays);
export const ramadanDate = (s: Pick<Settings, 'ramadanStart'>, day: number): DateStr => addDays(s.ramadanStart, day - 1);

export function phase(s: Pick<Settings, 'ramadanStart' | 'ramadanDays'>, today: DateStr): Phase {
  const d = daysBetween(s.ramadanStart, today);
  if (d < 0) return { kind: 'before', daysLeft: -d };
  if (d < s.ramadanDays) return { kind: 'during', day: d + 1, left: s.ramadanDays - d - 1 };
  return { kind: 'after', daysSince: d - s.ramadanDays };
}

/** Day of Ramadan for a date, or 0 when it's outside Ramadan. */
export function dayOf(s: Pick<Settings, 'ramadanStart' | 'ramadanDays'>, date: DateStr): number {
  const d = daysBetween(s.ramadanStart, date) + 1;
  return d >= 1 && d <= s.ramadanDays ? d : 0;
}

/** Last page of a juz (1–30). */
export const juzLastPage = (juz: number) => (juz >= 30 ? QURAN_PAGES : JUZ_START[juz] - 1);

/** Juz (1–30) that holds a page. */
export function juzOfPage(page: number): number {
  const p = Math.max(1, Math.min(QURAN_PAGES, Math.floor(page)));
  let j = 1;
  for (let i = 0; i < JUZ_START.length; i++) if (p >= JUZ_START[i]) j = i + 1;
  return j;
}

/** How far a khatma has got: pages read, finished juz, and the juz being read now. */
export function khatmaProgress(pagesRead: number) {
  const pages = Math.max(0, Math.min(QURAN_PAGES, Math.round(pagesRead)));
  const done = pages >= QURAN_PAGES;
  const finishedJuz = JUZ_START.filter((_, i) => pages >= juzLastPage(i + 1)).length;
  const current = done ? 30 : juzOfPage(pages + 1);
  return { pages, done, finishedJuz, current, share: pages / QURAN_PAGES };
}

export const pagesFor = (readings: Pick<Reading, 'khatmaId' | 'pages'>[], khatmaId: string) =>
  readings.reduce((sum, r) => (r.khatmaId === khatmaId ? sum + r.pages : sum), 0);

/** At `perDay` pages a day from `today`, the day of Ramadan the khatma ends on (0 if after Ramadan or no pace). */
export function finishDay(s: Pick<Settings, 'ramadanStart' | 'ramadanDays'>, pagesLeft: number, perDay: number, today: DateStr): number {
  if (pagesLeft <= 0) return dayOf(s, today) || 0;
  if (perDay <= 0) return 0;
  const end = addDays(today, Math.ceil(pagesLeft / perDay) - 1);
  return dayOf(s, end);
}

/** Pages a day still needed to finish by the last day of Ramadan. */
export function pagesNeeded(s: Pick<Settings, 'ramadanStart' | 'ramadanDays'>, pagesLeft: number, today: DateStr): number {
  const p = phase(s, today);
  const daysLeft = p.kind === 'before' ? s.ramadanDays : p.kind === 'during' ? p.left + 1 : 0;
  return daysLeft > 0 ? Math.ceil(Math.max(0, pagesLeft) / daysLeft) : 0;
}

/**
 * Days in a row with every checklist item done, ending today (an unfinished today doesn't break it).
 * Only Ramadan days count when `from` is given.
 */
export function fullDayStreak(itemIds: string[], checks: Pick<Check, 'itemId' | 'date'>[], today: DateStr, from?: DateStr): number {
  if (!itemIds.length) return 0;
  const byDay = new Map<string, Set<string>>();
  for (const c of checks) {
    if (!byDay.has(c.date)) byDay.set(c.date, new Set());
    byDay.get(c.date)!.add(c.itemId);
  }
  const full = (d: DateStr) => itemIds.every((id) => byDay.get(d)?.has(id));
  let d = full(today) ? today : addDays(today, -1);
  let n = 0;
  while (full(d) && (!from || d >= from)) { n++; d = addDays(d, -1); }
  return n;
}

/** Days in a row an item was done, ending today (an unchecked today doesn't break it). */
export function itemStreak(itemId: string, checks: Pick<Check, 'itemId' | 'date'>[], today: DateStr): number {
  const days = new Set(checks.filter((c) => c.itemId === itemId).map((c) => c.date));
  let d = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/** 30 reflection prompts, one per day. Open questions only: no rulings, no claims. */
export const PROMPTS: string[] = [
  'What do you hope this Ramadan brings into your life?',
  'Which habit would you most like to leave behind this month?',
  'Who do you want to pray for this Ramadan, and why?',
  'What made today\'s fast feel easier or harder?',
  'Write about a moment today when you felt calm.',
  'What are three things you are grateful for this week?',
  'Which verse or reminder stayed with you today?',
  'How did you spend your time after iftar? What would you change?',
  'What distracted you most today, and why?',
  'Who would you like to reconnect with?',
  'Describe a small act of kindness you saw or did.',
  'What is one habit you want to keep after Ramadan?',
  'When did you feel most patient today?',
  'What is something you need to forgive, or ask forgiveness for?',
  'Halfway through: what is going well, and what needs a reset?',
  'What does a good day look like for you this month?',
  'Which dua matters most to you right now?',
  'What did you learn about yourself this week?',
  'How can you make your home feel more peaceful this week?',
  'What would you tell yourself on day one?',
  'The last ten nights begin: what is your plan for them?',
  'What do you want more of in your worship?',
  'Who helped you this Ramadan? How can you thank them?',
  'What are you holding on to that you could let go of?',
  'Write a letter to yourself to read next Ramadan.',
  'What blessing did you overlook before this month?',
  'How has your relationship with the Quran changed?',
  'What will you do differently in the year ahead?',
  'What are you most proud of this Ramadan?',
  'How do you want to welcome Eid, and carry this month forward?',
];
export const promptFor = (day: number) => PROMPTS[(Math.max(1, day) - 1) % PROMPTS.length];
