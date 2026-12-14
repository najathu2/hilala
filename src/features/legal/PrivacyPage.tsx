import { Link } from 'react-router-dom';
import { Logo } from '@/app/Logo';

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-bg px-5 py-10">
      <article className="mx-auto max-w-2xl space-y-4">
        <Link to="/" aria-label="Hilala home"><Logo /></Link>
        <h1 className="text-4xl">Privacy</h1>
        <p>Hilala is a Ramadan planner: your daily checklist, Quran reading and notes, journal entries, Eid prep and make-up fasts. Here is what happens to your information.</p>
        <h2 className="text-2xl">What we store</h2>
        <p>Your email address and a hashed password, so you can sign in. What you fill in (checklist, pages read, notes, journal entries, Eid lists and fasts) is stored on your device and in your account, so the people you invite see the same planner.</p>
        <h2 className="text-2xl">Who can see it</h2>
        <p>Only the people in your planner: you, and anyone who joined with your private invite link (up to 4 people), if you chose to share it. The owner can remove people and make a new link at any time. We don't sell or share your data, show ads, or use trackers.</p>
        <h2 className="text-2xl">Deleting your data</h2>
        <p>You can delete any checklist item, note, entry or list item in the app. To delete your account and everything in it, message the shop you bought from and we'll remove it.</p>
        <p className="text-sm text-muted">Hosting: Vercel (app), Supabase (sign-in and storage).</p>
        <p><Link to="/" className="font-medium text-primary underline underline-offset-4">Back to the app</Link></p>
      </article>
    </main>
  );
}
