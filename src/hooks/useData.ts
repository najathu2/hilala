import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useDb } from '@/app/DbProvider';
import { defaultSettings } from '@/db/seed/defaults';
import type { Check, EidTask, Entry, Fast, Gift, Item, Khatma, Note, Reading, Settings } from '@/db/types';

export function useSettings(): Settings {
  const db = useDb();
  const s = useLiveQuery(() => db.settings.get('home'), [db]);
  // Same object until the row changes, so effects that depend on it don't re-run on every render.
  return useMemo(() => (s ? { ...defaultSettings(), ...s } : defaultSettings()), [s]);
}
const byOrder = <T extends { order: number; createdAt: number }>(a: T[]) => a.sort((x, y) => x.order - y.order || x.createdAt - y.createdAt);
export const useItems = (): Item[] | undefined => { const db = useDb(); return useLiveQuery(() => db.items.toArray().then(byOrder), [db]); };
export const useChecks = (): Check[] | undefined => { const db = useDb(); return useLiveQuery(() => db.checks.toArray(), [db]); };
export const useKhatmas = (): Khatma[] | undefined => { const db = useDb(); return useLiveQuery(() => db.khatmas.toArray().then((a) => a.sort((x, y) => x.createdAt - y.createdAt)), [db]); };
export const useReadings = (): Reading[] | undefined => { const db = useDb(); return useLiveQuery(() => db.readings.toArray(), [db]); };
export const useNotes = (): Note[] | undefined => { const db = useDb(); return useLiveQuery(() => db.notes.toArray().then((a) => a.sort((x, y) => y.juz - x.juz || y.createdAt - x.createdAt)), [db]); };
export const useEntries = (): Entry[] | undefined => { const db = useDb(); return useLiveQuery(() => db.entries.toArray(), [db]); };
export const useTasks = (): EidTask[] | undefined => { const db = useDb(); return useLiveQuery(() => db.eidTasks.toArray().then(byOrder), [db]); };
export const useGifts = (): Gift[] | undefined => { const db = useDb(); return useLiveQuery(() => db.gifts.toArray().then((a) => a.sort((x, y) => x.createdAt - y.createdAt)), [db]); };
export const useFasts = (): Fast[] | undefined => { const db = useDb(); return useLiveQuery(() => db.fasts.toArray().then((a) => a.sort((x, y) => x.date.localeCompare(y.date))), [db]); };

/** The khatma being read now: the newest unfinished one, or else the newest. */
export function pickCurrent(khatmas: Khatma[]): Khatma | undefined {
  return [...khatmas].reverse().find((k) => !k.finishedOn) ?? khatmas[khatmas.length - 1];
}
