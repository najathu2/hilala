import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Cloud, CloudOff, Gift, Loader2, Moon, PenLine, Repeat, Settings as Cog } from 'lucide-react';
import { usePath, useDbCtx } from './DbProvider';
import { Logo } from './Logo';
import { useSync } from '@/sync/SyncProvider';
import { useSettings } from '@/hooks/useData';

export interface PageDef { key: string; path: string; title: string; short: string; icon: typeof Moon; phone: boolean }
export const PAGES: PageDef[] = [
  { key: 'today', path: '', title: 'Today', short: 'Today', icon: Moon, phone: true },
  { key: 'quran', path: 'quran', title: 'Quran journal', short: 'Quran', icon: BookOpen, phone: true },
  { key: 'journal', path: 'journal', title: 'Journal', short: 'Journal', icon: PenLine, phone: true },
  { key: 'eid', path: 'eid', title: 'Eid', short: 'Eid', icon: Gift, phone: true },
  { key: 'after', path: 'after', title: 'After Ramadan', short: 'After', icon: Repeat, phone: true },
  { key: 'settings', path: 'settings', title: 'Settings', short: 'Settings', icon: Cog, phone: false },
];

function NavItem({ page, compact }: { page: PageDef; compact?: boolean }) {
  const path = usePath();
  const Icon = page.icon;
  return (
    <NavLink to={path(page.path)} end={page.path === ''}
      className={({ isActive }) => compact
        ? `flex min-h-[56px] min-w-[62px] flex-col items-center justify-center gap-0.5 rounded-[22px_22px_10px_10px] px-1 text-[11px] font-semibold ${isActive ? 'bg-soft text-primary' : 'text-muted'}`
        : `mx-3 flex min-h-tap items-center gap-3 rounded-2xl px-4 text-[15px] transition-colors ${isActive ? 'bg-soft font-semibold text-ink' : 'text-muted hover:text-ink'}`}>
      {({ isActive }) => (
        <>
          <Icon size={compact ? 21 : 18} strokeWidth={isActive ? 2.3 : 1.7} className={isActive ? 'text-primary' : ''} aria-hidden />
          <span>{compact ? page.short : page.title}</span>
        </>
      )}
    </NavLink>
  );
}

export function SyncBadge({ onSky = false }: { onSky?: boolean }) {
  const sync = useSync();
  if (!sync) return null;
  const { status } = sync;
  const Icon = status === 'offline' ? CloudOff : status === 'saving' ? Loader2 : Cloud;
  const label = status === 'offline' ? 'Offline · saved on this device' : status === 'saving' ? 'Saving…' : 'Saved';
  return (
    <button type="button" onClick={() => void sync.flush()} title={label}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-2 text-xs ${onSky ? 'text-white/90 hover:text-white' : 'text-muted hover:text-ink'}`}>
      <Icon size={18} strokeWidth={1.7} className={status === 'saving' ? 'animate-spin' : ''} aria-hidden />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/** Sync state and the settings button, for the sky at the top of each page (phones). */
export function SkyActions() {
  const path = usePath();
  const { pathname } = useLocation();
  const on = pathname === path('settings');
  return (
    <>
      <SyncBadge onSky />
      <NavLink to={path('settings')} aria-label="Settings"
        className={`grid h-11 w-11 place-items-center rounded-full lg:hidden ${on ? 'bg-white text-primary' : 'bg-white/15 text-white hover:bg-white/25'}`}>
        <Cog size={20} strokeWidth={1.8} aria-hidden />
      </NavLink>
    </>
  );
}

export function AppShell({ children, banner }: { children: ReactNode; banner?: ReactNode }) {
  const { isDemo } = useDbCtx();
  const s = useSettings();
  return (
    <div className="relative min-h-dvh lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>

      <aside className="no-print sticky top-0 z-10 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface/80 py-8 lg:flex">
        <div className="mb-2 px-6"><Logo /></div>
        {s.people.length > 0 && <p className="mb-6 break-words px-6 text-sm text-muted">{s.people.join(' & ')} · Ramadan {s.ramadanStart.slice(0, 4)}</p>}
        <nav aria-label="Main" className="mt-2 flex flex-col gap-1">
          {PAGES.map((p) => <NavItem key={p.key} page={p} />)}
        </nav>
        <div className="mt-auto px-4 pt-4">{isDemo && <p className="px-2 text-xs text-muted">Demo · sample data</p>}</div>
      </aside>

      <div className="relative z-10 min-w-0 flex-1">
        <main id="main" className="mx-auto w-full max-w-4xl px-4 pb-32 pt-5 sm:px-8 lg:pb-16 lg:pt-12">
          {children}
          {banner}
        </main>
      </div>

      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-glow bg-surface/95 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around px-1 pt-1.5">
          {PAGES.filter((p) => p.phone).map((p) => <NavItem key={p.key} page={p} compact />)}
        </div>
      </nav>
    </div>
  );
}
