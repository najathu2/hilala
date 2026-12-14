import { lazy, Suspense, useMemo, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { DbProvider, useDb, type DbPrepare } from './DbProvider';
import { AppShell } from './AppShell';
import { Toaster } from './toastStore';
import { UpdatePrompt } from './UpdatePrompt';
import { Onboarding } from '@/features/today/Onboarding';
import { TodayPage } from '@/features/today/TodayPage';
import { QuranPage } from '@/features/quran/QuranPage';
import { JournalPage } from '@/features/journal/JournalPage';
import { EidPage } from '@/features/eid/EidPage';
import { AfterPage } from '@/features/after/AfterPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { DemoBanner } from '@/features/demo/DemoBanner';
import { useAccount } from '@/features/auth/account';
import { loadAccount, supabaseCloud } from '@/sync/engine';
import { SyncProvider } from '@/sync/SyncProvider';
import { demoToday, seedDemo } from '@/db/seed/demo';
import { DEMO_DB_NAME } from '@/db/schema';
import { useSettings } from '@/hooks/useData';

function PlannerRoutes() {
  return (
    <Routes>
      <Route index element={<TodayPage />} />
      <Route path="quran" element={<QuranPage />} />
      <Route path="journal" element={<JournalPage />} />
      <Route path="eid" element={<EidPage />} />
      <Route path="after" element={<AfterPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  );
}

function FirstRun({ children }: { children: ReactNode }) {
  const db = useDb();
  const loaded = useLiveQuery(() => db.settings.get('home').then((s) => s ?? null), [db]);
  const s = useSettings();
  if (loaded === undefined) return null;
  if (!s.onboarded) return <Onboarding />;
  return <>{children}</>;
}

function Shell({ banner }: { banner?: ReactNode }) {
  return (<><AppShell banner={banner}><PlannerRoutes /></AppShell><Toaster /></>);
}

const DEMO_TODAY = demoToday();
const prepareDemo: DbPrepare = (db) => seedDemo(db, DEMO_TODAY);
function DemoPlanner() {
  return <DbProvider name={DEMO_DB_NAME} demo prepare={prepareDemo} today={DEMO_TODAY}><Shell banner={<DemoBanner />} /></DbProvider>;
}

function SharedPlanner() {
  const account = useAccount()!;
  const cloud = useMemo(() => supabaseCloud(account.weddingId), [account.weddingId]);
  const load = useMemo<DbPrepare>(() => (db) => loadAccount(db, cloud), [cloud]);
  return (
    <DbProvider name={`hilala-${account.weddingId}-${account.userId}`} load={load}>
      <SyncProvider cloud={cloud}><FirstRun><Shell /></FirstRun></SyncProvider>
    </DbProvider>
  );
}

const AuthGate = lazy(() => import('@/features/auth/AuthGate'));
const PrivacyPage = lazy(() => import('@/features/legal/PrivacyPage'));
const blank = <div className="min-h-dvh bg-bg" />;

export function App() {
  return (
    <BrowserRouter>
      <UpdatePrompt />
      <Routes>
        <Route path="/demo/*" element={<DemoPlanner />} />
        <Route path="/privacy" element={<Suspense fallback={blank}><PrivacyPage /></Suspense>} />
        <Route path="/*" element={<Suspense fallback={blank}><AuthGate><SharedPlanner /></AuthGate></Suspense>} />
      </Routes>
    </BrowserRouter>
  );
}
