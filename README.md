# StudyHQ

Exam practice for Nigerian students preparing for JAMB, WAEC, NECO, GCE, BECE and Common Entrance.

- **Practice and timed exams.** Practice mode shows the answer and explanation after every question. Exam mode is CBT-style: one minute per question, a question palette, flags, and an automatic submit when time runs out.
- **Server-side grading.** Answer keys never reach the browser until a question or test is finished. Scores, XP and streaks are written only by the server.
- **AI tutor.** A streaming chat with markdown, plus an "explain this in more detail" button on every reviewed question.
- **Study Arena.** Live quiz rooms joined with a 6-character code, synced in real time, with a weekly and monthly XP leaderboard.
- **Parent access.** A student shares a private code, and a parent or teacher can then follow their scores, streak and weak topics. Either side can revoke the link.
- **Real past questions.** JAMB, WAEC, NECO and Post-UTME papers via the ALOC API, labelled with exam and year, alongside AI-written practice.

## Screenshots

![StudyHQ landing page in light mode](docs/screenshots/landing-light.png)

| Dark mode                                                       | Sign up                                                        |
| --------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Landing page in dark mode](docs/screenshots/landing-dark.png) | ![Sign-up form in dark mode](docs/screenshots/signup-dark.png) |

| Mobile                                                                                  | Mobile sign-in (dark)                                                                               |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/mobile-light.png" alt="Landing page on a phone" width="300"> | <img src="docs/screenshots/mobile-dark.png" alt="Sign-in page on a phone in dark mode" width="300"> |

<details>
<summary>Full landing page</summary>

![Full StudyHQ landing page](docs/screenshots/landing-full.png)

</details>

## Tech stack

| Layer         | Choice                                                           |
| ------------- | ---------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router, React 19, `proxy.ts`)                    |
| Styling       | Tailwind CSS v4, shadcn/ui primitives                            |
| Data and auth | Supabase (Postgres + RLS, Auth, Realtime) via `@supabase/ssr`    |
| AI            | Groq (`llama-3.3-70b-versatile`), with Google Gemini as fallback |
| Validation    | Zod on every API input                                           |
| Tests         | Vitest (unit), plus SQL tests for the migration (see below)      |

## Getting started

### 1. Install

```bash
npm install
```

Requires Node.js 20 or newer.

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in the Supabase URL, anon key and **service-role key**, and at least one of `GROQ_API_KEY` or `GEMINI_API_KEY`. See [.env.example](.env.example) for every option.

### 3. Set up the database

Run [supabase/migrations/20261202000000_init.sql](supabase/migrations/20261202000000_init.sql), then [20261203000000_past_questions.sql](supabase/migrations/20261203000000_past_questions.sql), in the Supabase SQL editor, or apply it with `supabase db push` if you use the CLI. The script is idempotent, so it is safe to run more than once.

> **Upgrading from the old `setup-database.sql`?** Run [supabase/legacy_cleanup.sql](supabase/legacy_cleanup.sql) **first**. It drops the old test, room and bookmark tables, which had incompatible shapes. User profiles are kept and upgraded in place.

In the Supabase dashboard:

1. **Authentication → URL configuration:** set the Site URL to your domain and add `https://YOUR_DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback`) to the redirect URLs.
2. **Authentication → Providers → Email:** enable it. Turning on "Confirm email" is recommended.
3. **Realtime:** the migration adds `study_rooms` and `room_members` to the `supabase_realtime` publication. If your project has no such publication, Arena rooms fall back to polling every 4 seconds.

### 4. Past questions (optional, recommended)

Real JAMB, WAEC, NECO and Post-UTME past questions come from [ALOC Station](https://aloc.com.ng):

1. Register at https://aloc.com.ng/register and verify your email. The free plan gives 1,000 requests a month, and each request returns up to 10 questions.
2. Set `ALOC_API_KEY` in `.env.local`, and apply the second migration, `supabase/migrations/20261203000000_past_questions.sql`.
3. Students can then choose **Past questions**, **Mixed** or **AI practice** when they set up a test or an Arena room, and filter by exam year. Each past question is labelled with its exam and year, e.g. "JAMB 2019".

Things to know (from ALOC's terms, v2.4.0):

- On the free plan the app must show "Powered by ALOC API". StudyHQ shows it automatically under past questions. Set `ALOC_ATTRIBUTION=false` only on a paid plan.
- The key is only ever used on the server.
- ALOC questions are fetched live for each test and are **not** added to the question cache. A permanent copy of their database needs ALOC's dataset licence.
- Past questions are stored with each student's test record so it can be graded and reviewed. If you need certainty that this fits your plan, confirm with ALOC (legal@aloc.com.ng).
- ALOC's basic tier returns no explanations or topics. StudyHQ's AI tutor explains past questions on demand. A topic filter switches to AI questions.
- Questions that need a diagram, a comprehension passage, or a fifth option are skipped, because they can't be shown faithfully yet.
- If ALOC uses different subject names than ours, override them without a code change: `ALOC_SUBJECT_MAP={"english-language":"english"}`. Check the `aloc.fetched` log line, which records how many questions each request returned.

If ALOC is unavailable, or has nothing for a subject or year, tests are filled with AI questions. If there is no AI key either, they use the built-in sample questions, which are labelled "Sample question".

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command                       | What it does                                                 |
| ----------------------------- | ------------------------------------------------------------ |
| `npm run dev`                 | Development server                                           |
| `npm run build` / `npm start` | Production build / server                                    |
| `npm run check`               | Typecheck + lint + unit tests (run this before every deploy) |
| `npm run test`                | Unit tests only                                              |
| `npm run format`              | Prettier                                                     |

## Project structure

```
app/
  (marketing)/        Public pages: landing, about, contact, privacy, terms
  (app)/              Signed-in app: dashboard, practice, tutor, arena, parent, settings, history
  auth/               Sign in, sign up, password reset, email callback, sign out
  api/                Route handlers (all inputs validated, all errors normalised)
components/           UI (shadcn primitives in components/ui)
lib/
  ai/                 Provider wrapper, prompts, output validation, question sourcing
  supabase/           Browser, server, admin and proxy clients + row types
  sessions.ts         Test lifecycle: create, answer, grade, finalise (server only)
  rooms.ts            Arena room lifecycle
  scoring.ts          Pure scoring, XP and streak logic (unit-tested)
supabase/             SQL migration + legacy cleanup
tests/                Vitest unit tests
proxy.ts              Session refresh + route protection
```

## How a test works

1. `POST /api/sessions` checks the student's daily quota, then builds the question set. It asks the AI first, in parallel batches of 10. Every question is validated (four distinct options, one A–D answer) and deduplicated. Any shortfall is filled from the question cache, then from the built-in bank. Fresh questions are cached after the response is sent.
2. The questions and answer key are stored in `test_questions`. RLS hides the key from the student until the session is completed.
3. `POST /api/sessions/:id/answer` records each answer. Practice mode returns the correct answer and explanation; exam mode doesn't.
4. `POST /api/sessions/:id/submit` grades the test exactly once (guarded by status), then calls `award_progress()` to add XP and update the streak in Lagos time. Exam sessions past their deadline are finalised automatically.

## Security notes

- Every table has RLS. Students can read only their own rows. Score-bearing columns and tables can be written only with the service-role key, after the server has verified the user.
- `proxy.ts` refreshes the auth cookie and redirects signed-out users away from app routes. Each page and API route also verifies the user itself.
- Mutating API routes reject cross-origin requests. Security headers (CSP, HSTS, frame-ancestors, and others) are set in `next.config.mjs`.
- AI endpoints have per-user daily quotas (`consume_ai_quota`). The contact form has a honeypot and a per-email rate limit.
- AI output is rendered as markdown with raw HTML disabled.

## Deployment (Vercel)

1. Import the repository and add the variables from `.env.example` (including `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SITE_URL`).
2. Apply the migration to your production Supabase project.
3. Deploy. `GET /api/health` can be used for uptime monitoring.

## Licence

Proprietary. All rights reserved.
