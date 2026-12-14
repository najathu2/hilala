/** Calendar dates are 'YYYY-MM-DD' strings (no time zone surprises). */
export type DateStr = string;

export interface Settings {
  id: 'home';
  /** Names of the people using this planner (the first one is used in the greeting). */
  people: string[];
  /** First day of Ramadan. Expected from the calendar; people adjust it after the moon sighting. */
  ramadanStart: DateStr;
  /** 29 or 30 days. */
  ramadanDays: 29 | 30;
  /** Quran pages a day the person aims for. */
  pagesGoal: number;
  /** Fasts to make up, as the person counts them. */
  qadaOwed: number;
  onboarded: boolean;
}

/** One thing on the daily checklist. */
export interface Item {
  id: string;
  name: string;
  emoji: string;
  /** Shown on "After Ramadan" as a habit to keep. */
  keep: boolean;
  archived: boolean;
  order: number;
  createdAt: number;
}

/** One checklist item done on one day. id is "itemId|date". */
export interface Check {
  id: string;
  itemId: string;
  date: DateStr;
  at: number;
}

/** A reading of the whole Quran (604 pages). */
export interface Khatma {
  id: string;
  startedOn: DateStr;
  finishedOn: DateStr | null;
  createdAt: number;
}

/** Pages read on a day for a khatma. id is "khatmaId|date". */
export interface Reading {
  id: string;
  khatmaId: string;
  date: DateStr;
  pages: number;
}

/** A note about a juz. */
export interface Note {
  id: string;
  khatmaId: string;
  juz: number;
  text: string;
  date: DateStr;
  createdAt: number;
}

/** A journal entry for a day of Ramadan. id is "day-N". */
export interface Entry {
  id: string;
  day: number;
  text: string;
  updatedAt: number;
}

export interface EidTask {
  id: string;
  title: string;
  /** Day of Ramadan it should be done by (0 = no day). */
  byDay: number;
  doneOn: DateStr | null;
  order: number;
  createdAt: number;
}

export type GiftStatus = 'idea' | 'buy' | 'bought';
export interface Gift {
  id: string;
  person: string;
  idea: string;
  status: GiftStatus;
  createdAt: number;
}

/** A fast kept after Ramadan: a make-up fast (qada) or one of the six days of Shawwal. id is "kind|date". */
export interface Fast {
  id: string;
  kind: 'qada' | 'shawwal';
  date: DateStr;
}

export const SYNCED_TABLES = ['settings', 'items', 'checks', 'khatmas', 'readings', 'notes', 'entries', 'eidTasks', 'gifts', 'fasts'] as const;
export type SyncedTable = (typeof SYNCED_TABLES)[number];
