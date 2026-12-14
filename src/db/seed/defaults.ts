import type { PlanDB } from '../schema';
import { uid } from '../schema';
import type { EidTask, Item, Settings } from '../types';

/** Expected from astronomical calculations; people adjust it in Settings after the moon sighting. */
export const EXPECTED_START = '2027-02-08';

export function defaultSettings(): Settings {
  return { id: 'home', people: [], ramadanStart: EXPECTED_START, ramadanDays: 30, pagesGoal: 20, qadaOwed: 0, onboarded: false };
}

export const blankItem = (p: Partial<Item> = {}): Item => ({
  id: uid(), name: '', emoji: '✨', keep: false, archived: false, order: Date.now(), createdAt: Date.now(), ...p,
});
export const blankTask = (p: Partial<EidTask> = {}): EidTask => ({
  id: uid(), title: '', byDay: 0, doneOn: null, order: Date.now(), createdAt: Date.now(), ...p,
});

/** Quick picks on first run and in "Add to checklist". */
export const ITEM_IDEAS: { name: string; emoji: string }[] = [
  { name: 'Morning adhkar', emoji: '🌅' },
  { name: 'Evening adhkar', emoji: '🌙' },
  { name: 'Taraweeh', emoji: '🕌' },
  { name: 'Give sadaqa', emoji: '🤲' },
  { name: 'Dua before iftar', emoji: '🍽️' },
  { name: 'Learn something new about the deen', emoji: '📚' },
  { name: 'Call or text family', emoji: '📞' },
  { name: 'Less time on my phone', emoji: '📵' },
  { name: 'Help someone at home', emoji: '🏡' },
  { name: 'A kind word to someone', emoji: '💛' },
];

export const EID_IDEAS = ['Plan Eid outfits', 'Buy gifts', 'Bake or order sweets', 'Decorate the home', 'Send Eid messages', 'Plan Eid day visits'];

export const PAGE_GOALS = [4, 10, 20, 40];

export const EMOJIS = ['✨', '🌅', '🌙', '🕌', '🤲', '🍽️', '📚', '📖', '📞', '📵', '🏡', '💛', '🙏', '💧', '🚶', '😴', '✍️', '🎁', '🌱', '⭐'];

/** First run: settings, checklist and a first khatma. Safe to call twice. */
export async function seedHome(db: PlanDB, s: Settings, items: Item[], today: string): Promise<void> {
  await db.transaction('rw', [db.settings, db.items, db.khatmas], async () => {
    if ((await db.items.count()) === 0 && items.length) await db.items.bulkPut(items);
    if ((await db.khatmas.count()) === 0) await db.khatmas.put({ id: uid(), startedOn: s.ramadanStart < today ? s.ramadanStart : today, finishedOn: null, createdAt: Date.now() });
    await db.settings.put({ ...s, onboarded: true });
  });
}
