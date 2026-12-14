import Dexie, { type Table } from 'dexie';
import type { Check, EidTask, Entry, Fast, Gift, Item, Khatma, Note, Reading, Settings } from './types';
import { outboxMiddleware } from '@/sync/outbox';

export interface OutboxEntry { key: string; tbl: string; id: string; at: number }
export interface SyncMeta { key: string; value: unknown }

export class PlanDB extends Dexie {
  settings!: Table<Settings, string>;
  items!: Table<Item, string>;
  checks!: Table<Check, string>;
  khatmas!: Table<Khatma, string>;
  readings!: Table<Reading, string>;
  notes!: Table<Note, string>;
  entries!: Table<Entry, string>;
  eidTasks!: Table<EidTask, string>;
  gifts!: Table<Gift, string>;
  fasts!: Table<Fast, string>;
  outbox!: Table<OutboxEntry, string>;
  syncMeta!: Table<SyncMeta, string>;

  constructor(name: string, sync: boolean) {
    super(name);
    this.version(1).stores({
      settings: 'id',
      items: 'id',
      checks: 'id, date, itemId',
      khatmas: 'id',
      readings: 'id, khatmaId, date',
      notes: 'id, khatmaId',
      entries: 'id',
      eidTasks: 'id',
      gifts: 'id',
      fasts: 'id, kind',
      outbox: 'key',
      syncMeta: 'key',
    });
    if (sync) this.use(outboxMiddleware());
  }
}
/** Kept so shared modules read the same. */
export type VowDB = PlanDB;

export const DEMO_DB_NAME = 'hilala-demo';
export const createDb = (name: string, opts: { sync: boolean }) => new PlanDB(name, opts.sync);
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
