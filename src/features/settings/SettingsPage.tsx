import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Copy, LogOut, RefreshCw, Share2, UserMinus } from 'lucide-react';
import { useDb, useDbCtx } from '@/app/DbProvider';
import { useSettings } from '@/hooks/useData';
import { Field, Segmented } from '@/components/ui/Controls';
import { Page } from '@/components/ramadan/Page';
import { eidDate } from '@/lib/ramadan';
import { niceDate } from '@/lib/format';
import { ConfirmSheet } from '@/components/ui/Sheet';
import { inviteLink, useAccount, type Member } from '@/features/auth/account';
import { supabase } from '@/lib/supabase';
import { toast } from '@/app/toastStore';
import { store } from '@/lib/storage';
import { splitNames } from '@/features/today/Onboarding';

function Section({ title, children, desc }: { title: string; desc?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      <h2 className="text-xl font-semibold">{title}</h2>
      {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

async function copy(text: string, what: string) {
  try { await navigator.clipboard.writeText(text); toast(`${what} copied`); } catch { toast('Couldn\'t copy. Select it and copy by hand.'); }
}

function Ramadan() {
  const db = useDb();
  const s = useSettings();
  const [name, setName] = useState(s.people.join(', '));
  const [start, setStart] = useState(s.ramadanStart);
  const [days, setDays] = useState<'29' | '30'>(String(s.ramadanDays) as '29' | '30');
  const [goal, setGoal] = useState(String(s.pagesGoal));
  useEffect(() => { setName(s.people.join(', ')); setStart(s.ramadanStart); setDays(String(s.ramadanDays) as '29' | '30'); setGoal(String(s.pagesGoal)); }, [s]);
  const next = { ...s, people: splitNames(name), ramadanStart: /^\d{4}-\d{2}-\d{2}$/.test(start) ? start : s.ramadanStart, ramadanDays: Number(days) as 29 | 30, pagesGoal: Math.max(1, Math.min(604, Number(goal) || s.pagesGoal)) };
  const dirty = JSON.stringify(next) !== JSON.stringify(s);
  return (
    <Section title="Your Ramadan" desc="The start date is the expected one. Change it if the moon is sighted on another day where you live.">
      <form onSubmit={async (e) => { e.preventDefault(); await db.settings.put(next); toast('Saved'); }}>
        <Field label="Your name" hint="Used in the greeting. Sharing with others? Separate names with commas.">{(id) => <input id={id} className="input" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />}</Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First day of Ramadan">{(id) => <input id={id} type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />}</Field>
          <Field label="Quran pages a day">{(id) => <input id={id} className="input num" inputMode="numeric" value={goal} onChange={(e) => setGoal(e.target.value.replace(/\D/g, '').slice(0, 3))} />}</Field>
        </div>
        <div className="mb-4">
          <p className="label">Days in Ramadan</p>
          <Segmented label="Days in Ramadan" value={days} onChange={setDays} options={[{ value: '29', label: '29 days' }, { value: '30', label: '30 days' }]} />
          <p className="mt-1 text-xs text-muted">Eid is the day after the last day: {niceDate(eidDate({ ramadanStart: next.ramadanStart, ramadanDays: next.ramadanDays }), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.</p>
        </div>
        <button type="submit" className="btn-primary" disabled={!dirty}>Save</button>
      </form>
    </Section>
  );
}

function Sharing() {
  const account = useAccount();
  const [removing, setRemoving] = useState<Member | null>(null);
  const [leaving, setLeaving] = useState(false);
  if (!account) {
    // the demo shows what sharing looks like, with made-up people
    const sample = [{ email: 'nadia@example.com', role: 'Owner', you: true }, { email: 'sister@example.com', role: 'Member', you: false }];
    return (
      <Section title="Share this planner" desc="Optional: read along with a friend or family member. They create their own login with your private link and see the same planner, journal included. Up to 4 people.">
        <div className="rounded-2xl bg-soft p-3">
          <p className="break-all font-mono text-sm">{window.location.origin}/?join=JOIN-DEMO-LINK</p>
          <p className="mt-2 text-sm text-muted">In your own planner, this is your real invite link, with Copy and Share buttons.</p>
        </div>
        <h3 className="mb-2 mt-5 font-sans text-sm font-semibold text-muted">People in this planner</h3>
        <ul className="divide-y divide-line">
          {sample.map((m) => (
            <li key={m.email} className="flex items-center gap-3 py-2">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-line font-display text-lg" aria-hidden>{m.email[0].toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="block break-all">{m.email}{m.you && <span className="text-muted"> (you)</span>}</span><span className="text-xs text-muted">{m.role}</span></span>
            </li>
          ))}
        </ul>
      </Section>
    );
  }
  const link = inviteLink(account.inviteCode);
  const isOwner = account.role === 'owner';
  const call = async (fn: string, args: Record<string, unknown>, done: string) => {
    const { error } = await supabase().rpc(fn, args);
    if (error) toast('That didn\'t work. Check your connection and try again.');
    else { toast(done); await account.refresh(); }
  };
  return (
    <Section title="Share this planner" desc="Optional: read along with a friend or family member. They create their own login with this private link and see the same planner, journal included. Up to 4 people.">
      <div className="rounded-2xl bg-soft p-3">
        <p className="break-all font-mono text-sm">{link}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-primary px-4" onClick={() => copy(link, 'Invite link')}><Copy size={16} aria-hidden /> Copy link</button>
          {'share' in navigator && (
            <button type="button" className="btn-soft bg-surface px-4" onClick={() => navigator.share({ title: 'Join my Hilala planner', text: `Join my Ramadan planner on Hilala. Your invite code: ${account.inviteCode}`, url: link }).catch(() => {})}>
              <Share2 size={16} aria-hidden /> Share
            </button>
          )}
        </div>
        <p className="mt-3 text-sm text-muted">Invite code: <strong className="font-mono text-ink">{account.inviteCode}</strong></p>
      </div>
      <h3 className="mb-2 mt-5 font-sans text-sm font-semibold text-muted">People in this planner</h3>
      <ul className="divide-y divide-line">
        {account.members.map((m) => (
          <li key={m.user_id} className="flex items-center gap-3 py-2">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-line font-display text-lg" aria-hidden>{m.email[0]?.toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="block break-all">{m.email}{m.me && <span className="text-muted"> (you)</span>}</span><span className="text-xs text-muted">{m.role === 'owner' ? 'Owner' : 'Member'}</span></span>
            {isOwner && !m.me && <button type="button" className="btn-ghost px-3 text-sm" onClick={() => setRemoving(m)}><UserMinus size={16} aria-hidden /> Remove</button>}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost px-3 text-sm" onClick={() => call('new_invite_code', { w: account.weddingId }, 'New link made. The old one no longer works.')}><RefreshCw size={16} aria-hidden /> Make a new link</button>
        {!isOwner && <button type="button" className="btn-ghost px-3 text-sm text-warn" onClick={() => setLeaving(true)}>Leave this planner</button>}
      </div>
      <ConfirmSheet open={!!removing} onClose={() => setRemoving(null)} title="Remove from the group?" confirmLabel="Remove" danger
        onConfirm={async () => { const m = removing!; setRemoving(null); await call('remove_member', { w: account.weddingId, member: m.user_id }, 'Removed'); await call('new_invite_code', { w: account.weddingId }, 'Removed, and a new invite link was made'); }}>
        <p>{removing?.email} won't see or change this planner any more. We'll also make a new invite link so the old one stops working.</p>
      </ConfirmSheet>
      <ConfirmSheet open={leaving} onClose={() => setLeaving(false)} title="Leave this planner?" confirmLabel="Leave" danger
        onConfirm={async () => { setLeaving(false); await call('leave_wedding', { w: account.weddingId }, 'You left the planner'); }}>
        <p>You'll lose access to this planner. The others keep it. You can rejoin with a new invite link.</p>
      </ConfirmSheet>
    </Section>
  );
}

function Appearance() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (store.get('hilala-theme') === 'dark' ? 'dark' : 'light'));
  useEffect(() => {
    if (theme === 'light') store.remove('hilala-theme'); else store.set('hilala-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
  return (
    <Section title="Appearance">
      <Segmented label="Theme" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
    </Section>
  );
}

export function SettingsPage() {
  const account = useAccount();
  const { isDemo } = useDbCtx();
  return (
    <Page eyebrow="Hilala" title="Settings">
      <div className="relative z-10 -mt-[44px] space-y-5">
        <Ramadan />
        <Appearance />
        <Sharing />
        {account && (
          <Section title="Account">
            <p className="mb-3 text-sm">Signed in as <strong className="break-all">{account.email}</strong></p>
            <button type="button" className="btn-soft" onClick={() => account.signOut()}><LogOut size={16} aria-hidden /> Sign out</button>
          </Section>
        )}
        <p className="text-center text-sm text-muted">
          {isDemo && <><Link to="/" className="font-medium text-primary underline underline-offset-4">Sign in to your own planner</Link> · </>}
          <Link to="/privacy" className="underline underline-offset-4">Privacy</Link> · Hilala v1.0
        </p>
      </div>
    </Page>
  );
}
