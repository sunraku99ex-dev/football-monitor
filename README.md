# ⚽ Football Monitor

Live scores, fixtures, league tables, a stadium map and a real-time fan community for the **Premier League** and **La Liga**.

![War Room](docs/screenshots/war-room.png)

## Features

- **War Room** – live scores on a stadium map, a feed of goals, kick-offs, half-time and full-time results, a mini table and top scorers. A goal plays a horn and shows a pop-up.
- **Match pages** – a page for every match: score banner, live events, each team's last 5 results, meetings this season, the two teams in the table, and a "Who will win?" fan poll.
- **Fixtures & results** – the whole season, grouped by matchday.
- **Tables & top scorers** – league tables with form (last 5), position changes since the latest round, next opponent and coloured Champions League / relegation places, plus the golden boot race.
- **Stadium map** – all 40 grounds on one map.
- **Fan Zone** – sign up, chat in real time, pick your club and predict results (3 points per correct pick, with a leaderboard).
- **News ticker** – latest headlines from BBC Sport, Sky Sports and ESPN.

| Match page | Tables | Fan Zone |
|---|---|---|
| ![Match page](docs/screenshots/match.png) | ![Tables](docs/screenshots/tables.png) | ![Fan Zone](docs/screenshots/fan-zone.png) |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, Leaflet (react-leaflet) |
| Backend | Supabase: Postgres with row level security, Auth, Realtime, Edge Functions (Deno), pg_cron + pg_net |
| Data | [football-data.org](https://www.football-data.org) API (free plan), RSS feeds |
| Quality | Vitest, oxlint, strict TypeScript |

## How it works

```mermaid
flowchart LR
  FD[football-data.org API] -->|every 2 min: live window\nevery hour: teams, season, tables, scorers, news| EF[Edge Function\nsync-football]
  CRON[pg_cron] -->|HTTP + secret header| EF
  EF -->|service role| DB[(Supabase Postgres)]
  DB -->|Realtime: scores, events, chat, predictions| WEB[React app]
  WEB -->|anon key + user session, RLS| DB
```

- There is no server to host. A scheduled Postgres job (`pg_cron`) calls the `sync-football` Edge Function.
- **Live mode** (every 2 minutes) fetches matches from 2 days ago to 7 days ahead. It compares them with the stored rows and writes `match_events` (kick-off, goal, half-time, full-time).
- **Full mode** (hourly) refreshes teams, the full season schedule, standings, top scorers and news.
- The free API plan allows 10 requests per minute. Live mode uses 2 calls and full mode uses 8, and the schedule never goes over the limit.
- The browser only reads football data. Row level security lets fans write only their own messages, profile and predictions. Predictions are only accepted before kick-off.

## Project structure

```
src/
  pages/            one component per route
  components/       UI (map, match cards, tables, fan zone, layout)
  lib/              Supabase client, queries, realtime sync, auth, types, formatting
supabase/
  migrations/       database schema, security policies, cron schedule
  functions/
    sync-football/  Edge Function (Deno)
    _shared/        pure TypeScript: API mapping, event detection, RSS parsing, stadium coordinates
tests/              Vitest tests for the sync logic and the table maths (form, positions)
```

## Run locally

Requirements: Node 20+ and a Supabase project that is set up as described below.

```sh
npm install
cp .env.example .env     # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev              # http://localhost:5173
npm test                 # unit tests
npm run lint
npm run build
```

## Set up the backend

1. Get a free API key from [football-data.org](https://www.football-data.org/client/register).
2. Create `supabase/functions/.env` (it is in `.gitignore`):
   ```
   FOOTBALL_DATA_API_KEY=<your key>
   SYNC_SECRET=<a long random string>
   ```
3. Deploy:
   ```sh
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase secrets set --env-file supabase/functions/.env
   npx supabase functions deploy sync-football
   npx supabase db push
   ```
4. In the SQL editor, store the values the cron jobs use:
   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
   select vault.create_secret('<SYNC_SECRET>', 'sync_secret');
   ```
5. Run the first import once (full first, then live):
   ```sh
   curl -X POST "https://<project-ref>.supabase.co/functions/v1/sync-football?mode=full" -H "x-sync-secret: <SYNC_SECRET>"
   curl -X POST "https://<project-ref>.supabase.co/functions/v1/sync-football?mode=live" -H "x-sync-secret: <SYNC_SECRET>"
   ```

Check the cron jobs with `select * from cron.job_run_details order by start_time desc limit 10;`.

## Limits of the free plans

- football-data.org's free plan can delay live scores by a few minutes, and it doesn't include goal scorers or minute-by-minute details. The event feed is built by comparing scores between syncs.
- When both teams score between two syncs, the order of those goals is a guess (home goals first).
- Supabase pauses free projects after about a week without activity. You can restore a paused project from the dashboard.
- Clubs promoted in future seasons need their stadium coordinates added to `supabase/functions/_shared/stadiums.ts` to appear on the map.

## Credits

Football data © [football-data.org](https://www.football-data.org). Map tiles © Esri. News headlines link to their original sources.
