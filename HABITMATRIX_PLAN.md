# HabitMatrix — Vibe Coding Guide

Use this doc phase by phase. For each phase:

1. Do the **You do (outside Cursor)** steps first.
2. Copy the **Cursor prompt** into a new Cursor chat and let it build.
3. Run **Test it** before moving on.

**Stack:** Next.js + Supabase (email OTP login, no Google) → deploy on **Vercel**.

**Rule:** Finish and test each phase before starting the next.

---

## One-time accounts (do once, ~15 min)

| Service | Why | Link |
|---------|-----|------|
| **GitHub** | Push code, connect Vercel | https://github.com |
| **Supabase** | Database + email login | https://supabase.com |
| **Vercel** | Free hosting | https://vercel.com |

Push this repo to GitHub when Phase 1 is done (needed for deploy in Phase 6).

---

## Phase 1 — App runs locally (HTML prototype)

**Goal:** Your HabitMatrix UI works on `localhost` with `localStorage` (same as today). Nothing cloud yet.

### You do (outside Cursor)

1. Nothing required — just have this repo open in Cursor.

### Cursor prompt — copy everything below

```
I'm building HabitMatrix in this repo (trybePro).

Phase 1 only — local prototype, no backend yet.

1. Create a Next.js app in this folder (TypeScript, App Router, no Tailwind unless you need it — prefer plain CSS matching my design).

2. Save my full HabitMatrix HTML prototype as `prototype/habit-matrix.html` for reference.

3. Port the prototype to the home page so it looks and behaves the same:
   - Sidebar with habits (add / edit / delete)
   - Monthly grid with checkboxes
   - Daily stats table
   - Chart.js trend chart
   - Right analytics panel (ring, stats, habit progress)
   - Month navigation
   - localStorage for habits (hm_habits_v2) and checks (hm_data_{year}_{month})
   - Dark navy theme, Inter + Space Grotesk fonts

4. Add a simple README with: npm install, npm run dev, open http://localhost:3000

Do NOT add Supabase or auth yet. Keep scope to Phase 1 only.
```

### Test it

- [ ] Run `npm install` then `npm run dev`
- [ ] Open http://localhost:3000 — app loads with dark theme
- [ ] Add a habit → appears in sidebar and grid
- [ ] Click a checkbox → turns green, analytics % updates
- [ ] Refresh page → habits and checks still there (localStorage)
- [ ] Change month with ◀ ▶ → grid updates
- [ ] Chart line updates when you toggle checkboxes

**Pass =** Works like your original HTML file. **Fail =** fix in Cursor before Phase 2.

---

## Phase 2 — Supabase project + database tables

**Goal:** Cloud database exists. Tables ready. App still uses localStorage for now.

### You do (outside Cursor)

1. Go to https://supabase.com/dashboard → **New project**
   - Pick a name (e.g. `habitmatrix`)
   - Set a **database password** — save it somewhere safe
   - Choose region closest to you
   - Wait ~2 min for project to finish creating

2. Get API keys: **Project Settings** (gear) → **API**
   - Copy **Project URL** → you'll need `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public** key → you'll need `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Do **not** copy or commit the `service_role` key

3. Create `.env.local` in project root (Cursor can do this in the prompt, but you paste the values):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

4. (Optional) Install Supabase CLI only if Cursor asks — not required for vibe coding.

### Cursor prompt — copy everything below

```
Phase 2 — Supabase database only. Do NOT change the tracker UI or remove localStorage yet.

1. Add @supabase/supabase-js and @supabase/ssr.

2. Create lib/supabase/client.ts and lib/supabase/server.ts following Supabase Next.js App Router docs.

3. Add .env.local.example with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (no real keys).

4. Create supabase/migrations/001_habitmatrix.sql with:
   - habits: id uuid PK, user_id uuid FK auth.users, emoji text, name text, sort_order int, created_at
   - habit_checks: id uuid PK, user_id uuid, habit_id uuid FK habits ON DELETE CASCADE, year int, month int (0-11), day int (1-31), created_at
   - UNIQUE (user_id, habit_id, year, month, day)
   - RLS enabled on both tables
   - Policies: authenticated users can SELECT/INSERT/UPDATE/DELETE only where user_id = auth.uid()
   - Indexes on user_id and (user_id, year, month)

5. Tell me the exact SQL to run in Supabase Dashboard → SQL Editor if I'm not using CLI.

6. Add a tiny test page at /api/health or /debug/supabase that confirms env vars are loaded (no secrets in response).

Do NOT add login UI yet. Phase 2 only.
```

### You do (outside Cursor) — run the SQL

1. Supabase Dashboard → **SQL Editor** → **New query**
2. Paste the SQL Cursor gave you (or from `supabase/migrations/001_habitmatrix.sql`)
3. Click **Run**
4. **Table Editor** → confirm `habits` and `habit_checks` exist

### Test it

- [ ] `.env.local` has real URL + anon key
- [ ] `npm run dev` starts with no env errors
- [ ] Supabase **Table Editor** shows `habits` and `habit_checks` (empty is fine)
- [ ] Tracker at `/` still works with localStorage (unchanged)

**Pass =** Tables exist in Supabase, app still runs locally. **Fail =** re-run SQL or fix env vars.

---

## Phase 3 — Email login (no Google)

**Goal:** Users sign in with email + 6-digit code. `/tracker` requires login.

### You do (outside Cursor)

1. Supabase Dashboard → **Authentication** → **Providers**
   - **Email** → ON
   - Enable **Confirm email** (or OTP flow per Supabase UI)
   - Turn **Google / GitHub OFF** (unless you want them later)

2. **Authentication** → **URL Configuration**
   - Site URL: `http://localhost:3000`
   - Redirect URLs — add:
     - `http://localhost:3000/**`
     - (You'll add your Vercel URL in Phase 6)

3. **Authentication** → **Email Templates** (optional)
   - Edit "Magic Link" or OTP template — subject like `Your HabitMatrix login code`

4. Use a **real email you can access** for testing (Gmail inbox is fine — we're not using "Sign in with Google", just receiving a code).

### Cursor prompt — copy everything below

```
Phase 3 — Email OTP login only. Protect the tracker. No Google OAuth buttons.

1. Build /login page matching HabitMatrix dark theme:
   - Step 1: email input → supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
   - Step 2: 6-digit code input → verifyOtp({ email, token, type: 'email' })
   - Loading, error messages, "Resend code" with cooldown
   - No Google/GitHub/social login buttons

2. Add middleware.ts with @supabase/ssr:
   - Unauthenticated users hitting / or /tracker → redirect to /login
   - /login accessible when logged out
   - Logged-in users on /login → redirect to /tracker

3. Move the habit tracker to /tracker (or keep / as tracker if middleware protects it — pick one, be consistent).

4. Add Logout button in sidebar → signOut → redirect to /login.

5. Home route: redirect to /tracker if logged in, else /login.

Do NOT replace localStorage with Supabase yet — auth only. Phase 3 only.
```

### Test it

- [ ] Open http://localhost:3000 in **Incognito**
- [ ] You land on `/login` (not the tracker)
- [ ] Enter your email → receive code in inbox (check spam)
- [ ] Enter code → redirect to tracker
- [ ] Refresh page → still logged in (no login again)
- [ ] Click Logout → back to login, tracker blocked
- [ ] Wrong code → shows error, doesn't log in
- [ ] Login page has **no** "Continue with Google" button

**Pass =** Full email login loop works. **Fail =** check Supabase URL config and spam folder.

---

## Phase 4 — Save habits to Supabase (replace localStorage for habits)

**Goal:** Habits live in the cloud per user. Checkboxes still localStorage for now (Phase 5).

### You do (outside Cursor)

1. Nothing — stay logged in from Phase 3 testing.

### Cursor prompt — copy everything below

```
Phase 4 — Persist habits in Supabase. Checkmarks can stay in localStorage until Phase 5.

1. Create lib/habits.ts with:
   - listHabits()
   - createHabit({ emoji, name })
   - updateHabit(id, { name })
   - deleteHabit(id)
   All scoped to the logged-in user via Supabase client (RLS handles security).

2. On first login when user has zero habits, seed DEFAULT_HABITS from the prototype (Read, Walk, etc.).

3. Wire sidebar: add / edit / delete habits → Supabase, not localStorage.
   Remove hm_habits_v2 usage for habits.

4. Tracker grid reads habits from Supabase on load.

5. Show toast on errors (network fail, etc.).

Do NOT migrate checkmarks yet — Phase 5. Phase 4 only.
```

### Test it

- [ ] Log in → default 9 habits appear (new account)
- [ ] Add habit "Test habit" → refresh → still there
- [ ] Edit habit name → refresh → saved
- [ ] Delete habit → gone after refresh
- [ ] Supabase **Table Editor** → `habits` rows with your `user_id`
- [ ] Log out, log in as **different email** → different/empty habits (isolation)
- [ ] Checkboxes still work (localStorage OK for now)

**Pass =** Habits sync to cloud per user. **Fail =** check RLS policies in SQL Editor.

---

## Phase 5 — Save checkmarks to Supabase

**Goal:** Everything persisted. No localStorage for app data. Works across browsers when same account.

### You do (outside Cursor)

1. Nothing.

### Cursor prompt — copy everything below

```
Phase 5 — Persist habit checkmarks in Supabase. Remove localStorage for hm_data_* keys.

1. Create lib/checks.ts:
   - loadMonth(year, month) → Record<string, boolean> keyed like "${day}_${habitId}"
   - toggleCheck(habitId, year, month, day, checked)
   - upsert on toggle; delete row when unchecked

2. On month change, load that month's checks from Supabase.

3. Wire grid checkboxes to toggleCheck. Optimistic UI: update immediately, revert + toast on error.

4. Analytics panel, daily stats table, and Chart.js read from loaded check data (same logic as prototype).

5. Remove all localStorage reads/writes for habits and checks.

6. Optional: one-time banner if old localStorage data exists — offer "Import to account" (nice to have, skip if complex).

Phase 5 only — full data persistence.
```

### Test it

- [ ] Toggle several checkboxes → refresh → still checked
- [ ] Change month → load different month; toggles persist per month
- [ ] Supabase **Table Editor** → `habit_checks` rows appear
- [ ] Open **second browser** (or phone), log in same email → same habits + same checks
- [ ] Analytics % and chart update when toggling
- [ ] DevTools → Application → localStorage — no `hm_habits_v2` or `hm_data_*` (or unused)

**Pass =** Same account = same data everywhere. **Fail =** check network tab for Supabase errors.

---

## Phase 6 — Deploy to production (Vercel)

**Goal:** Live URL anyone can use. Login emails work in production.

### You do (outside Cursor)

1. **Push to GitHub** (if not already):
   ```bash
   git add .
   git commit -m "HabitMatrix app"
   git remote add origin https://github.com/YOUR_USER/trybePro.git
   git push -u origin main
   ```

2. **Vercel:** https://vercel.com/new → Import GitHub repo `trybePro`
   - Framework: Next.js (auto-detected)
   - Add **Environment Variables** (same as `.env.local`):
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Deploy

3. Copy your Vercel URL (e.g. `https://trybe-pro.vercel.app`)

4. **Supabase** → Authentication → URL Configuration:
   - Site URL: `https://YOUR-VERCEL-URL.vercel.app`
   - Redirect URLs — add:
     - `https://YOUR-VERCEL-URL.vercel.app/**`
   - Keep `http://localhost:3000/**` for local dev

5. (Recommended before real users) **Supabase** → Project Settings → **SMTP** or use Resend for reliable email delivery. Free Supabase email has limits and may hit spam.

### Cursor prompt — copy everything below

```
Phase 6 — Production deploy polish only.

1. Add README section: Deploy to Vercel (env vars, Supabase redirect URLs).

2. Ensure next.config is compatible with Vercel (no broken image domains, etc.).

3. Add metadata: title "HabitMatrix", description for habit tracking.

4. Fix any build errors: npm run build must pass locally.

5. Optional: add vercel.json if needed for redirects.

No new features — deploy-ready only.
```

### Test it

- [ ] `npm run build` passes locally with no errors
- [ ] Open **production URL** in incognito
- [ ] Login with email → code arrives → tracker loads
- [ ] Add habit + toggle check → refresh production site → data saved
- [ ] Phone on cellular (not WiFi) — same test
- [ ] Supabase logs (Dashboard → Logs → Auth) show successful sign-ins

**Pass =** Production URL works end-to-end. **Fail =** usually missing env vars on Vercel or wrong redirect URL in Supabase.

---

## Phase 7 — Polish (optional, when you feel like it)

**Goal:** Nice extras. Skip until Phases 1–6 pass.

### You do (outside Cursor)

- Nothing required.

### Cursor prompt — copy everything below

```
Phase 7 — Polish only, no breaking changes.

Pick what makes sense:
1. Mobile layout: collapsible sidebar or stacked layout
2. Session expired → friendly redirect to login
3. Account page: show email, logout, delete account
4. Export habits + checks as JSON download
5. Loading skeletons while Supabase fetches
6. Favicon + OG image for HabitMatrix

Keep the existing dark navy design. Small focused changes.
```

### Test it

- [ ] Whatever you added works on desktop + mobile
- [ ] Core login + tracker still passes Phase 6 tests

---

## Quick troubleshooting

| Problem | Fix |
|---------|-----|
| "Invalid API key" | Wrong anon key in `.env.local` / Vercel env |
| Login email never arrives | Spam folder; Supabase Auth logs; add custom SMTP |
| Redirect loop | Supabase redirect URLs must include your exact origin |
| "Row level security" error | Re-run Phase 2 SQL policies |
| Data not saving | Network tab → failed Supabase request; check logged in |
| Works locally, not on Vercel | Env vars set on Vercel + redeploy |

---

## Phase checklist (track progress)

| Phase | Done? | What you proved |
|-------|-------|-----------------|
| 1 Local app | ☐ | UI works, localStorage |
| 2 Database | ☐ | Supabase tables + env |
| 3 Email login | ☐ | OTP in incognito |
| 4 Habits cloud | ☐ | Habits in Table Editor |
| 5 Checks cloud | ☐ | Same account, 2 devices |
| 6 Deploy | ☐ | Live Vercel URL works |
| 7 Polish | ☐ | Optional |

---

## Start here

**Right now:** copy the **Phase 1 Cursor prompt** into a new chat and vibe code until **Test it** is all checked.

When Phase 1 passes, come back to this file and do Phase 2.
