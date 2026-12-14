# Hilala · Ramadan planner & Quran journal

A web app (installable PWA) for Ramadan: a daily checklist with streaks, a Quran journal with a khatma tracker (pages, juz map, notes per juz), 30 days of reflection prompts, Eid prep (checklist and gifts), and after Ramadan: make-up fasts, the six days of Shawwal and the habits you keep. Share one planner with up to 4 people if you want to.

Built from the Dayember codebase (React + Vite + Tailwind, Dexie offline-first with an outbox, Supabase sync through `wedding_rows`). It shares the Vowday/Seatwell/Hometide/Inkleaf/Dayember Supabase project: everything uses product `hilala` (`access_codes.product`, `weddings.product`, `my_wedding(p)`, `create_wedding(p)`, `redeem_code(code)`), so a Hilala code never opens the other apps.

No prayer times, no rulings, no health claims: the app only keeps track of what the person chooses to do.

- `npm run dev` · `npm run build` · `npm run check` · `npm test`
- Demo at `/demo` (its own browser database, shown as day 12 of Ramadan).
- Ramadan 2027 is expected to start on 8 Feb 2027 (`EXPECTED_START` in `src/db/seed/defaults.ts`); people change it in Settings after the moon sighting.
- Deploy: Vercel project `hilala`, connected to this repo (every push to `main` deploys) → https://hilala-app.vercel.app
