import { useState } from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useDb } from '@/app/DbProvider';
import { Sheet } from '@/components/ui/Sheet';
import { blankItem, EMOJIS, ITEM_IDEAS } from '@/db/seed/defaults';
import type { Item } from '@/db/types';
import { deleteItem, saveItem } from '@/features/plan/actions';
import { toast } from '@/app/toastStore';

/** Add, rename, reorder and remove the things on the daily checklist. */
export function ChecklistSheet({ open, onClose, items }: { open: boolean; onClose: () => void; items: Item[] }) {
  const db = useDb();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const active = items.filter((i) => !i.archived);
  const names = new Set(active.map((i) => i.name.toLowerCase()));
  const add = async (n: string, e: string) => {
    if (!n.trim()) return;
    await saveItem(db, blankItem({ name: n, emoji: e, order: (active.at(-1)?.order ?? 0) + 1 }));
    setName('');
    toast(`Added “${n.trim()}”`);
  };
  const move = async (i: number, dir: -1 | 1) => {
    const a = active[i], b = active[i + dir];
    if (!a || !b) return;
    await db.transaction('rw', db.items, async () => { await db.items.put({ ...a, order: b.order }); await db.items.put({ ...b, order: a.order }); });
  };
  return (
    <Sheet open={open} onClose={onClose} title="My daily checklist">
      <ul className="divide-y divide-line">
        {active.map((it, i) => (
          <li key={it.id} className="py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xl" aria-hidden>{it.emoji}</span>
              <input className="input min-w-0 flex-1" aria-label={`Name of ${it.name}`} defaultValue={it.name} maxLength={60}
                onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== it.name) void saveItem(db, { ...it, name: v }); }} />
              <button type="button" className="btn-ghost px-2" aria-label={`Move ${it.name} up`} disabled={i === 0} onClick={() => void move(i, -1)}><ArrowUp size={18} aria-hidden /></button>
              <button type="button" className="btn-ghost px-2" aria-label={`Move ${it.name} down`} disabled={i === active.length - 1} onClick={() => void move(i, 1)}><ArrowDown size={18} aria-hidden /></button>
              <button type="button" className="btn-ghost px-2 text-warn" aria-label={`Remove ${it.name}`}
                onClick={async () => { await deleteItem(db, it.id); toast(`Removed “${it.name}”`); }}><Trash2 size={18} aria-hidden /></button>
            </div>
            <label className="mt-1.5 flex min-h-[36px] items-center gap-2 pl-8 text-sm text-muted">
              <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--primary))]" checked={it.keep} onChange={(e) => void saveItem(db, { ...it, keep: e.target.checked })} />
              Keep it after Ramadan
            </label>
          </li>
        ))}
      </ul>
      <form className="mt-4 rounded-2xl bg-soft p-3" onSubmit={(e) => { e.preventDefault(); void add(name, emoji); }}>
        <label htmlFor="new-item" className="label">Add your own</label>
        <div className="flex gap-2">
          <select aria-label="Emoji" className="input w-16 px-2 text-xl" value={emoji} onChange={(e) => setEmoji(e.target.value)}>
            {EMOJIS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <input id="new-item" className="input min-w-0 flex-1" placeholder="e.g. Read one hadith" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          <button type="submit" className="btn-primary px-4" disabled={!name.trim()}>Add</button>
        </div>
      </form>
      {ITEM_IDEAS.some((x) => !names.has(x.name.toLowerCase())) && (
        <>
          <p className="label mt-5">Ideas</p>
          <div className="flex flex-wrap gap-1.5">
            {ITEM_IDEAS.filter((x) => !names.has(x.name.toLowerCase())).map((x) => (
              <button key={x.name} type="button" className="chip text-muted hover:text-ink" onClick={() => void add(x.name, x.emoji)}>
                <span aria-hidden>{x.emoji}</span> {x.name}
              </button>
            ))}
          </div>
        </>
      )}
    </Sheet>
  );
}
