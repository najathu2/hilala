import { Link } from 'react-router-dom';
import { useToday } from '@/app/DbProvider';
import { niceDate, todayStr } from '@/lib/format';

export function DemoBanner() {
  const today = useToday();
  const shifted = today !== todayStr();
  return (
    <div data-demo-banner className="no-print mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-primary/30 bg-soft px-4 py-3 text-sm">
      <span className="min-w-0 flex-1"><strong className="font-semibold">Demo</strong> with a sample Ramadan{shifted ? `, shown as if today were ${niceDate(today, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}. Change anything; it stays in this browser only.</span>
      <Link to="/" className="font-semibold text-primary underline underline-offset-4">Open my planner</Link>
    </div>
  );
}
