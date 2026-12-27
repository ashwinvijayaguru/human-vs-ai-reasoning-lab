# Reasoning Lab

**Think first. Compare second.** Solve a short problem, explain your approach, and lock
your first response. Then compare your explanation with an independent AI explanation.
You see what each one stated, quoted word for word, and a rule-based check of both answers.

This is a hackathon MVP that is built to grow into a reproducible human–AI comparison
study. The bounded research question is:

> For these tasks, participating users, and this specified model, when does a human
> response succeed while the AI response fails, and when does the reverse happen?

It does **not** measure overall human intelligence, all AI systems, or hidden reasoning.
It compares *submitted explanations* only. “Not stated” is never treated as “didn’t think of it”.

---

## What works today

| Area | Status |
|---|---|
| Guest sessions (pseudonymous), with separate consent for AI processing and optional research use | ✅ local signed cookie; Supabase anonymous sign-in implemented (needs credentials to test) |
| 12 original problem families (4 logic, 4 debugging, 4 community planning). Community tasks have matched with/without-constraint variants (16 versions in total) | ✅ every key verified by deterministic tests; **independent human review still pending** |
| Challenge library with filters, duration estimates, and coming-soon math/chess/ethics categories (no fake solve buttons) | ✅ |
| Solve workspace: answer, main approach, optional alternatives/assumptions, optional confidence, local draft autosave, offline state | ✅ |
| Atomic, idempotent lock of the first response, with one evaluation job and the frozen baseline bound in the same transaction | ✅ database function and constraints |
| Deterministic validator, applying the same rules to the human and the AI answer and accepting every valid alternative answer | ✅ |
| Comparator: blinded A/B order, every quote checked against the text, alternatives de-duplicated by the server | ✅ rule-based demo comparator; OpenAI comparator implemented (needs a key to run live) |
| Results: answer check, what you noticed, what the AI added, requirement table, highlighted side-by-side evidence, disputes, revisions | ✅ |
| Failure handling: pending, timeout, retry, and dead states; the response is never unlocked | ✅ leased job queue + cron worker endpoint |
| Insights from approved aggregates only, with small-cell suppression; empty state shows no invented numbers | ✅ |
| My activity: attempts, research toggle, withdraw, delete everything | ✅ |
| Admin de-identified export, Python analysis, data dictionary | ✅ tested on synthetic data and a test-database export |

**Demo mode (the default) needs no credentials.** In demo mode the AI explanations are
hand-written simulations, labelled as such on every screen, stored with
`source = 'simulated_demo'`, and excluded from every research view, export and aggregate.

---

## Run it locally

Requirements:
- **Node 20.18+** (tested on 22.22);
- **PostgreSQL 16 server tools** (`initdb`, `pg_ctl`);
- Python 3.10+ with pandas, for the analysis scripts only.

Docker and bash are **not** needed. Every setup command is a Node script and works the same in Windows PowerShell, macOS, and Linux.

### Windows (PowerShell)

```powershell
# 1. One-time: install PostgreSQL 16 (or use the installer from postgresql.org/download/windows)
winget install -e --id PostgreSQL.PostgreSQL.16
#    Open a NEW PowerShell window afterwards. If the tools still aren't found, point to them:
#    $env:PGBIN = "C:\Program Files\PostgreSQL\16\bin"

# 2. In the project folder
npm ci
npm run setup:local      # creates .env.local + secret, starts Postgres on :54329, migrates, seeds
npm run dev              # http://localhost:3000
```

Notes for Windows:
- The local database lives in `%LOCALAPPDATA%\reasoning-lab\pgdata`, outside OneDrive. Syncing a live database corrupts it.
- It runs on port **54329**, so it never clashes with a PostgreSQL service the installer may have set up on 5432. You don't need that service's password.
- Keep the project itself outside OneDrive if you can (for example `C:\Projects\reasoning-lab`). Syncing `node_modules` is slow, and `.env.local` will hold secrets.
- Stop the database when you're done: `npm run db:local:stop`. Start it again with `npm run db:local:start`.
- For the analysis scripts, use `python` instead of `python3`.

### macOS / Linux

```bash
# macOS: brew install postgresql@16    ·    Ubuntu/Debian: sudo apt install postgresql-16
npm ci
npm run setup:local
npm run dev
```

### Checks

```bash
npm run typecheck
npm test                            # Vitest: seed keys, validators, AI-safety and database/RLS tests (needs the local DB running)
npm run build
npx playwright install chromium     # once
npm run test:e2e                    # Playwright: leak, ownership, duplicates, keyboard, mobile, privacy
python analysis/make_synthetic.py && python analysis/analyze.py analysis/out/synthetic.csv
```

Other commands:

| Command | What it does |
|---|---|
| `npm run setup:env` | create `.env.local` and a random `SESSION_SECRET` (safe to re-run; `node scripts/setup-env.mjs --rotate` replaces the secret) |
| `npm run db:local:start` / `stop` / `status` / `reset` | manage the local database (`reset` wipes it) |
| `npm run worker:once` | process due evaluation jobs (the manual retry worker) |
| `npm run baselines:generate -- --dry-run` | print exactly what the solver model receives |
| `npm run baselines:generate` / `npm run study:freeze` | live mode: precompute and freeze model baselines |
| `npm run insights:build [-- --approve <id> --by <code>]` | draft and approve an aggregate release |
| `npm run export:research` | de-identified CSV/JSON export plus a completion funnel |
| `npm run retention:purge -- --dry-run` | show text due for retention redaction |

Deploying to Supabase and Vercel is covered in [`docs/deployment.md`](docs/deployment.md).

---

## Where to read more

- [`docs/architecture.md`](docs/architecture.md): flow, data boundaries, file map, endpoints, design choices
- [`docs/protocol.md`](docs/protocol.md): hypotheses, metrics, assignment, exclusions, limitations
- [`docs/evaluation-rubric.md`](docs/evaluation-rubric.md): validator, comparator, and evidence rules
- [`docs/privacy-notice.md`](docs/privacy-notice.md): the versioned participant notice
- [`docs/deployment.md`](docs/deployment.md): staging, production, migrations, monitoring, rollback, budget
- [`docs/demo-script.md`](docs/demo-script.md): a three-minute demo
- [`docs/review-checklist.md`](docs/review-checklist.md): what a human reviewer must check before recruitment
- [`analysis/DATA_DICTIONARY.md`](analysis/DATA_DICTIONARY.md): every export column